import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { buildState, USERS } from './lib/seed'
import { fundBalance, holder, user as userOf, scopeName, scopeNets, simplify } from './lib/calc'
import { advanceClock, fmt, nowISO, pad, uid } from './lib/format'
import { compose, isDue, names, openDebts } from './lib/remind'
import { guessCategory, resetExcel } from './lib/excel'
import { ME } from './lib/types'
import { profileFromSession, supabase, type AuthProfile } from './lib/supabase'
import { backend, ApiError } from './lib/api'
import { emptyStateForProfile, stateFromBootstrap } from './lib/backend-state'
import type { DistMethod, ExcelLog, Expense, Fund, FundTx, Notif, NotifCat, Persona, Receipt, State } from './lib/types'

export interface Route {
  id: string
  p?: any
  k: number
}
export interface SheetCfg {
  title?: string
  body: ReactNode
  tall?: boolean
}
export interface DialogCfg {
  title: string
  msg: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  tone?: 'primary' | 'danger'
  hideCancel?: boolean
  onConfirm?: () => void
}
export interface Toast {
  msg: string
  tone: 'ok' | 'bad' | 'info'
  k: number
}

const SESSION_KEY = 'cofios.session'
let routeKey = 0
const mk = (id: string, p?: any): Route => ({ id, p, k: ++routeKey })

export const PERSONAS: Record<string, { label: string }> = {}

