import { useState } from 'react'
import { ArrowRight, BellRing, Check, ChevronDown, Clock, Copy, Download, Link2, Plus, Send, ShieldCheck, Trash2, UserMinus, UserPlus, Users, LogOut } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Checkbox, EmptyState, Field, Footer, Hero, HeroBar, KV, Page, SearchField, Segmented, SectionTitle, SimBox, Stepper, SuccessMark, TextArea, TextInput, Toggle, TopBar, FakeQR, Logo, cx, ErrorState } from '../components/ui'
import { myNet, rawPairDebts, scopeMembers, scopeName, scopeNets, simplify, sumBy, user } from '../lib/calc'
import { ago, fmt, fmtDateTime, fmtShortDate } from '../lib/format'
import { dayLabel, nextAt, openDebts } from '../lib/remind'
import { NetText, scopeRoute, CatTile } from './spend-shared'

export function C07({ p }: { p: { scope: string } }) {
  const { s, nav, confirm, setSheet } = useApp()
  const nets = scopeNets(s, p.scope)
  const transfers = simplify(nets)
  const raw = rawPairDebts(s, p.scope)
  const [open, setOpen] = useState(false)
  const members = scopeMembers(s, p.scope)
  const maxAbs = Math.max(...Object.values(nets).map(Math.abs), 1)
  const sumOut = sumBy(transfers, (t) => t.amount)
  const sumIn = sumBy(Object.values(nets).filter((v) => v > 0), (v) => v)
  const pendingFor = (t: { from: string; to: string }) => s.settlements.find((x) => x.scope === p.scope && x.status === 'pending' && x.from === t.from && x.to === t.to)
  const pay = () => {
    const mine = transfers.find((t) => t.from === s.meId && !pendingFor(t))
    if (mine) return nav.go('C08', { scope: p.scope, ...mine })
    confirm({ title: 'Không có khoản cần chuyển', msg: transfers.some((t) => t.from === s.meId) ? 'Khoản chuyển của bạn đang chờ người nhận xác nhận.' : 'Hiện bạn không phải chuyển tiền cho ai trong danh sách này.', hideCancel: true, confirmLabel: 'Đã hiểu' })
  }
  const tap = (t: { from: string; to: string; amount: number }) => {
    const pend = pendingFor(t)
    if (t.from === s.meId) return pend ? nav.go('C09', { settlementId: pend.id }) : nav.go('C08', { scope: p.scope, ...t })
    if (t.to === s.meId) return pend ? nav.go('C09', { settlementId: pend.id }) : setSheet({ title: `${user(s, t.from).short} cần chuyển cho bạn`, body: <div className="space-y-3"><p className="text-[14px] text-muted">Bạn là người nhận {fmt(t.amount)}. COFIOS sẽ tự nhắc giúp theo lịch; khoản nợ chỉ được gạch sau khi bạn xác nhận đã nhận tiền.</p><Btn full onClick={() => nav.go('C10', { scope: p.scope })} icon={<BellRing size={18} />}>Xem lịch nhắc</Btn></div> })
    setSheet({ title: 'Giao dịch của thành viên khác', body: <p className="text-[14px] text-muted leading-relaxed">{user(s, t.from).name} chuyển {fmt(t.amount)} cho {user(s, t.to).name}. Chỉ hai người trong giao dịch này mới có thể thanh toán và xác nhận.</p> })
  }
  return (
    <Page top={<TopBar title="Tóm tắt công nợ" />} footer={transfers.length ? <Footer><Btn size="lg" full onClick={pay}>Tiến hành thanh toán</Btn></Footer> : undefined}>
      <div className="text-[13px] text-muted -mt-2 mb-4">{scopeName(s, p.scope)}</div>
      {transfers.length === 0 ? <EmptyState icon={<ShieldCheck size={30} />} title="Tất cả đã thanh toán" msg="Không còn công nợ nào cần xử lý trong nhóm này." action="Quay lại" onAction={nav.back} /> : (
        <>
          <Card solid className="p-5">
            <div className="text-[13px] font-semibold text-muted mb-3">Tối giản công nợ</div>
            <div className="flex items-center justify-around">
              <div className="text-center"><div className="num text-[34px] font-semibold text-muted line-through decoration-2">{raw.length}</div><div className="text-[12px] text-muted">lượt chuyển trước</div></div>
              <ArrowRight className="text-olive" />
              <div className="text-center"><div className="num text-[38px] font-semibold text-olive">{transfers.length}</div><div className="text-[12px] text-forest font-semibold">lượt chuyển sau</div></div>
            </div>
            <div className="mt-3 text-center text-[13px] text-olive font-medium">{raw.length > transfers.length ? `Giảm ${raw.length - transfers.length} lượt chuyển tiền không cần thiết` : 'Đã ở mức tối thiểu'}</div>
          </Card>
          <SectionTitle>Số dư ròng từng thành viên</SectionTitle>
          <Card className="px-4 divide-y divide-line">
            {members.map((m) => {
              const v = nets[m] ?? 0
              return (
                <div key={m} className="py-3">
                  <div className="flex items-center gap-3"><Avatar id={m} size={36} /><div className="flex-1 text-[14px] font-semibold text-forest">{m === s.meId ? 'Bạn' : user(s, m).short}</div><div className="text-right"><NetText net={v} /><div className="text-[11.5px] text-muted">{v > 0 ? 'Được nhận' : v < 0 ? 'Cần trả' : 'Đã cân bằng'}</div></div></div>
                  <div className="mt-2 h-2 rounded-full bg-soft relative overflow-hidden"><div className={cx('absolute top-0 h-full rounded-full', v >= 0 ? 'left-1/2 bg-nature' : 'right-1/2 bg-bad/60')} style={{ width: `${(Math.abs(v) / maxAbs) * 50}%` }} /><i className="absolute left-1/2 top-0 h-full w-px bg-forest/30" /></div>
                </div>
              )
            })}
          </Card>
          <SectionTitle>Thanh toán tối ưu</SectionTitle>
          <div className="space-y-3">
            {transfers.map((t) => {
              const pend = pendingFor(t)
              return (
                <Card key={`${t.from}${t.to}`} onClick={() => tap(t)} className={cx('p-3.5', (t.from === s.meId || t.to === s.meId) && '!border-nature')}>
                  <div className="flex items-center gap-2.5">
                    <Avatar id={t.from} size={38} /><ArrowRight size={16} className="text-olive" /><Avatar id={t.to} size={38} />
                    <div className="flex-1 min-w-0 ml-1"><div className="text-[13.5px] font-semibold text-forest truncate">{t.from === s.meId ? 'Bạn' : user(s, t.from).short} → {t.to === s.meId ? 'Bạn' : user(s, t.to).short}</div><div className="mt-0.5">{pend ? <Badge tone="warn" icon={<Clock size={12} />}>Chờ xác nhận</Badge> : t.from === s.meId ? <Badge tone="bad">Bạn cần chuyển</Badge> : t.to === s.meId ? <Badge tone="ok">Bạn sẽ nhận</Badge> : <Badge tone="neutral">Thành viên khác</Badge>}</div></div>
                    <div className="num font-semibold text-[16px] text-forest">{fmt(t.amount)}</div>
                  </div>
                </Card>
              )
            })}
          </div>
          <div className="mt-3 flex items-center gap-2 text-[12.5px] text-ok bg-ok-bg rounded-[14px] px-3.5 py-2.5"><Check size={16} />Cân bằng: tổng nhận {fmt(sumIn)} = tổng chuyển {fmt(sumOut)}</div>
          <button onClick={() => setOpen(!open)} className="mt-5 w-full flex items-center justify-between text-[14px] font-semibold text-forest glass rounded-[18px] px-4 h-12">Công nợ gốc trước tối giản ({raw.length}) <ChevronDown size={18} className={cx('transition', open && 'rotate-180')} /></button>
          {open && <Card className="px-4 mt-2 divide-y divide-line">{raw.map((r) => <div key={r.from + r.to} className="flex items-center justify-between py-3 text-[13.5px]"><span className="text-forest font-medium">{user(s, r.from).short} → {user(s, r.to).short}</span><b className="num text-muted">{fmt(r.amount)}</b></div>)}</Card>}
        </>
      )}
    </Page>
  )
}

