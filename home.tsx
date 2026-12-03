import { useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowRight, BellRing, BookOpen, CheckCircle2, ChevronRight, Clock, Receipt as ReceiptIcon, Users, Landmark, Wallet } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, BrandBar, Card, Chips, Hero, ModuleTag, Page, SectionTitle, cx, EmptyState } from '../components/ui'
import { BarChart, Donut, Legend, LineChart } from '../components/charts'
import { fundBalance, holder, myNet, myRole, overview, scopeName, scopeNets, simplify, sumBy, user } from '../lib/calc'
import { ago, fmt, fmtDate, now, compact } from '../lib/format'
import { CAT_COLORS, HIST_CAT_SHARE, HIST_MONTHS, SPEND_CATS } from '../lib/seed'
import { CatTile } from './spend-shared'
import { TxIcon } from './fund-shared'

type P = 'week' | 'month' | 'year'
const DAY = 864e5

function buckets(p: P) {
  const n = now()
  if (p === 'week') return Array.from({ length: 7 }, (_, i) => { const d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - 6 + i); return { label: String(d.getDate()), from: d.getTime(), to: d.getTime() + DAY, hl: i === 6 } })
  if (p === 'month') return [[1, 8], [8, 15], [15, 22], [22, 32]].map(([a, b], i) => ({ label: `${a}–${Math.min(b - 1, 30)}`, from: new Date(n.getFullYear(), n.getMonth(), a).getTime(), to: new Date(n.getFullYear(), n.getMonth(), b).getTime(), hl: n.getDate() >= a && n.getDate() < b }))
  return Array.from({ length: 12 }, (_, i) => ({ label: `T${i + 1}`, from: new Date(n.getFullYear(), i, 1).getTime(), to: new Date(n.getFullYear(), i + 1, 1).getTime(), hl: i === n.getMonth() }))
}
const startOf = (p: P) => { const n = now(); return p === 'week' ? new Date(n.getFullYear(), n.getMonth(), n.getDate() - 6) : p === 'month' ? new Date(n.getFullYear(), n.getMonth(), 1) : new Date(n.getFullYear(), 0, 1) }

