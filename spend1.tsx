import { useMemo, useState } from 'react'
import { BellRing, CreditCard, FileText, Plus, Receipt as ReceiptIcon, Settings, UserPlus, Users, Wallet, ArrowRight, Clock, ChevronRight, Banknote, ScanLine, Info } from 'lucide-react'
import { useApp } from '../store'
import { BrandBar, Avatar, AvatarStack, Badge, Btn, Card, Chips, EmptyState, Hero, HeroBar, IconBtn, Page, SearchField, Segmented, SectionTitle, cx, Row } from '../components/ui'
import { expenseStatus, myNet, overview, scopeMembers, scopeName, scopeNets, simplify, sumBy, user } from '../lib/calc'
import { ago, fmt, fmtDate, fmtShortDate } from '../lib/format'
import { CatTile, DebtBadge, PayBadge, NetText, scopeRoute } from './spend-shared'

export function C01() {
  const { s, nav } = useApp()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'all' | 'friend' | 'group'>('all')
  const { owe, owed } = overview(s)
  const pendingIn = s.settlements.filter((t) => t.status === 'pending' && t.to === s.meId)
  const items = useMemo(() => {
    const list = [
      ...s.groups.map((g) => ({ key: g.id, kind: 'group' as const, name: g.name, scope: g.id, sub: `${g.memberIds.length} thành viên`, tone: g.tone, id: g.id })),
      ...s.friends.map((u) => ({ key: u, kind: 'friend' as const, name: user(s, u).name, scope: `f:${u}`, sub: 'Bạn bè', tone: user(s, u).tone, id: u })),
    ].map((x) => ({ ...x, net: myNet(s, x.scope) }))
    return list.filter((x) => (f === 'all' || x.kind === f) && x.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(b.net !== 0) - Number(a.net !== 0) || Math.abs(b.net) - Math.abs(a.net))
  }, [s, q, f])
  const counts = { all: s.groups.length + s.friends.length, friend: s.friends.length, group: s.groups.length }
  return (
    <Page pad={false} top={
      <Hero>
        <BrandBar back />
        <div className="mt-5 text-[13px] font-semibold text-white/70">CHI TIÊU NHÓM</div>
        <div className="grid grid-cols-2 gap-3 mt-2.5">
          <div className="rounded-[20px] bg-[#1f2b16]/60 border border-lime/20 p-3.5"><div className="text-[12px] text-white/70">Bạn đang nợ</div><div className="num text-[22px] font-semibold text-[#ffd9d2] mt-0.5">{fmt(owe)}</div></div>
          <div className="rounded-[20px] bg-[#1f2b16]/60 border border-lime/20 p-3.5"><div className="text-[12px] text-white/70">Bạn được nhận</div><div className="num text-[22px] font-semibold text-lime mt-0.5">{fmt(owed)}</div></div>
        </div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-4">
        {pendingIn.length > 0 && (
          <Card solid onClick={() => nav.go('C09', { settlementId: pendingIn[0].id })} className="p-3.5 flex items-center gap-3">
            <span className="size-10 rounded-full bg-warn/12 text-warn grid place-items-center"><Clock size={19} /></span>
            <div className="flex-1 text-[13.5px] text-forest"><b>{pendingIn.length} thanh toán</b> đang chờ bạn xác nhận đã nhận tiền</div><ChevronRight size={18} className="text-olive" />
          </Card>
        )}
        <SearchField value={q} onChange={setQ} placeholder="Tìm bạn bè hoặc nhóm" />
        <Chips value={f} onChange={setF} options={[{ value: 'all', label: 'Tất cả', count: counts.all }, { value: 'friend', label: 'Cá nhân', count: counts.friend }, { value: 'group', label: 'Nhóm', count: counts.group }]} />
        <Card className="grid grid-cols-4 py-3">
          {[
            { i: <Plus size={21} />, l: 'Thêm chi', a: () => nav.go('C04') },
            { i: <UserPlus size={21} />, l: 'Thêm bạn', a: () => nav.go('E03') },
            { i: <Users size={21} />, l: 'Tạo nhóm', a: () => nav.go('C11') },
            { i: <BellRing size={21} />, l: 'Lịch nhắc', a: () => nav.go('C10') },
          ].map((x) => (
            <button key={x.l} onClick={x.a} className="flex flex-col items-center gap-1.5 active:opacity-60 transition">
              <span className="size-10 rounded-full bg-olive/12 text-olive grid place-items-center">{x.i}</span>
              <span className="text-[12px] font-medium text-forest">{x.l}</span>
            </button>
          ))}
        </Card>
        <SectionTitle>Danh sách bạn bè / nhóm</SectionTitle>
        <div className="space-y-3 -mt-1">
          {items.map((x) => (
            <Card key={x.key} onClick={() => (x.kind === 'group' ? nav.go('C03', { id: x.id }) : nav.go('C02', { friend: x.id }))} className="p-3.5 flex items-center gap-3.5">
              <Avatar id={x.kind === 'friend' ? x.id : undefined} name={x.name} kind={x.kind === 'group' ? 'group' : 'user'} tone={x.tone} size={50} />
              <div className="flex-1 min-w-0">
                <div className="text-[15.5px] font-semibold text-forest truncate">{x.name}</div>
                <div className="text-[12.5px] text-muted flex items-center gap-1">{x.kind === 'group' && <Users size={13} />}{x.sub}</div>
              </div>
              <div className="text-right flex flex-col items-end gap-1"><NetText net={x.net} /><DebtBadge net={x.net} /></div>
            </Card>
          ))}
          {items.length === 0 && <EmptyState title="Không tìm thấy kết quả" msg="Thử tìm bằng tên khác, hoặc thêm bạn bè / tạo nhóm mới để bắt đầu chia tiền." action="Tạo nhóm mới" onAction={() => nav.go('C11')} />}
        </div>
      </div>
    </Page>
  )
}

type Filter = 'all' | 'expense' | 'payment' | 'open'
/** Shared history list for C02 and C03. */
function History({ scope, filter, limit }: { scope: string; filter: Filter; limit?: number }) {
  const { s, nav } = useApp()
  const st = expenseStatus(s, scope)
  const rows = [
    ...s.expenses.filter((e) => e.scope === scope).map((e) => ({ t: 'e' as const, at: e.at, e })),
    ...s.settlements.filter((t) => t.scope === scope).map((t) => ({ t: 's' as const, at: t.at, x: t })),
  ].sort((a, b) => b.at.localeCompare(a.at))
  const list = rows.filter((r) => (filter === 'all' ? true : filter === 'expense' ? r.t === 'e' : filter === 'payment' ? r.t === 's' : r.t === 'e' && (st[r.e.id]?.status === 'open' || st[r.e.id]?.status === 'partial') || (r.t === 's' && r.x.status === 'pending'))).slice(0, limit)
  if (!list.length) return <EmptyState title="Chưa có giao dịch phù hợp" msg="Thay đổi bộ lọc hoặc thêm khoản chi mới để bắt đầu." />
  return (
    <div className="space-y-3">
      {list.map((r) =>
        r.t === 'e' ? (
          <Card key={r.e.id} onClick={() => nav.go('C06', { id: r.e.id })} className="p-3.5 flex items-center gap-3">
            <CatTile cat={r.e.category} />
            <div className="flex-1 min-w-0">
              <div className="text-[14.5px] font-semibold text-forest truncate">{r.e.title}</div>
              <div className="text-[12px] text-muted truncate">{r.e.payerId === s.meId ? 'Bạn' : user(s, r.e.payerId).short} đã trả {fmt(r.e.amount)} · {fmtShortDate(r.e.at)}</div>
              <div className="mt-1"><PayBadge st={st[r.e.id]?.status ?? 'none'} /></div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-muted">{r.e.payerId === s.meId ? 'Bạn cho vay' : 'Phần của bạn'}</div>
              <div className={cx('num font-semibold text-[15px]', r.e.payerId === s.meId ? 'text-ok' : 'text-bad')}>{fmt(r.e.payerId === s.meId ? r.e.amount - (r.e.shares[s.meId] ?? 0) : r.e.shares[s.meId] ?? 0)}</div>
            </div>
          </Card>
        ) : (
          <Card key={r.x.id} onClick={() => nav.go('C09', { settlementId: r.x.id })} className="p-3.5 flex items-center gap-3">
            <span className="size-11 rounded-[15px] bg-olive/90 text-lime grid place-items-center shrink-0"><Banknote size={21} /></span>
            <div className="flex-1 min-w-0">
              <div className="text-[14.5px] font-semibold text-forest truncate">{r.x.from === s.meId ? 'Bạn' : user(s, r.x.from).short} đã trả {r.x.to === s.meId ? 'bạn' : user(s, r.x.to).short}</div>
              <div className="text-[12px] text-muted">{fmtShortDate(r.x.at)} · Thanh toán VietQR</div>
              <div className="mt-1">{r.x.status === 'confirmed' ? <Badge tone="ok">Đã xác nhận nhận tiền</Badge> : <Badge tone="warn" icon={<Clock size={12} />}>Chờ xác nhận</Badge>}</div>
            </div>
            <div className="num font-semibold text-[15px] text-forest">{fmt(r.x.amount)}</div>
          </Card>
        ),
      )}
    </div>
  )
}
const FILTERS: { value: Filter; label: string }[] = [{ value: 'all', label: 'Tất cả' }, { value: 'expense', label: 'Khoản chi' }, { value: 'payment', label: 'Thanh toán' }, { value: 'open', label: 'Chưa thanh toán' }]

export function C02({ p }: { p: { friend: string } }) {
  const { s, nav, confirm } = useApp()
  const scope = `f:${p.friend}`
  const u = user(s, p.friend)
  const net = myNet(s, scope)
  const [f, setF] = useState<Filter>('all')
  const pending = s.settlements.filter((t) => t.scope === scope && t.status === 'pending')
  const pay = () => {
    if (net < 0) return nav.go('C08', { scope, from: s.meId, to: p.friend, amount: -net })
    const inc = pending.find((t) => t.to === s.meId)
    if (inc) return nav.go('C09', { settlementId: inc.id })
    confirm({ title: net > 0 ? 'Bạn đang là người nhận' : 'Không có khoản cần thanh toán', msg: net > 0 ? `${u.short} đang nợ bạn ${fmt(net)}. COFIOS sẽ tự nhắc giúp bạn theo lịch. Khoản nợ chỉ được gạch sau khi bạn xác nhận đã nhận tiền.` : 'Giữa bạn và người này hiện không còn công nợ.', hideCancel: true, confirmLabel: 'Đã hiểu' })
  }
  return (
    <Page pad={false} top={
      <Hero>
        <HeroBar title="Bạn bè" sub="Chia chi tiêu 1–1" />
        <div className="flex items-center gap-4 mt-5">
          <Avatar id={p.friend} size={72} ring />
          <div className="min-w-0"><div className="text-[24px] font-semibold text-lime leading-tight truncate">{u.name}</div><div className="text-[12.5px] text-white/70 mt-1">{u.bank.bank} · STK {u.bank.acc}</div></div>
        </div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-5">
        <Card solid className="p-5">
          <div className="flex items-center justify-between"><span className="text-[13px] font-semibold text-muted">{net < 0 ? `Bạn nợ ${u.short}` : net > 0 ? `${u.short} nợ bạn` : 'Số dư giữa hai bạn'}</span><DebtBadge net={net} /></div>
          <div className="mt-1"><NetText net={net} big /></div>
          {pending.length > 0 && <div className="mt-3 flex items-center gap-2 text-[12.5px] text-warn bg-warn-bg rounded-[12px] px-3 py-2"><Clock size={14} />Có {pending.length} thanh toán đang chờ xác nhận, chưa được trừ vào số dư</div>}
          <button onClick={() => nav.go('C07', { scope })} className="mt-3 text-[13px] font-semibold text-olive flex items-center gap-1">Xem tóm tắt công nợ <ArrowRight size={14} /></button>
        </Card>
        <div className="grid grid-cols-3 gap-2.5">
          <Btn variant="primary" onClick={() => nav.go('C04', { scope })} className="!px-2 flex-col !h-[68px] !gap-1 text-[12.5px]"><Plus size={20} />Thêm chi</Btn>
          <Btn variant="secondary" onClick={pay} className="!px-2 flex-col !h-[68px] !gap-1 text-[12.5px]"><CreditCard size={20} />Thanh toán</Btn>
          <Btn variant="secondary" onClick={() => nav.go('C10', { scope })} className="!px-2 flex-col !h-[68px] !gap-1 text-[12.5px]"><BellRing size={20} />Lịch nhắc</Btn>
        </div>
        <div><SectionTitle>Lịch sử giao dịch</SectionTitle><Chips value={f} onChange={setF} options={FILTERS} /><div className="mt-3"><History scope={scope} filter={f} /></div></div>
      </div>
    </Page>
  )
}

export function C03({ p }: { p: { id: string } }) {
  const { s, nav } = useApp()
  const g = s.groups.find((x) => x.id === p.id)
  const [tab, setTab] = useState<'act' | 'mem'>('act')
  const [f, setF] = useState<Filter>('all')
  if (!g) return <Page top={<Hero><HeroBar title="Nhóm" /></Hero>}><EmptyState title="Nhóm không còn tồn tại" msg="Nhóm này đã bị xóa hoặc bạn đã rời nhóm." action="Về danh sách" onAction={() => nav.reset('C01')} /></Page>
  const nets = scopeNets(s, g.id)
  const total = sumBy(s.expenses.filter((e) => e.scope === g.id), (e) => e.amount)
  const outstanding = sumBy(Object.values(nets).filter((v) => v > 0), (v) => v)
  const mine = nets[s.meId] ?? 0
  const members = [...g.memberIds].sort((a, b) => Math.abs(nets[b] ?? 0) - Math.abs(nets[a] ?? 0))
  return (
    <Page pad={false} top={
      <Hero>
        <HeroBar title={g.name} sub={`${g.memberIds.length} thành viên`} right={<IconBtn dark label="Cài đặt nhóm" onClick={() => nav.go('C12', { id: g.id })}><Settings size={20} /></IconBtn>} />
        <div className="grid grid-cols-3 gap-2.5 mt-4">
          {[['Tổng chi nhóm', fmt(total), 'text-lime'], ['Số dư của bạn', (mine > 0 ? '+' : mine < 0 ? '-' : '') + fmt(Math.abs(mine)), mine < 0 ? 'text-[#ffd0c8]' : 'text-lime'], ['Nợ còn lại', fmt(outstanding), 'text-lime']].map(([k, v, c]) => (
            <div key={k} className="rounded-[18px] bg-[#1f2b16]/60 border border-lime/20 p-3"><div className="text-[11px] text-white/70 leading-tight">{k}</div><div className={cx('num text-[15px] font-semibold mt-1', c)}>{v}</div></div>
          ))}
        </div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-4">
        <Segmented value={tab} onChange={setTab} options={[{ value: 'act', label: 'Hoạt động' }, { value: 'mem', label: 'Thành viên & công nợ' }]} />
        <div className="grid grid-cols-3 gap-2.5">
          <Btn onClick={() => nav.go('C04', { scope: g.id })} className="!px-1 flex-col !h-[64px] !gap-1 text-[12.5px]"><Plus size={19} />Thêm chi</Btn>
          <Btn variant="secondary" onClick={() => nav.go('C07', { scope: g.id })} className="!px-1 flex-col !h-[64px] !gap-1 text-[12.5px]"><ScanLine size={19} />Tóm tắt nợ</Btn>
          <Btn variant="secondary" onClick={() => nav.go('C12', { id: g.id })} className="!px-1 flex-col !h-[64px] !gap-1 text-[12.5px]"><Info size={19} />Thông tin</Btn>
        </div>
        {tab === 'act' ? (
          <><Chips value={f} onChange={setF} options={FILTERS} /><History scope={g.id} filter={f} /></>
        ) : (
          <div className="space-y-3">
            {members.map((m) => (
              <Card key={m} className="p-3.5 flex items-center gap-3">
                <Avatar id={m} size={46} />
                <div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[15px] truncate">{m === s.meId ? `${user(s, m).name} (Bạn)` : user(s, m).name}</div><div className="text-[12px] text-muted">{m === g.ownerId ? 'Chủ nhóm' : 'Thành viên'}</div></div>
                <div className="text-right flex flex-col items-end gap-1"><NetText net={nets[m] ?? 0} /><DebtBadge net={nets[m] ?? 0} /></div>
              </Card>
            ))}
            <Btn full variant="secondary" onClick={() => nav.go('C07', { scope: g.id })} icon={<ScanLine size={18} />}>Xem tối giản công nợ</Btn>
          </div>
        )}
      </div>
    </Page>
  )
}
export { scopeRoute, scopeMembers, scopeName, simplify, ago, fmtDate, FileText, Wallet, ReceiptIcon, AvatarStack, Row }