const noAccent = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
export function C08({ p }: { p: { scope: string; from: string; to: string; amount: number } }) {
  const { s, nav, act, confirm, showToast } = useApp()
  const to = user(s, p.to)
  const existing = s.settlements.find((t) => t.scope === p.scope && t.from === p.from && t.to === p.to && t.status === 'pending')
  const [sid, setSid] = useState<string | undefined>(existing?.id)
  const desc = `COFIOS ${noAccent(user(s, p.from).short)} tra ${noAccent(to.short)} ${p.amount}`
  const info = `${to.name} · ${to.bank.bank} · ${to.bank.acc} · ${fmt(p.amount)} · ${desc}`
  const copy = () => { navigator.clipboard?.writeText(info).catch(() => {}); showToast('Đã sao chép thông tin chuyển khoản') }
  if (sid) {
    return (
      <Page top={<TopBar title="Thanh toán VietQR" onBack={() => nav.popTo(scopeRoute(p.scope).id, scopeRoute(p.scope).p)} />} footer={<Footer><Btn size="lg" full onClick={() => nav.replace('C09', { settlementId: sid })}>Xem trạng thái thanh toán</Btn><Btn variant="secondary" full onClick={() => nav.setStack([{ id: 'C01' }, scopeRoute(p.scope)])}>Về chi tiết công nợ</Btn></Footer>}>
        <div className="flex flex-col items-center text-center pt-4">
          <div className="size-[88px] rounded-full bg-warn-bg text-warn grid place-items-center anim-pop"><Clock size={42} /></div>
          <h2 className="text-[22px] font-semibold text-forest mt-5">Đang chờ {to.short} xác nhận</h2>
          <p className="text-[14px] text-muted mt-2 leading-relaxed px-3">Bạn đã báo chuyển {fmt(p.amount)}. COFIOS chưa gạch nợ cho đến khi {to.short} xác nhận đã nhận tiền.</p>
        </div>
        <Card solid className="p-5 mt-6"><Stepper steps={['Đã chuyển', 'Chờ xác nhận', 'Hoàn tất']} current={1} /></Card>
        <Card className="px-4 mt-4 divide-y divide-line"><KV k="Người nhận" v={to.name} /><KV k="Số tiền" v={fmt(p.amount)} strong /><KV k="Nội dung" v={desc} /></Card>
      </Page>
    )
  }
  return (
    <Page top={<TopBar title="Thanh toán VietQR" />} footer={<Footer><Btn size="lg" full icon={<Check size={19} />} onClick={() => confirm({ title: 'Xác nhận đã chuyển tiền?', msg: `Bạn xác nhận đã chuyển ${fmt(p.amount)} cho ${to.name}? Khoản nợ chỉ được gạch sau khi ${to.short} xác nhận đã nhận tiền.`, confirmLabel: 'Tôi đã chuyển', onConfirm: async () => { try { setSid(await act.createSettlement(p.scope, p.from, p.to, p.amount)); showToast(`Đã gửi thông báo cho ${to.short}`) } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể tạo thanh toán.', 'bad') } } })}>Tôi đã chuyển tiền</Btn></Footer>}>
      <Card solid className="p-5 text-center"><div className="text-[13px] text-muted">Số tiền cần chuyển</div><div className="num text-[38px] font-semibold text-forest leading-tight">{fmt(p.amount)}</div><div className="text-[12.5px] text-muted">Thanh toán công nợ · {scopeName(s, p.scope)}</div></Card>
      <Card solid className="mt-4 p-5 flex flex-col items-center">
        <div className="flex items-center gap-2 mb-3"><Badge tone="brand">VietQR</Badge><Badge tone="warn">Mô phỏng</Badge></div>
        <div className="rounded-[20px] border border-line p-3 bg-white"><FakeQR seed={desc} size={196} /></div>
        <div className="text-[12px] text-muted mt-3 text-center">Mã QR minh họa trong prototype, không kết nối ngân hàng thực.</div>
        <div className="grid grid-cols-2 gap-3 w-full mt-4">
          <Btn variant="secondary" size="sm" icon={<Download size={16} />} onClick={() => showToast('Đã lưu mã QR (mô phỏng)')}>Lưu mã QR</Btn>
          <Btn variant="secondary" size="sm" icon={<Copy size={16} />} onClick={copy}>Sao chép</Btn>
        </div>
      </Card>
      <Card className="px-4 mt-4 divide-y divide-line">
        <div className="flex items-center gap-3 py-3"><Avatar id={p.to} size={40} /><div><div className="text-[12px] text-muted">Người nhận</div><div className="font-semibold text-forest">{to.name}</div></div></div>
        <KV k="Ngân hàng" v={to.bank.bank} /><KV k="Số tài khoản" v={<button className="inline-flex items-center gap-1.5 font-semibold text-forest" onClick={() => { navigator.clipboard?.writeText(to.bank.acc.replace(/\s/g, '')).catch(() => {}); showToast('Đã sao chép số tài khoản') }}>{to.bank.acc}<Copy size={14} className="text-olive" /></button>} />
        <KV k="Nội dung chuyển khoản" v={desc} />
      </Card>
    </Page>
  )
}

export function C09({ p }: { p: { settlementId: string } }) {
  const { s, nav, act, confirm, showToast, setSheet } = useApp()
  const t = s.settlements.find((x) => x.id === p.settlementId)
  if (!t) return <Page top={<TopBar title="Xác nhận thanh toán" />}><EmptyState title="Không tìm thấy thanh toán" msg="Giao dịch này không còn tồn tại." /></Page>
  const receiver = t.to === s.meId
  const done = t.status === 'confirmed'
  const from = user(s, t.from)
  const to = user(s, t.to)
  const nets = scopeNets(s, t.scope)
  const owedBefore = done ? -(nets[t.from] ?? 0) - t.amount : -(nets[t.from] ?? 0)
  const back = () => nav.setStack([{ id: 'C01' }, scopeRoute(t.scope)])
  const confirmIt = () => confirm({ title: 'Xác nhận đã nhận tiền?', msg: `Chỉ xác nhận khi bạn thấy ${fmt(t.amount)} đã vào tài khoản. Sau khi xác nhận, khoản nợ của ${from.short} sẽ được gạch và không thể hoàn tác.`, confirmLabel: 'Đã nhận tiền', onConfirm: async () => { try { await act.confirmSettlement(t.id); showToast('Đã gạch nợ thành công') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể xác nhận.', 'bad') } } })
  return (
    <Page top={<TopBar title="Xác nhận thanh toán" />} footer={
      !done && receiver ? <Footer><Btn size="lg" full icon={<Check size={19} />} onClick={confirmIt}>Xác nhận đã nhận tiền</Btn><Btn variant="secondary" full onClick={() => setSheet({ title: 'Chưa nhận được tiền?', body: <div className="space-y-3"><p className="text-[14px] text-muted">COFIOS sẽ nhắn {from.short} kiểm tra lại giao dịch. Khoản nợ vẫn được giữ nguyên.</p><Btn full onClick={() => { setSheet(null); showToast(`Đã báo ${from.short} kiểm tra lại giao dịch`) }}>Gửi phản hồi</Btn></div> })}>Chưa nhận được tiền</Btn></Footer>
      : done ? <Footer><Btn size="lg" full onClick={back}>Về chi tiết công nợ</Btn></Footer> : undefined
    }>
      {done ? (
        <div className="flex flex-col items-center text-center pt-2"><SuccessMark /><h2 className="text-[22px] font-semibold text-forest mt-5">Thanh toán hoàn tất</h2><p className="text-[14px] text-muted mt-2 px-3 leading-relaxed">{to.short} đã xác nhận nhận {fmt(t.amount)}. Khoản nợ tương ứng đã được gạch.</p></div>
      ) : (
        <div className="flex flex-col items-center text-center pt-2"><div className="size-[76px] rounded-full bg-warn-bg text-warn grid place-items-center"><Clock size={36} /></div><h2 className="text-[21px] font-semibold text-forest mt-4">{receiver ? `${from.short} báo đã chuyển tiền` : `Đang chờ ${to.short} xác nhận`}</h2><Badge tone="warn" className="mt-2">Chờ xác nhận</Badge></div>
      )}
      <Card solid className="p-5 mt-5"><Stepper steps={['Đã chuyển', 'Chờ xác nhận', 'Hoàn tất']} current={done ? 3 : 1} /></Card>
      <Card solid className="p-4 mt-4 flex items-center gap-3"><Avatar id={t.from} size={46} /><div className="flex-1 min-w-0"><div className="text-[12px] text-muted">Người chuyển</div><div className="font-semibold text-forest truncate">{t.from === s.meId ? 'Bạn' : from.name}</div></div><div className="num text-[22px] font-semibold text-forest">{fmt(t.amount)}</div></Card>
      <Card className="px-4 mt-4 divide-y divide-line">
        <KV k="Khoản nợ liên quan" v={scopeName(s, t.scope)} />
        <KV k="Dư nợ trước thanh toán" v={fmt(Math.max(owedBefore, 0))} />
        <KV k={done ? 'Dư nợ hiện tại' : 'Dư nợ sau khi xác nhận'} v={fmt(Math.max(owedBefore - t.amount, 0))} strong />
        <KV k="Mã giao dịch" v={t.id} /><KV k="Mã tham chiếu" v={t.ref} /><KV k="Nội dung" v={t.desc} /><KV k="Thời gian báo chuyển" v={fmtDateTime(t.at)} />
        {done && t.confirmedAt && <KV k="Xác nhận nhận tiền" v={fmtDateTime(t.confirmedAt)} />}
      </Card>
      {!done && !receiver && s.meId === 'u0' && <div className="mt-4"><SimBox label={`Mô phỏng phía ${to.short}: trong ứng dụng thật, chỉ ${to.short} mới có nút xác nhận này.`}><Btn size="sm" variant="dark" onClick={async () => { await act.confirmSettlement(t.id); showToast(`${to.short} đã xác nhận nhận tiền`) }}>{to.short} xác nhận đã nhận</Btn></SimBox></div>}
      {!done && <p className="text-[12.5px] text-muted mt-4 px-1 leading-relaxed">Khoản nợ chưa được trừ cho đến khi người nhận xác nhận. Số dư hiện tại vẫn giữ nguyên.</p>}
    </Page>
  )
}

export function C10({ p }: { p?: { scope?: string } }) {
  const { s, nav, act, showToast } = useApp()
  const [tab, setTab] = useState<'in' | 'out' | 'hist'>('in')
  const ar = s.autoRemind
  const debts = openDebts(s).filter((d) => !p?.scope || d.scope === p.scope)
  const incoming = debts.filter((d) => d.to === s.meId)
  const outgoing = debts.filter((d) => d.from === s.meId)
  const pend = s.settlements.filter((t) => t.status === 'pending' && (!p?.scope || t.scope === p.scope))
  const hist = s.reminders.filter((r) => (r.from === s.meId || r.to === s.meId) && (!p?.scope || r.scope === p.scope)).sort((a, b) => b.at.localeCompare(a.at))
  const lastTo = (d: { scope: string; from: string; to: string }) => hist.find((r) => r.scope === d.scope && r.to === d.from && r.from === d.to)
  const freq = [{ value: 3, label: '3 ngày/lần' }, { value: 7, label: 'Hằng tuần' }, { value: 14, label: '2 tuần/lần' }]
  const skip = (n: number) => { const c = act.advanceDays(n); showToast(c ? `Đã tua ${n} ngày: COFIOS vừa gửi ${c} lời nhắc` : `Đã tua ${n} ngày, chưa có khoản nào đến hẹn`) }
  const Bubble = ({ r }: { r: (typeof hist)[number] }) => (
    <div className="flex gap-2.5">
      <span className="size-9 rounded-full bg-white border border-black/[0.06] grid place-items-center shrink-0"><Logo size={24} /></span>
      <div className="min-w-0">
        <div className="text-[12px] text-muted mb-1">COFIOS · {ago(r.at)}</div>
        <div className="rounded-[18px] rounded-tl-[6px] bg-white px-3.5 py-2.5 text-[13.5px] text-ink leading-snug shadow-[0_1px_2px_rgba(39,51,33,.06)] border border-black/[0.04]">{r.message}</div>
      </div>
    </div>
  )
  return (
    <Page top={<TopBar title="Nhắc nợ tự động" />}>
      <Card className="p-4">
        <div className="flex items-start gap-3">
          <span className="size-10 rounded-full bg-olive/12 text-olive grid place-items-center shrink-0"><BellRing size={20} /></span>
          <div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[15px]">COFIOS nhắc giúp bạn</div><p className="text-[12.5px] text-muted mt-0.5 leading-snug">Ứng dụng tự gửi lời nhắn vui vẻ, đúng nhịp. Bạn không cần mở lời, và lời nhắc dừng ngay khi khoản nợ được xác nhận.</p></div>
          <Toggle on={ar.enabled} label="Bật nhắc nợ tự động" onChange={(v) => { act.setAutoRemind({ enabled: v }); showToast(v ? 'Đã bật nhắc nợ tự động' : 'Đã tắt nhắc nợ tự động') }} />
        </div>
        {ar.enabled && <div className="mt-3.5 pt-3.5 border-t border-black/[0.06]"><div className="text-[12.5px] text-muted mb-2">Tần suất nhắc người nợ bạn (9:00 sáng)</div><Segmented value={String(ar.everyDays) as '3' | '7' | '14'} onChange={(v) => act.setAutoRemind({ everyDays: Number(v) })} options={freq.map((f) => ({ value: String(f.value) as '3' | '7' | '14', label: f.label }))} /></div>}
      </Card>
      <div className="mt-5"><Segmented value={tab} onChange={setTab} options={[{ value: 'in', label: 'Bạn đang thu' }, { value: 'out', label: 'Bạn cần trả' }, { value: 'hist', label: 'Lịch sử' }]} /></div>
      <div className="mt-4 space-y-3">
        {tab === 'in' && <>
          {pend.filter((t) => t.to === s.meId).map((t) => <Card key={t.id} onClick={() => nav.go('C09', { settlementId: t.id })} className="p-3.5 flex items-center gap-3"><Avatar id={t.from} size={42} /><div className="flex-1"><div className="font-semibold text-forest text-[14.5px]">{user(s, t.from).short} báo đã chuyển</div><div className="text-[12px] text-warn">Chờ bạn xác nhận · lời nhắc đã dừng</div></div><div className="text-right"><div className="num font-semibold text-forest">{fmt(t.amount)}</div><div className="text-[12px] font-medium text-olive">Xác nhận</div></div></Card>)}
          {incoming.map((d) => { const off = !ar.enabled || ar.paused.includes(d.key); return (
            <Card key={d.key} className="p-3.5">
              <div className="flex items-center gap-3"><Avatar id={d.from} size={42} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{user(s, d.from).name}</div><div className="text-[12px] text-muted truncate">{scopeName(s, d.scope)}</div></div><div className="num font-semibold text-ok">{fmt(d.amount)}</div></div>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-[14px] bg-black/[0.035] px-3 py-2.5">
                <div className="text-[12.5px] text-muted leading-snug min-w-0">{off ? 'Đang tạm dừng nhắc khoản này' : <>Lần nhắc tới: <b className="text-forest font-semibold">{dayLabel(nextAt(s, d))}</b>, {fmtShortDate(nextAt(s, d).toISOString())}</>}</div>
                <Toggle on={!ar.paused.includes(d.key)} label={`Nhắc ${user(s, d.from).short}`} onChange={() => { act.togglePause(d.key); showToast(ar.paused.includes(d.key) ? `COFIOS sẽ nhắc ${user(s, d.from).short} theo lịch` : `Đã tạm dừng nhắc ${user(s, d.from).short}`) }} />
              </div>
            </Card>) })}
          {!incoming.length && !pend.some((t) => t.to === s.meId) && <EmptyState title="Không ai đang nợ bạn" msg="Khi có khoản nợ chưa thanh toán, COFIOS sẽ tự lo việc nhắc nhở." />}
        </>}
        {tab === 'out' && <>
          {pend.filter((t) => t.from === s.meId).map((t) => <Card key={t.id} onClick={() => nav.go('C09', { settlementId: t.id })} className="p-3.5 flex items-center gap-3"><Avatar id={t.to} size={42} /><div className="flex-1"><div className="font-semibold text-forest text-[14.5px]">Bạn đã chuyển cho {user(s, t.to).short}</div><div className="text-[12px] text-warn">Chờ người nhận xác nhận</div></div><div className="num font-semibold text-forest">{fmt(t.amount)}</div></Card>)}
          {outgoing.map((d) => { const l = lastTo(d); return (
            <Card key={d.key} className="p-3.5">
              <div className="flex items-center gap-3"><Avatar id={d.to} size={42} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{user(s, d.to).name}</div><div className="text-[12px] text-muted truncate">{scopeName(s, d.scope)}</div></div><div className="num font-semibold text-bad">{fmt(d.amount)}</div></div>
              {l && <div className="mt-3"><Bubble r={l} /></div>}
              <div className="mt-3 flex items-center justify-between gap-3"><span className="text-[12px] text-muted">COFIOS nhắc lại sau {dayLabel(nextAt(s, d))}</span><Btn size="sm" onClick={() => nav.go('C08', { scope: d.scope, from: d.from, to: d.to, amount: d.amount })}>Thanh toán</Btn></div>
            </Card>) })}
          {!outgoing.length && !pend.some((t) => t.from === s.meId) && <EmptyState title="Bạn không còn nợ ai" msg="Mọi công nợ của bạn đã được thanh toán." />}
        </>}
        {tab === 'hist' && (hist.length ? hist.map((r) => (
          <div key={r.id} className="space-y-1.5">
            <div className="text-[12.5px] text-muted px-1">{r.to === s.meId ? 'Gửi cho bạn' : `Gửi cho ${user(s, r.to).name}`} · {fmt(r.amount)} · {scopeName(s, r.scope)}</div>
            <Bubble r={r} />
          </div>
        )) : <EmptyState title="Chưa có lời nhắc nào" msg="Các lời nhắc COFIOS gửi sẽ được lưu tại đây." />)}
      </div>
      {s.meId === 'u0' && <div className="mt-6"><SimBox label="Lời nhắc thật sẽ tự đến theo lịch. Ở bản trình diễn, bạn có thể tua thời gian để xem COFIOS gửi nhắc."><div className="grid grid-cols-2 gap-2.5"><Btn size="sm" variant="secondary" onClick={() => skip(1)}>Tua 1 ngày</Btn><Btn size="sm" variant="secondary" onClick={() => skip(3)}>Tua 3 ngày</Btn></div></SimBox></div>}
    </Page>
  )
}

export function C11() {
  const { s, nav, act, showToast } = useApp()
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [tone, setTone] = useState(0)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<string[]>([])
  const [tried, setTried] = useState(false)
  const list = s.friends.filter((f) => user(s, f).name.toLowerCase().includes(q.toLowerCase()))
  const create = async () => {
    setTried(true)
    if (!name.trim() || !sel.length) return
    try {
      const id = await act.createGroup(name.trim(), desc.trim(), sel, tone)
      nav.setStack([{ id: 'C01' }, { id: 'C03', p: { id } }])
      showToast(`Đã tạo nhóm "${name.trim()}"`)
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Không thể tạo nhóm.', 'bad')
    }
  }
  return (
    <Page top={<TopBar title="Tạo nhóm" />} footer={<Footer><Btn size="lg" full onClick={create}>Tạo nhóm{sel.length ? ` (${sel.length + 1} thành viên)` : ''}</Btn></Footer>}>
      <div className="flex flex-col items-center"><Avatar kind="group" name={name || 'N'} tone={tone} size={84} /><div className="flex gap-2 mt-3">{[0, 1, 2, 3, 4].map((t) => <button key={t} aria-label={`Màu nhóm ${t + 1}`} onClick={() => setTone(t)} className={cx('rounded-full p-0.5 border-2', tone === t ? 'border-olive' : 'border-transparent')}><Avatar kind="group" tone={t} size={30} /></button>)}</div></div>
      <div className="mt-5 space-y-4">
        <Field label="Tên nhóm" required error={tried && !name.trim() && 'Vui lòng nhập tên nhóm'}><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Nhóm Du Lịch Đà Lạt" error={tried && !name.trim()} /></Field>
        <Field label="Mô tả nhóm"><TextArea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Nhóm dùng để làm gì?" /></Field>
        <div>
          <div className="flex items-center justify-between mb-2"><span className="text-[13px] font-semibold text-forest">Mời bạn bè ({sel.length})</span>{tried && !sel.length && <span className="text-[12px] text-bad">Chọn ít nhất 1 người</span>}</div>
          <SearchField value={q} onChange={setQ} placeholder="Tìm bạn bè" />
          <Card className="px-4 mt-3 divide-y divide-line">
            {list.map((f) => <button key={f} onClick={() => setSel(sel.includes(f) ? sel.filter((x) => x !== f) : [...sel, f])} className="w-full flex items-center gap-3 py-3 text-left"><Avatar id={f} size={40} /><span className="flex-1 font-semibold text-forest text-[14.5px]">{user(s, f).name}</span><Checkbox on={sel.includes(f)} /></button>)}
            {!list.length && <div className="py-6 text-center text-[13px] text-muted">Không tìm thấy bạn bè phù hợp</div>}
          </Card>
          <button onClick={() => { navigator.clipboard?.writeText('https://cofios.app/join/nhom-moi').catch(() => {}); showToast('Đã sao chép liên kết mời (mô phỏng)') }} className="mt-3 flex items-center gap-2 text-[13.5px] font-semibold text-olive"><Link2 size={16} />Sao chép liên kết mời</button>
        </div>
      </div>
    </Page>
  )
}

export function C12({ p }: { p: { id: string } }) {
  const { s, nav, act, confirm, setSheet, showToast } = useApp()
  const g = s.groups.find((x) => x.id === p.id)
  if (!g) return <Page top={<TopBar title="Thông tin nhóm" />}><EmptyState title="Nhóm không tồn tại" msg="Nhóm này đã bị xóa." /></Page>
  const owner = g.ownerId === s.meId
  const nets = scopeNets(s, g.id)
  const acts = s.expenses.filter((e) => e.scope === g.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 4)
  const inviteable = s.friends.filter((f) => !g.memberIds.includes(f) && !g.invited.includes(f))
  const Invite = () => {
    const [sel, setSel] = useState<string[]>([])
    return <div className="space-y-3">{inviteable.length === 0 ? <p className="text-[14px] text-muted">Tất cả bạn bè đã ở trong nhóm hoặc đã được mời.</p> : inviteable.map((f) => <button key={f} onClick={() => setSel(sel.includes(f) ? sel.filter((x) => x !== f) : [...sel, f])} className="w-full flex items-center gap-3 py-1 text-left"><Avatar id={f} size={40} /><span className="flex-1 font-semibold text-forest">{user(s, f).name}</span><Checkbox on={sel.includes(f)} /></button>)}<Btn full size="lg" disabled={!sel.length} onClick={() => { act.updateGroup(g.id, (x) => x.invited.push(...sel)); setSheet(null); showToast(`Đã gửi ${sel.length} lời mời`) }}>Gửi lời mời</Btn></div>
  }
  const leave = () => {
    if ((nets[s.meId] ?? 0) !== 0) return confirm({ title: 'Chưa thể rời nhóm', msg: `Bạn còn công nợ ${fmt(Math.abs(nets[s.meId]))} trong nhóm. Hãy thanh toán hoặc nhận đủ tiền trước khi rời nhóm.`, hideCancel: true, confirmLabel: 'Đã hiểu' })
    confirm({ title: 'Rời nhóm?', msg: `Bạn sẽ không còn thấy nhóm "${g.name}". Lịch sử vẫn được giữ cho các thành viên khác.`, tone: 'danger', confirmLabel: 'Rời nhóm', onConfirm: () => { act.removeGroup(g.id); nav.reset('C01'); showToast('Bạn đã rời nhóm') } })
  }
  return (
    <Page top={<TopBar title="Thông tin nhóm" />}>
      <Card solid className="p-5 flex items-center gap-4"><Avatar kind="group" tone={g.tone} size={64} /><div className="min-w-0"><div className="text-[19px] font-semibold text-forest">{g.name}</div><div className="text-[13px] text-muted">{g.desc}</div><div className="text-[12.5px] text-olive font-semibold mt-1">{g.memberIds.length} thành viên · Chủ nhóm: {g.ownerId === s.meId ? 'Bạn' : user(s, g.ownerId).short}</div></div></Card>
      <SectionTitle>Thành viên</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        {g.memberIds.map((m) => <div key={m} className="flex items-center gap-3 py-3"><Avatar id={m} size={40} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{m === s.meId ? 'Bạn' : user(s, m).name}</div>{m === g.ownerId && <Badge tone="brand">Chủ nhóm</Badge>}</div>{owner && m !== s.meId ? <button onClick={() => (nets[m] ?? 0) !== 0 ? confirm({ title: 'Chưa thể xóa thành viên', msg: `${user(s, m).short} còn công nợ ${fmt(Math.abs(nets[m]))}. Chỉ có thể xóa khi công nợ bằng 0.`, hideCancel: true, confirmLabel: 'Đã hiểu' }) : confirm({ title: `Xóa ${user(s, m).short} khỏi nhóm?`, msg: 'Thành viên này không còn công nợ nên có thể xóa an toàn.', tone: 'danger', confirmLabel: 'Xóa', onConfirm: () => { act.updateGroup(g.id, (x) => (x.memberIds = x.memberIds.filter((i) => i !== m))); showToast('Đã xóa thành viên') } })} aria-label={`Xóa ${user(s, m).short}`} className="size-10 grid place-items-center rounded-full text-muted hover:bg-soft"><UserMinus size={19} /></button> : <NetText net={nets[m] ?? 0} />}</div>)}
        {g.invited.map((m) => <div key={m} className="flex items-center gap-3 py-3"><Avatar id={m} size={40} /><div className="flex-1 font-semibold text-forest text-[14.5px]">{user(s, m).name}</div><Badge tone="warn">Đã mời · chờ chấp nhận</Badge></div>)}
      </Card>
      {owner ? <Btn full variant="secondary" className="mt-3" icon={<UserPlus size={18} />} onClick={() => setSheet({ title: 'Mời thành viên', body: <Invite /> })}>Mời thành viên</Btn> : <p className="text-[12.5px] text-muted mt-2 px-1">Chỉ chủ nhóm mới có thể mời hoặc xóa thành viên.</p>}
      <SectionTitle>Hoạt động gần đây</SectionTitle>
      <Card className="px-4 divide-y divide-line">{acts.map((e) => <button key={e.id} onClick={() => nav.go('C06', { id: e.id })} className="w-full flex items-center gap-3 py-3 text-left"><CatTile cat={e.category} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14px] truncate">{e.title}</div><div className="text-[12px] text-muted">{e.payerId === s.meId ? 'Bạn' : user(s, e.payerId).short} trả · {ago(e.at)}</div></div><b className="num text-forest text-[14px]">{fmt(e.amount)}</b></button>)}{!acts.length && <div className="py-5 text-center text-[13px] text-muted">Chưa có hoạt động</div>}</Card>
      <SectionTitle>Cài đặt nhóm</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        <div className="flex items-center justify-between py-3.5"><div><div className="font-semibold text-forest text-[14.5px]">Thông báo nhóm</div><div className="text-[12px] text-muted">Khi có khoản chi hoặc thanh toán mới</div></div><Toggle on={g.settings.notify} label="Thông báo nhóm" onChange={(v) => act.updateGroup(g.id, (x) => (x.settings.notify = v))} /></div>
        <div className="flex items-center justify-between py-3.5"><div><div className="font-semibold text-forest text-[14.5px]">Mặc định chia đều</div><div className="text-[12px] text-muted">Áp dụng cho khoản chi mới</div></div><Toggle on={g.settings.equalDefault} label="Mặc định chia đều" onChange={(v) => act.updateGroup(g.id, (x) => (x.settings.equalDefault = v))} /></div>
      </Card>
      <Btn full variant="secondary" className="mt-5 !text-bad !border-bad/30" icon={<LogOut size={18} />} onClick={leave}>Rời nhóm</Btn>
    </Page>
  )
}
export { Plus, Users, Hero, HeroBar, Trash2, myNet }