export function H01() {
  const { s, nav } = useApp()
  const [per, setPer] = useState<P>('month')
  const { owe, owed } = overview(s)
  const n = now()
  const monthFrom = new Date(n.getFullYear(), n.getMonth(), 1).getTime()
  // Only the current user's own share of expenses they took part in; other people's spending is excluded.
  const monthTotal = sumBy(s.expenses.filter((e) => new Date(e.at).getTime() >= monthFrom), (e) => e.shares[s.meId] ?? 0)
  const b = buckets(per)
  const bars = b.map((x, i) => {
    const live = sumBy(s.expenses.filter((e) => { const t = new Date(e.at).getTime(); return t >= x.from && t < x.to }), (e) => e.shares[s.meId] ?? 0)
    const hist = per === 'year' && i < 10 ? HIST_MONTHS[i] : 0
    return { label: x.label, value: live + hist, hl: x.hl }
  })
  const barTotal = sumBy(bars, (x) => x.value)
  const from = startOf(per)
  const cats = SPEND_CATS.map((c) => {
    const live = sumBy(s.expenses.filter((e) => e.category === c && new Date(e.at) >= from), (e) => e.shares[s.meId] ?? 0)
    const hist = per === 'year' ? Math.round(sumBy(HIST_MONTHS, (x) => x) * (HIST_CAT_SHARE[c] ?? 0)) : 0
    return { label: c, value: live + hist, color: CAT_COLORS[c] }
  }).filter((x) => x.value > 0).sort((a, b) => b.value - a.value)
  // Fund statistics only count what the current user personally contributed (recorded contributions).
  const myContribs = s.funds.flatMap((f) => f.ledger.filter((t) => t.kind === 'contribution' && t.memberId === s.meId).map((t) => ({ f, t })))
  const contribBars = b.map((x) => ({ label: x.label, hl: x.hl, value: sumBy(myContribs.filter(({ t }) => new Date(t.at).getTime() >= x.from && new Date(t.at).getTime() < x.to), ({ t }) => t.amount) }))
  const totalBal = sumBy(myContribs, ({ t }) => t.amount)
  const inPeriod = myContribs.filter(({ t }) => new Date(t.at) >= from)
  const pin = sumBy(inPeriod, ({ t }) => t.amount)
  const perFund = s.funds.map((f) => ({ f, v: sumBy(inPeriod.filter((x) => x.f.id === f.id), ({ t }) => t.amount) })).sort((a, b) => b.v - a.v)
  const periodName = per === 'week' ? '7 ngày qua' : per === 'month' ? `Tháng ${n.getMonth() + 1}` : `Năm ${n.getFullYear()}`

  const activity = useMemo(() => {
    const a: { k: string; m: 'spend' | 'fund'; actor: string; text: string; amount: number; sign: '+' | '-' | ''; at: string; go: () => void; icon: React.ReactNode }[] = []
    s.expenses.filter((e) => (e.shares[s.meId] ?? 0) > 0).forEach((e) => a.push({ k: e.id, m: 'spend', actor: e.payerId, text: `đã thêm khoản chi "${e.title}" · ${scopeName(s, e.scope)} · phần của bạn`, amount: e.shares[s.meId], sign: '', at: e.at, go: () => nav.go('C06', { id: e.id }), icon: <CatTile cat={e.category} /> }))
    s.settlements.filter((t) => t.from === s.meId || t.to === s.meId).forEach((t) => a.push({ k: t.id, m: 'spend', actor: t.from, text: t.status === 'confirmed' ? `đã thanh toán cho ${t.to === s.meId ? 'bạn' : user(s, t.to).short} (đã xác nhận)` : `báo đã chuyển cho ${t.to === s.meId ? 'bạn' : user(s, t.to).short} (chờ xác nhận)`, amount: t.amount, sign: '', at: t.at, go: () => nav.go('C09', { settlementId: t.id }), icon: <span className="size-11 rounded-[15px] bg-olive text-lime grid place-items-center"><ArrowRight size={20} /></span> }))
    myContribs.forEach(({ f, t }) => a.push({ k: f.id + t.id, m: 'fund', actor: t.memberId, text: `đã nộp quỹ · ${f.name}`, amount: t.amount, sign: t.dir === 'in' ? '+' : '-', at: t.at, go: () => nav.go('D09', { fundId: f.id, txId: t.id }), icon: <TxIcon t={t} /> }))
    return a.sort((x, y) => y.at.localeCompare(x.at)).slice(0, 6)
  }, [s])

  // Reminders
  const scopes = [...s.groups.map((g) => g.id), ...s.friends.map((f) => `f:${f}`)]
  const myDebts = scopes.flatMap((sc) => simplify(scopeNets(s, sc)).filter((t) => t.from === s.meId && !s.settlements.some((x) => x.scope === sc && x.status === 'pending' && x.from === t.from && x.to === t.to)).map((t) => ({ ...t, scope: sc })))
  const pendingIn = s.settlements.filter((t) => t.status === 'pending' && t.to === s.meId)
  const pendingOut = s.settlements.filter((t) => t.status === 'pending' && t.from === s.meId)
  const approvals = s.funds.flatMap((f) => f.requests.filter((r) => r.status === 'pending').map((r) => ({ f, r })))
  const contribQ = s.funds.flatMap((f) => (myRole(f, s.meId) === 'treasurer' ? f.contribs.filter((c) => c.status === 'pending' && c.memberId !== s.meId).map((c) => ({ f, c })) : []))
  const recentChanges = [...myContribs].sort((a, b) => b.t.at.localeCompare(a.t.at)).slice(0, 2)
  const todo = myDebts.length + pendingIn.length + approvals.filter((x) => myRole(x.f, s.meId) === 'approver').length + contribQ.length
  const Rem = ({ icon, title, sub, right, onClick, tone }: { icon: React.ReactNode; title: string; sub: string; right?: React.ReactNode; onClick: () => void; tone?: string }) => (
    <button onClick={onClick} className="w-full flex items-center gap-3 py-3 text-left"><span className={cx('size-10 rounded-[14px] grid place-items-center shrink-0', tone ?? 'bg-soft text-olive')}>{icon}</span><div className="flex-1 min-w-0"><div className="text-[13.5px] font-semibold text-forest truncate">{title}</div><div className="text-[12px] text-muted truncate">{sub}</div></div>{right}<ChevronRight size={16} className="text-muted shrink-0" /></button>
  )
  return (
    <Page pad={false} top={
      <Hero>
        <BrandBar />
        <div className="mt-5"><div className="text-[13px] text-white/70">Xin chào,</div><div className="text-[26px] font-semibold text-lime leading-tight tracking-[-0.01em]">{s.me.display}</div><div className="text-[12.5px] text-white/70 mt-1">Hôm nay, {fmtDate(n.toISOString())} · {todo > 0 ? `${todo} việc cần bạn xử lý` : 'Không có việc tồn đọng'}</div></div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))]">
        {/* Section 2 */}
        <SectionTitle action="Mở Chi tiêu nhóm" onAction={() => nav.reset('C01')}>Chi tiêu nhóm</SectionTitle>
        <Card solid className="p-4"><div className="flex items-center justify-between"><div><div className="text-[12.5px] text-muted">Bạn đã chi tiêu nhóm · Tháng {n.getMonth() + 1}</div><div className="num text-[28px] font-semibold text-forest">{fmt(monthTotal)}</div></div><span className="size-12 rounded-[16px] bg-[#e6ede0] text-olive grid place-items-center"><Users size={22} strokeWidth={1.8} /></span></div></Card>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <Card solid onClick={() => nav.go('C10')} className="p-4 !border-bad/20"><div className="text-[12.5px] text-muted">Bạn đang nợ</div><div className="num text-[20px] font-semibold text-bad mt-0.5">{fmt(owe)}</div><div className="text-[11.5px] text-muted mt-1">{myDebts.length} khoản cần chuyển</div></Card>
          <Card solid onClick={() => nav.go('C10')} className="p-4 !border-ok/20"><div className="text-[12.5px] text-muted">Bạn được nhận</div><div className="num text-[20px] font-semibold text-ok mt-0.5">{fmt(owed)}</div><div className="text-[11.5px] text-muted mt-1">{pendingIn.length ? `${pendingIn.length} chờ xác nhận` : 'từ bạn bè & nhóm'}</div></Card>
        </div>
        <div className="mt-3 flex items-center justify-between rounded-[16px] bg-soft px-4 py-3 text-[13px]"><span className="text-muted">Công nợ ròng của bạn</span><b className={cx('num', owed - owe >= 0 ? 'text-ok' : 'text-bad')}>{owed - owe >= 0 ? '+' : '-'}{fmt(Math.abs(owed - owe))}</b></div>

        {/* Section 3 */}
        <SectionTitle action="Mở Quỹ chung" onAction={() => nav.reset('D01')}>Quỹ chung</SectionTitle>
        <div className="rounded-[24px] hero-bg text-white p-5 relative overflow-hidden shadow-[0_18px_30px_-18px_rgba(39,51,33,.9)]">
                    <div className="relative"><div className="text-[12.5px] text-white/75 flex items-center gap-1.5"><Landmark size={14} />Bạn đã đóng vào các quỹ</div><div className="num text-[30px] font-semibold text-lime mt-0.5">{fmt(totalBal)}</div><div className="text-[11.5px] text-white/65">Các khoản thủ quỹ đã ghi sổ · {s.funds.length} quỹ</div></div>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-3">
          <Card solid className="p-4"><div className="text-[12px] text-muted flex items-center gap-1"><ArrowDownToLine size={13} className="text-ok" />Bạn đã đóng · {periodName}</div><div className="num text-[17px] font-semibold text-ok mt-1">{fmt(pin)}</div></Card>
          <Card solid className="p-4"><div className="text-[12px] text-muted flex items-center gap-1"><Landmark size={13} className="text-olive" />Số lần nộp · {periodName}</div><div className="num text-[17px] font-semibold text-forest mt-1">{inPeriod.length} lần</div></Card>
        </div>

        {/* Section 4 */}
        <SectionTitle action="Xuất Excel" onAction={() => nav.go('X07', { report: 'cashflow', scope: 'all', period: 'all' })}>Phân tích tài chính</SectionTitle>
        <Chips scroll={false} value={per} onChange={setPer} options={[{ value: 'week', label: 'Tuần' }, { value: 'month', label: 'Tháng' }, { value: 'year', label: 'Năm' }]} />
        <Card solid className="p-4 mt-3">
          <div className="flex items-center justify-between mb-2"><div><div className="font-semibold text-forest text-[14.5px]">Chi tiêu của bạn trong nhóm {per === 'week' ? 'theo ngày' : per === 'month' ? 'theo tuần' : 'theo tháng'}</div><div className="text-[12px] text-muted">Tổng {periodName}: <b className="text-forest num">{fmt(barTotal)}</b></div></div><ModuleTag m="spend" /></div>
          <BarChart data={bars} />
        </Card>
        <Card solid className="p-4 mt-3">
          <div className="flex items-center justify-between mb-3"><div className="font-semibold text-forest text-[14.5px]">Chi tiêu theo danh mục</div><ModuleTag m="spend" /></div>
          {cats.length ? <div className="flex items-center gap-4"><Donut parts={cats} /><div className="flex-1 space-y-1.5 min-w-0">{cats.slice(0, 5).map((c) => <div key={c.label} className="flex items-center gap-2 text-[12px]"><i className="size-2.5 rounded-full shrink-0" style={{ background: c.color }} /><span className="flex-1 truncate text-forest">{c.label}</span><b className="num text-forest">{Math.round((c.value / sumBy(cats, (x) => x.value)) * 100)}%</b></div>)}</div></div> : <EmptyState title="Chưa có chi tiêu" msg={`Không có khoản chi nào trong ${periodName.toLowerCase()}.`} />}
        </Card>
        <Card solid className="p-4 mt-3">
          <div className="flex items-center justify-between mb-2"><div><div className="font-semibold text-forest text-[14.5px]">Bạn đã đóng quỹ {per === 'week' ? 'theo ngày' : per === 'month' ? 'theo tuần' : 'theo tháng'}</div><div className="text-[12px] text-muted">Tổng {periodName}: <b className="text-forest num">{fmt(pin)}</b></div></div><ModuleTag m="fund" /></div>
          <BarChart data={contribBars} />
          <div className="mt-3 pt-3 border-t border-line space-y-2">
            <div className="text-[12px] font-semibold text-muted">Đóng theo từng quỹ · {periodName}</div>
            {perFund.map(({ f, v }) => <button key={f.id} onClick={() => nav.go('D11', { fundId: f.id })} className="w-full flex items-center justify-between text-[13px]"><span className="text-forest font-medium truncate">{f.name}</span><b className={cx('num', v ? 'text-forest' : 'text-muted')}>{fmt(v)}</b></button>)}
          </div>
        </Card>

        {/* Section 5 */}
        <SectionTitle>Hoạt động gần đây</SectionTitle>
        <Card solid className="px-4 divide-y divide-line">
          {activity.map((a) => (
            <button key={a.k} onClick={a.go} className="w-full flex items-start gap-3 py-3 text-left">
              {a.icon}
              <div className="flex-1 min-w-0"><div className="mb-0.5"><ModuleTag m={a.m} /></div><div className="text-[13px] text-forest leading-snug"><b>{a.actor === s.meId ? 'Bạn' : user(s, a.actor).short}</b> {a.text}</div><div className="text-[11.5px] text-muted mt-0.5">{ago(a.at)}</div></div>
              <div className={cx('num font-semibold text-[14px] shrink-0', a.sign === '+' ? 'text-ok' : a.sign === '-' ? 'text-bad' : 'text-forest')}>{a.sign}{fmt(a.amount)}</div>
            </button>
          ))}
        </Card>

        {/* Section 6 */}
        <SectionTitle>Nhắc nhở quan trọng</SectionTitle>
        <div className="space-y-3">
          <Card solid className="px-4"><div className="pt-3.5"><ModuleTag m="spend" /></div><div className="divide-y divide-line">
            {myDebts.map((d) => <Rem key={d.scope + d.to} icon={<ArrowRight size={18} />} tone="bg-bad-bg text-bad" title={`Nợ ${user(s, d.to).short} · ${fmt(d.amount)}`} sub={scopeName(s, d.scope)} onClick={() => nav.go('C08', { scope: d.scope, from: d.from, to: d.to, amount: d.amount })} right={<Badge tone="bad">Thanh toán</Badge>} />)}
            {pendingIn.map((t) => <Rem key={t.id} icon={<Clock size={18} />} tone="bg-warn-bg text-warn" title={`${user(s, t.from).short} chuyển ${fmt(t.amount)} – chờ bạn xác nhận`} sub="Xác nhận để gạch nợ" onClick={() => nav.go('C09', { settlementId: t.id })} right={<Badge tone="warn">Xác nhận</Badge>} />)}
            {pendingOut.map((t) => <Rem key={t.id} icon={<Clock size={18} />} tone="bg-warn-bg text-warn" title={`Bạn đã chuyển ${fmt(t.amount)} cho ${user(s, t.to).short}`} sub="Chờ người nhận xác nhận" onClick={() => nav.go('C09', { settlementId: t.id })} />)}
            {!myDebts.length && !pendingIn.length && !pendingOut.length && <div className="py-4 text-[13px] text-muted flex items-center gap-2"><CheckCircle2 size={17} className="text-ok" />Không có công nợ cần xử lý</div>}
          </div></Card>
          <Card solid className="px-4"><div className="pt-3.5"><ModuleTag m="fund" /></div><div className="divide-y divide-line">
            {approvals.map(({ f, r }) => <Rem key={r.id} icon={<ReceiptIcon size={18} />} tone="bg-warn-bg text-warn" title={`${r.title} · ${fmt(r.amount)}`} sub={`${f.name} · ${myRole(f, s.meId) === 'approver' ? 'Chờ bạn phê duyệt' : 'Đang chờ phê duyệt'}`} onClick={() => nav.go('D07', { fundId: f.id, requestId: r.id })} right={myRole(f, s.meId) === 'approver' ? <Badge tone="warn">Duyệt</Badge> : undefined} />)}
            {contribQ.map(({ f, c }) => <Rem key={c.id} icon={<ArrowDownToLine size={18} />} tone="bg-warn-bg text-warn" title={`${user(s, c.memberId).short} nộp ${fmt(c.amount)} chờ đối chiếu`} sub={f.name} onClick={() => nav.go('D02', { id: f.id })} right={<Badge tone="warn">Đối chiếu</Badge>} />)}
            {recentChanges.map(({ f, t }) => <Rem key={f.id + t.id} icon={<BookOpen size={18} />} title={`Bạn đã nộp ${fmt(t.amount)} · ${t.desc}`} sub={`${f.name} · ${ago(t.at)}`} onClick={() => nav.go('D09', { fundId: f.id, txId: t.id })} />)}
          </div></Card>
        </div>
      </div>
    </Page>
  )
}