function useStore() {
  const [s, setState] = useState<State>(() => buildState('member', typeof localStorage !== 'undefined' && localStorage.getItem(SESSION_KEY) === 'active'))
  const [authReady, setAuthReady] = useState(false)
  const [dataStatus, setDataStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const sRef = useRef(s)
  sRef.current = s
  const mut = useCallback((fn: (d: State) => void) => {
    setState((prev) => {
      const d = structuredClone(prev)
      fn(d)
      return d
    })
  }, [])

  const [stack, setStackState] = useState<Route[]>(() => [mk('A01')])
  const [dir, setDir] = useState<'fwd' | 'back'>('fwd')
  const [sheet, setSheet] = useState<SheetCfg | null>(null)
  const [dialog, setDialog] = useState<DialogCfg | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const nav = useMemo(
    () => ({
      go: (id: string, p?: any) => {
        setDir('fwd')
        setSheet(null)
        setStackState((st) => [...st, mk(id, p)])
      },
      replace: (id: string, p?: any) => {
        setDir('fwd')
        setSheet(null)
        setStackState((st) => [...st.slice(0, -1), mk(id, p)])
      },
      back: () => {
        setDir('back')
        setSheet(null)
        setStackState((st) => (st.length > 1 ? st.slice(0, -1) : st))
      },
      reset: (id: string, p?: any) => {
        setDir('fwd')
        setSheet(null)
        setStackState([mk(id, p)])
      },
      setStack: (routes: { id: string; p?: any }[]) => {
        setDir('fwd')
        setSheet(null)
        setStackState(routes.map((r) => mk(r.id, r.p)))
      },
      /** Pop until a screen with this id is on top (keeps module context). */
      popTo: (id: string, p?: any) => {
        setDir('back')
        setSheet(null)
        setStackState((st) => {
          const i = [...st].reverse().findIndex((r) => r.id === id)
          if (i === -1) return [...st, mk(id, p)]
          return st.slice(0, st.length - i)
        })
      },
    }),
    [],
  )

  const showToast = useCallback((msg: string, tone: Toast['tone'] = 'ok') => {
    window.clearTimeout(toastTimer.current)
    setToast({ msg, tone, k: ++routeKey })
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const refreshData = useCallback(async () => {
    setDataStatus('loading')
    try {
      const next = stateFromBootstrap(await backend.bootstrap())
      setState(next)
      setDataStatus('ready')
      return next
    } catch (error) {
      setDataStatus('error')
      throw error
    }
  }, [])

  useEffect(() => {
    let active = true
    const applySession = async (session: Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session']) => {
      if (!active) return
      if (!session) {
        localStorage.removeItem(SESSION_KEY)
        mut((d) => void (d.session = false))
        setAuthReady(true)
        setDataStatus('idle')
        return
      }
      const profile = await profileFromSession(session)
      if (!active) return
      localStorage.setItem(SESSION_KEY, 'active')
      setState(emptyStateForProfile(profile))
      try {
        await refreshData()
      } catch (error) {
        showToast(error instanceof ApiError ? error.message : 'Không thể tải dữ liệu tài khoản.', 'bad')
      } finally {
        setAuthReady(true)
      }
    }
    void supabase.auth.getSession().then(({ data }) => applySession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => void applySession(session))
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [mut, refreshData, showToast])

  const notify = (d: State, cat: NotifCat, title: string, msg: string, to: Notif['to'], cta: string, related: string, fromId?: string) => {
    d.notifs.unshift({ id: uid('n'), cat, title, msg, fromId, at: nowISO(), read: false, to, cta, related })
  }

  const act = {
    login: (remember = true, profile?: AuthProfile) => {
      if (profile) setState(emptyStateForProfile(profile))
      else mut((d) => void (d.session = true))
      if (remember) localStorage.setItem(SESSION_KEY, 'active')
    },
    logout: () => {
      void supabase.auth.signOut()
      localStorage.removeItem(SESSION_KEY)
      mut((d) => (d.session = false))
    },
    startPersona: (persona: Persona, session: boolean, screen = 'A01', p?: any) => {
      if (session) localStorage.setItem(SESSION_KEY, 'active')
      else localStorage.removeItem(SESSION_KEY)
      resetExcel()
      setState(buildState(persona, session))
      setSheet(null)
      setDialog(null)
      nav.reset(screen, p)
    },
    // --- Chi tiêu nhóm
    saveDraft: (draft: State['draft']) => mut((d) => void (d.draft = draft)),
    addExpense: async (shares: Record<string, number>, method: DistMethod): Promise<string> => {
      const dr = sRef.current.draft!
      if (sRef.current.meId !== ME) {
        const result = await backend.createExpense({
          groupId: dr.scope.startsWith('f:') ? null : dr.scope,
          friendUserId: dr.scope.startsWith('f:') ? dr.scope.slice(2) : null,
          payerId: dr.payerId,
          title: dr.title,
          amount: dr.amount,
          category: dr.category,
          occurredAt: new Date(`${dr.date}T12:00:00+07:00`).toISOString(),
          note: dr.note,
          shares,
        })
        await refreshData()
        return result.id
      }
      const date = new Date(`${dr.date}T${new Date().toTimeString().slice(0, 5)}:00+07:00`).toISOString()
      const n = sRef.current.expenses.filter((e) => e.at.slice(0, 10) === date.slice(0, 10)).length + 1
      const id = `CT-${dr.date.slice(2).replace(/-/g, '')}-${pad(n + 3)}`
      const exp: Expense = { id, scope: dr.scope, title: dr.title, amount: dr.amount, payerId: dr.payerId, category: dr.category, at: date, memberIds: Object.keys(shares), shares, method, note: dr.note, receipt: dr.receipt }
      mut((d) => {
        d.expenses.push(exp)
        d.draft = null
        const payer = userOf(d, exp.payerId).short
        notify(d, 'spend', `Khoản chi mới: ${exp.title}`, `${exp.payerId === d.meId ? 'Bạn' : payer} đã trả ${fmt(exp.amount)} và chia cho ${Object.keys(shares).length} người ở ${scopeName(d, exp.scope)}. Phần của bạn: ${fmt(shares[d.meId] ?? 0)}.`, { screen: 'C06', p: { id } }, 'Xem khoản chi', id, exp.payerId)
      })
      return id
    },
    createSettlement: async (scope: string, from: string, to: string, amount: number): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.createSettlement({ groupId: scope.startsWith('f:') ? null : scope, receiverId: to, amount })
        await refreshData()
        return result.id
      }
      const id = `TT-${nowISO().slice(2, 10).replace(/-/g, '')}-${pad(sRef.current.settlements.length + 1)}`
      mut((d) => {
        d.settlements.push({ id, scope, from, to, amount, status: 'pending', at: nowISO(), desc: `COFIOS ${userOf(d, from).short} tra ${userOf(d, to).short}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), ref: `FT25${Math.floor(Math.random() * 1e9)}` })
      })
      return id
    },
    confirmSettlement: async (id: string) => {
      if (sRef.current.meId !== ME) {
        await backend.confirmSettlement(id)
        await refreshData()
        return
      }
      mut((d) => {
        const t = d.settlements.find((x) => x.id === id)
        if (!t || t.status === 'confirmed') return
        t.status = 'confirmed'
        t.confirmedAt = nowISO()
        d.notifs.forEach((n) => n.to.screen === 'C09' && n.to.p?.settlementId === id && (n.read = true))
        notify(d, 'payment', `Thanh toán ${fmt(t.amount)} đã hoàn tất`, `${userOf(d, t.to).short} đã xác nhận nhận tiền từ ${userOf(d, t.from).short}. Khoản nợ tương ứng ở ${scopeName(d, t.scope)} đã được gạch.`, { screen: 'C09', p: { settlementId: id } }, 'Xem thanh toán', id, t.to)
      })
    },
    setAutoRemind: (p: Partial<State['autoRemind']>) => mut((d) => void Object.assign(d.autoRemind, p)),
    togglePause: (key: string) =>
      mut((d) => {
        d.autoRemind.paused = d.autoRemind.paused.includes(key) ? d.autoRemind.paused.filter((k) => k !== key) : [...d.autoRemind.paused, key]
      }),
    /** Sends every reminder that is due. Reminders come from COFIOS, never from a person. */
    runReminders: (): number => {
      const st = sRef.current
      const due = openDebts(st).filter((d) => isDue(st, d))
      if (!due.length) return 0
      mut((d) => {
        due.forEach((x, i) => {
          const tpl = d.reminders.length + i * 3
          const nm = names(d, x)
          const message = compose(tpl, userOf(d, x.from).short, userOf(d, x.to).short, x.amount, nm.scope)
          d.reminders.unshift({ id: uid('rm'), scope: x.scope, from: x.to, to: x.from, amount: x.amount, at: nowISO(), message, auto: true })
          if (x.from === d.meId) notify(d, 'spend', `COFIOS nhắc nhẹ: còn ${fmt(x.amount)} cho ${nm.creditor}`, message, { screen: 'C08', p: { scope: x.scope, from: x.from, to: x.to, amount: x.amount } }, 'Thanh toán ngay', nm.scope)
          else notify(d, 'spend', `COFIOS đã nhắc ${nm.debtor} giúp bạn`, `Khoản ${fmt(x.amount)} ở ${nm.scope}. Bạn không cần tự lên tiếng, COFIOS sẽ nhắc tiếp theo lịch và dừng ngay khi bạn xác nhận đã nhận tiền.`, { screen: 'C10', p: { scope: x.scope } }, 'Xem lịch nhắc', nm.scope)
        })
      })
      return due.length
    },
    advanceDays: (n: number): number => {
      advanceClock(n)
      return act.runReminders()
    },
    createGroup: async (name: string, desc: string, memberIds: string[], tone: number): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.createGroup({ name, description: desc, memberIds, tone })
        await refreshData()
        return result.id
      }
      const id = uid('g')
      mut((d) => {
        d.groups.unshift({ id, name, desc, memberIds: [d.meId, ...memberIds], invited: [], ownerId: d.meId, tone, settings: { notify: true, equalDefault: true } })
      })
      return id
    },
    updateGroup: (id: string, fn: (g: State['groups'][number]) => void) => mut((d) => void fn(d.groups.find((g) => g.id === id)!)),
    removeGroup: (id: string) => mut((d) => void (d.groups = d.groups.filter((g) => g.id !== id))),
    // --- Friends / invitations
    sendFriend: (name: string) => mut((d) => void d.friendOut.unshift({ name, at: nowISO() })),
    acceptFriend: async (id: string) => {
      if (sRef.current.meId !== ME) {
        await backend.decideFriendRequestFrom(id, 'accepted')
        await refreshData()
        return
      }
      mut((d) => {
        d.friendIn = d.friendIn.filter((x) => x !== id)
        if (!d.friends.includes(id)) d.friends.push(id)
      })
    },
    declineFriend: async (id: string) => {
      if (sRef.current.meId !== ME) {
        await backend.decideFriendRequestFrom(id, 'declined')
        await refreshData()
        return
      }
      mut((d) => void (d.friendIn = d.friendIn.filter((x) => x !== id)))
    },
    addFriendDirect: (id: string) =>
      mut((d) => {
        d.friendOut.unshift({ name: userOf(d, id).name, at: nowISO() })
      }),
    acceptInvite: (id: string): { type: 'group' | 'fund'; targetId: string } | null => {
      const iv = sRef.current.invites.find((i) => i.id === id)
      if (!iv || iv.status !== 'pending') return null
      const targetId = uid(iv.type === 'group' ? 'g' : 'd')
      mut((d) => {
        const x = d.invites.find((i) => i.id === id)!
        x.status = 'accepted'
        x.targetId = targetId
        if (x.type === 'group') {
          d.groups.unshift({ id: targetId, name: x.name, desc: x.desc, memberIds: Array.from(new Set([d.meId, ...x.memberIds])), invited: [], ownerId: x.fromId, tone: 2, settings: { notify: true, equalDefault: true } })
        } else {
          d.funds.unshift(newFund(targetId, x.name, x.desc, 'Quỹ sự kiện', x.desc, Array.from(new Set([d.meId, ...x.memberIds])), { [x.fromId]: 'treasurer', [x.memberIds[1] ?? x.fromId]: 'approver', [d.meId]: 'member' }))
        }
        d.notifs.forEach((n) => n.cat === 'invite' && n.related === x.name && (n.read = true))
      })
      return { type: iv.type, targetId }
    },
    declineInvite: (id: string) => mut((d) => void (d.invites.find((i) => i.id === id)!.status = 'declined')),
    joinFund: (code: string): string | null => {
      if (code.trim().toUpperCase() !== 'COFIOS-2026') return null
      const id = uid('d')
      mut((d) => {
        d.funds.push(newFund(id, 'Quỹ Tất Niên K65B', 'Quỹ liên hoan tất niên cuối năm của lớp K65B.', 'Quỹ sự kiện', 'Chi liên hoan tất niên', ['u1', 'u2', 'u6', 'u7', d.meId], { u6: 'treasurer', u7: 'approver', [d.meId]: 'member' }))
      })
      return id
    },
    // --- Quỹ chung
    createFund: async (f: Fund): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const treasurerId = Object.keys(f.roles).find((id) => f.roles[id] === 'treasurer')
        const approverId = Object.keys(f.roles).find((id) => f.roles[id] === 'approver')
        const result = await backend.createFund({
          name: f.name,
          description: f.desc,
          category: f.category,
          purpose: f.purpose,
          tone: f.tone,
          contributionAmount: f.rules.amount,
          contributionCycle: f.rules.cycle,
          requireReceipt: f.rules.requireReceipt,
          memberIds: f.memberIds,
          treasurerId,
          approverId,
        })
        await refreshData()
        return result.id
      }
      mut((d) => void d.funds.unshift(f))
      return f.id
    },
    submitContribution: async (fundId: string, amount: number, method: string, note: string, proof?: Receipt): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.submitContribution(fundId, { amount, method, note, proofName: proof?.name })
        await refreshData()
        return result.id
      }
      const id = uid('NQ-')
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        f.contribs.push({ id, memberId: d.meId, amount, method, note, proof, at: nowISO(), status: 'pending' })
        const tr = holder(f, 'treasurer')
        if (tr && tr !== d.meId) notify(d, 'fund', 'Khoản nộp mới chờ đối chiếu', `Bạn đã gửi ${fmt(amount)} vào ${f.name}. Số dư quỹ sẽ tăng sau khi thủ quỹ xác nhận.`, { screen: 'D11', p: { fundId } }, 'Xem lịch sử nộp', id)
      })
      return id
    },
    recordContribution: async (fundId: string, contribId: string): Promise<string | null> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.recordContribution(contribId)
        await refreshData()
        return result.ledgerEntryId
      }
      const f0 = sRef.current.funds.find((x) => x.id === fundId)
      const c0 = f0?.contribs.find((c) => c.id === contribId)
      if (!f0 || !c0 || c0.status !== 'pending') return null
      const txId = nextTxId(f0)
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        const c = f.contribs.find((x) => x.id === contribId)!
        const at = nowISO()
        const verifier = holder(f, 'treasurer') ?? d.meId
        f.ledger.push({
          id: txId, kind: 'contribution', dir: 'in', amount: c.amount, desc: c.note || 'Nộp quỹ', category: 'Đóng góp', memberId: c.memberId, approverId: verifier, at, receipt: c.proof, method: c.method,
          audit: [
            { at: c.at, actor: c.memberId, action: 'Gửi khoản nộp quỹ kèm minh chứng' },
            { at, actor: verifier, action: 'Đối chiếu sao kê & xác nhận ghi nhận' },
            { at, actor: 'system', action: 'Hệ thống ghi sổ, giao dịch khóa, không thể chỉnh sửa' },
          ],
        })
        c.status = 'recorded'
        c.txId = txId
        notify(d, 'fund', `Khoản nộp ${fmt(c.amount)} đã được ghi nhận`, `${userOf(d, c.memberId).short} đã nộp ${fmt(c.amount)} vào ${f.name}. Số dư chính thức mới: ${fmt(fundBalance(f))}.`, { screen: 'D09', p: { fundId, txId } }, 'Xem giao dịch', `${f.name} · ${txId}`, c.memberId)
      })
      return txId
    },
    submitRequest: async (fundId: string, r: { title: string; amount: number; purpose: string; category: string; spenderId: string; desc: string; receipt: Receipt }): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.submitFundRequest(fundId, {
          kind: 'expense',
          title: r.title,
          amount: r.amount,
          purpose: r.purpose,
          category: r.category,
          spenderId: r.spenderId,
          description: r.desc,
          receiptName: r.receipt.name,
        })
        await refreshData()
        return result.id
      }
      const id = uid('YC-')
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        f.requests.unshift({ id, kind: 'expense', ...r, requesterId: d.meId, at: nowISO(), status: 'pending' })
        const ap = holder(f, 'approver')
        notify(d, 'approval', 'Yêu cầu chi đã gửi, chờ phê duyệt', `${r.title} – ${fmt(r.amount)} đang chờ ${ap ? userOf(d, ap).short : 'người phê duyệt'} xem xét. Số dư chính thức của quỹ chưa thay đổi.`, { screen: 'D07', p: { fundId, requestId: id } }, 'Xem yêu cầu', `${f.name} · ${id}`)
      })
      return id
    },
    proposeReversal: async (fundId: string, txId: string, reason: string): Promise<string> => {
      if (sRef.current.meId !== ME) {
        const f = sRef.current.funds.find((x) => x.id === fundId)!
        const tx = f.ledger.find((x) => x.id === txId)!
        const result = await backend.submitFundRequest(fundId, {
          kind: 'reversal',
          title: `Đảo bút toán ${txId}`,
          amount: tx.amount,
          purpose: reason,
          category: 'Đính chính',
          spenderId: sRef.current.meId,
          description: `Đề xuất tạo giao dịch đảo cho ${txId}.`,
          refLedgerEntryId: txId,
        })
        await refreshData()
        return result.id
      }
      const id = uid('YC-')
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        const t = f.ledger.find((x) => x.id === txId)!
        f.requests.unshift({ id, kind: 'reversal', title: `Đảo bút toán ${txId}`, amount: t.amount, purpose: reason, category: 'Đính chính', requesterId: d.meId, spenderId: d.meId, desc: `Đề xuất tạo giao dịch đảo cho ${txId}. Giao dịch gốc được giữ nguyên.`, at: nowISO(), status: 'pending', refTxId: txId })
      })
      return id
    },
    approveRequest: async (fundId: string, reqId: string, approverId: string): Promise<{ ok: boolean; error?: string; txId?: string }> => {
      if (sRef.current.meId !== ME) {
        try {
          const result = await backend.decideFundRequest(reqId, 'approved')
          await refreshData()
          return { ok: true, txId: result.ledgerEntryId }
        } catch (error) {
          return { ok: false, error: error instanceof Error ? error.message : 'Không thể phê duyệt.' }
        }
      }
      const f0 = sRef.current.funds.find((x) => x.id === fundId)!
      const r0 = f0.requests.find((r) => r.id === reqId)!
      if (r0.status !== 'pending') return { ok: false, error: 'Yêu cầu này đã được xử lý.' }
      if (r0.requesterId === approverId) return { ok: false, error: 'Người đề xuất không thể tự phê duyệt yêu cầu của mình.' }
      const ref = r0.refTxId ? f0.ledger.find((t) => t.id === r0.refTxId) : undefined
      const dir: FundTx['dir'] = r0.kind === 'reversal' ? (ref?.dir === 'in' ? 'out' : 'in') : 'out'
      if (dir === 'out' && r0.amount > fundBalance(f0)) return { ok: false, error: `Số dư chính thức (${fmt(fundBalance(f0))}) không đủ để chi ${fmt(r0.amount)}. Hãy từ chối hoặc yêu cầu điều chỉnh.` }
      const txId = nextTxId(f0)
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        const r = f.requests.find((x) => x.id === reqId)!
        const at = nowISO()
        f.ledger.push({
          id: txId, kind: r.kind === 'reversal' ? 'reversal' : 'expense', dir, amount: r.amount, desc: r.kind === 'reversal' ? `Đảo bút toán ${r.refTxId}: ${r.purpose}` : r.title, category: r.category, memberId: r.requesterId, approverId, at, receipt: r.receipt, requestId: r.id, refTxId: r.refTxId,
          audit: [
            { at: r.at, actor: r.requesterId, action: r.kind === 'reversal' ? 'Đề xuất đảo bút toán kèm lý do' : 'Gửi yêu cầu chi kèm hóa đơn' },
            { at, actor: approverId, action: 'Phê duyệt yêu cầu' },
            { at, actor: 'system', action: 'Hệ thống ghi sổ & cập nhật số dư, giao dịch khóa, không thể chỉnh sửa' },
          ],
        })
        r.status = 'approved'
        r.decidedBy = approverId
        r.decidedAt = at
        r.txId = txId
        d.notifs.forEach((n) => n.to.screen === 'D07' && n.to.p?.requestId === reqId && (n.read = true))
        notify(d, 'fund', `${r.title}: ${fmt(r.amount)} đã được phê duyệt`, `Khoản chi đã được ghi sổ (${txId}). Số dư chính thức của ${f.name} còn ${fmt(fundBalance(f))}. Toàn bộ thành viên có thể xem trong sổ quỹ.`, { screen: 'D09', p: { fundId, txId } }, 'Xem giao dịch', `${f.name} · ${txId}`, approverId)
      })
      return { ok: true, txId }
    },
    rejectRequest: async (fundId: string, reqId: string, approverId: string, reason: string) => {
      if (sRef.current.meId !== ME) {
        await backend.decideFundRequest(reqId, 'rejected', reason)
        await refreshData()
        return
      }
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        const r = f.requests.find((x) => x.id === reqId)!
        r.status = 'rejected'
        r.decidedBy = approverId
        r.decidedAt = nowISO()
        r.reason = reason
        d.notifs.forEach((n) => n.to.screen === 'D07' && n.to.p?.requestId === reqId && (n.read = true))
        notify(d, 'approval', `${r.title}: yêu cầu bị từ chối`, `Lý do: ${reason}. Số dư chính thức của quỹ không thay đổi; yêu cầu vẫn được lưu để đối chiếu.`, { screen: 'D07', p: { fundId, requestId: reqId } }, 'Xem yêu cầu', `${f.name} · ${r.id}`, approverId)
      })
    },
    // --- Excel Integration. Rows from Excel never go straight into the immutable ledger:
    // income becomes a pending contribution (treasurer reconciles), expense becomes a pending request (approver decides).
    logExcel: (e: Omit<ExcelLog, 'id' | 'at'>) => mut((d) => void d.excelLog.unshift({ id: uid('xl'), at: nowISO(), ...e })),
    excelImport: async (fundId: string, file: string, items: { memberId?: string; dir: 'in' | 'out'; amount: number; desc: string; at: string; row: number }[]): Promise<{ contribs: number; requests: number }> => {
      if (sRef.current.meId !== ME) {
        const result = await backend.importExcel(fundId, {
          fileName: file,
          rows: items.map((i) => ({ memberId: i.memberId, direction: i.dir, amount: i.amount, description: i.desc, occurredAt: i.at, rowNo: i.row })),
        })
        await refreshData()
        return { contribs: result.contribs, requests: result.requests }
      }
      const c = items.filter((i) => i.dir === 'in').length
      const q = items.length - c
      act.excelImportSilent(fundId, file, items)
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        d.excelLog.unshift({ id: uid('xl'), kind: 'import', file, fundName: f.name, at: nowISO(), summary: `${items.length} dòng đã nhập · ${c} khoản thu chờ đối chiếu · ${q} khoản chi chờ phê duyệt` })
        notify(d, 'fund', `Đã nhập ${items.length} dòng từ Excel vào ${f.name}`, `${c} khoản thu chờ thủ quỹ đối chiếu và ${q} khoản chi chờ người phê duyệt. Số dư chính thức của quỹ chưa thay đổi.`, { screen: 'D02', p: { id: fundId } }, 'Mở quỹ để xử lý', `${f.name} · ${file}`)
      })
      return { contribs: c, requests: q }
    },
    excelSync: (fundId: string, file: string, ops: { adds: { memberId?: string; dir: 'in' | 'out'; amount: number; desc: string; at: string; row: number }[]; updates: { src: 'contrib' | 'request'; id: string; amount: number; desc: string }[]; reversals: { txId: string; reason: string }[]; summary: string }) => {
      act.excelImportSilent(fundId, file, ops.adds)
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        ops.updates.forEach((u) => {
          if (u.src === 'contrib') { const c = f.contribs.find((x) => x.id === u.id); if (c) { c.amount = u.amount; c.note = u.desc; c.src = file } }
          else { const q = f.requests.find((x) => x.id === u.id); if (q) { q.amount = u.amount; q.title = u.desc; q.src = file } }
        })
        d.excelLog.unshift({ id: uid('xl'), kind: 'sync', file, fundName: f.name, at: nowISO(), summary: ops.summary })
        notify(d, 'fund', `Đồng bộ Excel hoàn tất · ${f.name}`, `${ops.summary}. Giao dịch đã ghi sổ không bị ghi đè.`, { screen: 'D02', p: { id: fundId } }, 'Mở quỹ', `${f.name} · ${file}`)
      })
      ops.reversals.forEach((r) => act.proposeReversal(fundId, r.txId, r.reason))
    },
    excelImportSilent: (fundId: string, file: string, items: { memberId?: string; dir: 'in' | 'out'; amount: number; desc: string; at: string; row: number }[]) =>
      mut((d) => {
        const f = d.funds.find((x) => x.id === fundId)!
        items.forEach((i) => {
          if (i.dir === 'in') f.contribs.push({ id: uid('NQ-'), memberId: i.memberId ?? d.meId, amount: i.amount, method: 'Chuyển khoản', note: i.desc, at: i.at, status: 'pending', src: file })
          else f.requests.push({ id: uid('YC-'), kind: 'expense', title: i.desc, amount: i.amount, purpose: `Đồng bộ từ Excel: ${file} (dòng ${i.row})`, category: guessCategory(i.desc), requesterId: d.meId, spenderId: i.memberId ?? d.meId, desc: 'Khoản chi đồng bộ từ Excel, cần bổ sung hóa đơn khi phê duyệt.', at: i.at, status: 'pending', src: file })
        })
      }),
    // --- Notifications / profile
    markRead: (id: string) => {
      mut((d) => {
        const notification = d.notifs.find((n) => n.id === id)
        if (notification) notification.read = true
      })
      if (sRef.current.meId !== ME) void backend.markNotificationRead(id).catch(() => {})
    },
    markAllRead: () => {
      mut((d) => d.notifs.forEach((n) => (n.read = true)))
      if (sRef.current.meId !== ME) void backend.markAllNotificationsRead().catch(() => {})
    },
    saveProfile: async (p: Partial<State['me']>) => {
      if (sRef.current.meId === ME) return mut((d) => void Object.assign(d.me, p))
      await backend.updateProfile(p)
      await refreshData()
    },
    saveSettings: (p: Partial<State['settings']>) => {
      mut((d) => void Object.assign(d.settings, p))
      if (sRef.current.meId !== ME) void backend.updateSettings(p).catch((error) => showToast(error instanceof Error ? error.message : 'Không thể lưu cài đặt.', 'bad'))
    },
  }

  const confirm = useCallback((cfg: DialogCfg) => setDialog(cfg), [])
  return { s, sRef, mut, stack, dir, nav, act, sheet, setSheet, dialog, setDialog, confirm, toast, showToast, authReady, dataStatus, refreshData }
}

const CODES: Record<string, string> = { d1: 'K65B', d2: 'CLB', d3: 'TRO' }
export const codeOf = (f: Fund) => f.ledger[0]?.id.split('-')[0] ?? CODES[f.id] ?? f.id.toUpperCase()
const nextTxId = (f: Fund) => `${codeOf(f)}-${pad(f.ledger.length + 1).padStart(4, '0')}`
export function newFund(id: string, name: string, desc: string, category: string, purpose: string, memberIds: string[], roles: Fund['roles']): Fund {
  return {
    id, name, desc, category, purpose, memberIds, memberCount: memberIds.length, roles, tone: 3, status: 'active',
    bank: { bank: 'MB Bank', acc: `0888 ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`, holder: name.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D') },
    rules: { amount: 100000, cycle: 'Hàng tháng', maxNoApproval: 0, requireReceipt: true }, createdAt: nowISO(), ledger: [], requests: [], contribs: [],
  }
}

export type Store = ReturnType<typeof useStore>
const Ctx = createContext<Store>(null as unknown as Store)
export function Provider({ children }: { children: ReactNode }) {
  const store = useStore()
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>
}
export const useApp = () => useContext(Ctx)
export { USERS, scopeNets, simplify }
