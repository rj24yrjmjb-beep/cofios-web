import { useMemo, useState } from 'react'
import { FileSpreadsheet, CheckCircle2, ChevronRight, Lock, Paperclip, ShieldCheck, Clock, RotateCcw, ArrowRight } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Chips, EmptyState, Field, Hero, HeroBar, KV, Page, ReceiptThumb, ReceiptView, RoleBadge, SelectBox, SectionTitle, Skeleton, TextArea, TopBar, Toggle, cx, useLoading } from '../components/ui'
import { fundBalance, fundExpense, fundIncome, holder, myRole, roleLabel, roleOf, sumBy, user, withBalances } from '../lib/calc'
import { fmt, fmtDate, fmtDateTime, fmtTime, now, ago } from '../lib/format'
import { RecordedBadge, TxIcon, kindLabel } from './fund-shared'

type TF = 'all' | 'in' | 'out'
export function D08({ p }: { p: { fundId: string } }) {
  const { s, nav } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const [tf, setTf] = useState<TF>('all')
  const [period, setPeriod] = useState('all')
  const [member, setMember] = useState('all')
  const loading = useLoading(380, tf + period + member)
  const all = withBalances(f)
  const nowD = now()
  const inPeriod = (iso: string) => {
    const d = new Date(iso)
    if (period === 'all') return true
    if (period === 'm0') return d.getMonth() === nowD.getMonth() && d.getFullYear() === nowD.getFullYear()
    if (period === 'm1') { const pm = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1); return d.getMonth() === pm.getMonth() && d.getFullYear() === pm.getFullYear() }
    return nowD.getTime() - d.getTime() <= 30 * 864e5
  }
  const rows = [...all].reverse().filter((t) => (tf === 'all' || t.dir === tf) && inPeriod(t.at) && (member === 'all' || t.memberId === member))
  const members = Array.from(new Set(f.ledger.map((t) => t.memberId)))
  const groups = rows.reduce<Record<string, typeof rows>>((a, t) => ((a[fmtDate(t.at)] ??= []).push(t), a), {})
  return (
    <Page pad={false} top={
      <Hero className="!pb-5">
        <HeroBar title="Sổ quỹ công khai" sub={f.name} right={<Badge className="!bg-white/15 !text-lime" icon={<Lock size={11} />}>Bất biến</Badge>} />
        <div className="grid grid-cols-3 gap-2.5 mt-4">
          {[['Số dư', fmt(fundBalance(f)), 'text-lime'], ['Tổng thu', '+' + fmt(fundIncome(f)), 'text-lime'], ['Tổng chi', '-' + fmt(fundExpense(f)), 'text-[#ffd0c8]']].map(([k, v, c]) => <div key={k} className="rounded-[16px] bg-[#1f2b16]/60 border border-lime/20 p-2.5"><div className="text-[11px] text-white/70">{k}</div><div className={cx('num text-[13.5px] font-semibold mt-0.5', c)}>{v}</div></div>)}
        </div>
      </Hero>
    }>
      <div className="px-5 pt-4 pb-[calc(2rem+var(--nav,0px))]">
        <button onClick={() => nav.go('X07', { report: 'tx', scope: f.id, period: 'all' })} className="w-full mb-3 h-11 rounded-[16px] glass text-forest text-[13.5px] font-semibold flex items-center justify-center gap-2"><FileSpreadsheet size={17} className="text-olive" />Xuất sổ quỹ ra Excel</button>
        <Chips value={tf} onChange={setTf} options={[{ value: 'all', label: 'Tất cả' }, { value: 'in', label: 'Khoản thu' }, { value: 'out', label: 'Khoản chi' }]} />
        <div className="grid grid-cols-2 gap-3 mt-3">
          <SelectBox value={period} onChange={setPeriod} options={[{ value: 'all', label: 'Mọi thời gian' }, { value: 'm0', label: `Tháng ${nowD.getMonth() + 1}/${nowD.getFullYear()}` }, { value: 'm1', label: 'Tháng trước' }, { value: '30', label: '30 ngày gần đây' }]} />
          <SelectBox value={member} onChange={setMember} options={[{ value: 'all', label: 'Mọi thành viên' }, ...members.map((m) => ({ value: m, label: m === s.meId ? 'Bạn' : user(s, m).short }))]} />
        </div>
        <div className="flex items-center justify-between text-[12.5px] text-muted mt-3 mb-3 px-1"><span>{rows.length} giao dịch</span><span className="flex items-center gap-1"><ShieldCheck size={13} className="text-olive" />Chỉ giao dịch đã ghi sổ</span></div>
        {loading ? <Skeleton rows={4} /> : rows.length === 0 ? <EmptyState title="Không có giao dịch phù hợp" msg="Thử đổi bộ lọc thời gian hoặc thành viên." action="Xóa bộ lọc" onAction={() => { setTf('all'); setPeriod('all'); setMember('all') }} /> : (
          <div className="space-y-4">
            {Object.entries(groups).map(([day, list]) => (
              <div key={day}>
                <div className="text-[13px] font-medium text-muted mb-2 px-1">{day}</div>
                <Card solid className="divide-y divide-line px-4">
                  {list.map((t) => (
                    <button key={t.id} onClick={() => nav.go('D09', { fundId: f.id, txId: t.id })} className="w-full text-left py-3.5 flex items-start gap-3">
                      <TxIcon t={t} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-semibold text-forest leading-snug line-clamp-2">{t.desc}</div>
                        <div className="text-[12px] text-muted mt-0.5">{t.category} · {t.memberId === s.meId ? 'Bạn' : user(s, t.memberId).short} · {fmtTime(t.at)}</div>
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap"><RecordedBadge />{t.receipt && <span className="inline-flex items-center gap-1 text-[11.5px] text-olive font-semibold"><Paperclip size={12} />Chứng từ</span>}{t.approverId && <span className="text-[11.5px] text-muted">{t.kind === 'contribution' || t.kind === 'opening' ? 'Xác nhận' : 'Duyệt'}: {user(s, t.approverId).short}</span>}</div>
                      </div>
                      <div className="text-right shrink-0"><div className={cx('num font-semibold text-[14.5px]', t.dir === 'in' ? 'text-ok' : 'text-bad')}>{t.dir === 'in' ? '+' : '-'}{fmt(t.amount)}</div><div className="text-[11px] text-muted mt-0.5">Số dư sau</div><div className="num text-[12px] font-semibold text-forest">{fmt(t.next)}</div></div>
                    </button>
                  ))}
                </Card>
              </div>
            ))}
          </div>
        )}
        <p className="mt-4 px-1 text-[12.5px] text-muted leading-relaxed">Sổ quỹ không có nút thêm, sửa hoặc xóa. Giao dịch mới chỉ phát sinh từ quy trình nộp quỹ hoặc chi đã được phê duyệt.</p>
      </div>
    </Page>
  )
}

export function D09({ p }: { p: { fundId: string; txId: string } }) {
  const { s, nav, stack, act, setSheet, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const t = withBalances(f).find((x) => x.id === p.txId)
  if (!t) return <Page top={<TopBar title="Chi tiết giao dịch" />}><div className="text-muted">Không tìm thấy giao dịch.</div></Page>
  const role = myRole(f, s.meId)
  const reversedBy = f.ledger.find((x) => x.kind === 'reversal' && x.refTxId === t.id)
  const pendingRev = f.requests.find((r) => r.kind === 'reversal' && r.refTxId === t.id && r.status === 'pending')
  const back = () => (stack.some((r) => r.id === 'D08') ? nav.popTo('D08', { fundId: f.id }) : nav.back())
  const Reverse = () => {
    const [why, setWhy] = useState('')
    const [tr, setTr] = useState(false)
    return <div className="space-y-4"><p className="text-[14px] text-muted leading-relaxed">Giao dịch {t.id} sẽ <b>không bị sửa hay xóa</b>. COFIOS tạo một giao dịch đảo mới, cần Người phê duyệt chấp thuận.</p><Field label="Lý do đính chính" required error={tr && why.trim().length < 5 && 'Vui lòng giải thích lý do (tối thiểu 5 ký tự)'}><TextArea value={why} onChange={(e) => setWhy(e.target.value)} placeholder="VD: Nhập sai số tiền so với hóa đơn" error={tr && why.trim().length < 5} /></Field><Btn full size="lg" onClick={async () => { setTr(true); if (why.trim().length < 5) return; try { await act.proposeReversal(f.id, t.id, why.trim()); setSheet(null); showToast('Đã gửi đề xuất đảo bút toán tới người phê duyệt') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể gửi đề xuất.', 'bad') } }}>Gửi đề xuất</Btn></div>
  }
  return (
    <Page top={<TopBar title="Chi tiết giao dịch" onBack={back} />}>
      <Card solid className="p-5 text-center">
        <div className="flex justify-center"><TxIcon t={t} /></div>
        <div className="text-[12.5px] text-muted mt-3">{kindLabel[t.kind]} · {t.id}</div>
        <div className={cx('num text-[34px] font-semibold mt-0.5', t.dir === 'in' ? 'text-ok' : 'text-bad')}>{t.dir === 'in' ? '+' : '-'}{fmt(t.amount)}</div>
        <div className="text-[14px] text-forest font-medium mt-1 leading-snug">{t.desc}</div>
        <div className="flex justify-center gap-2 mt-3"><Badge tone="ok" icon={<CheckCircle2 size={12} />}>Đã ghi sổ</Badge><Badge tone="dark" icon={<Lock size={11} />}>Bất biến</Badge></div>
      </Card>
      <Card solid className="p-4 mt-4"><div className="flex items-center justify-between"><div><div className="text-[11.5px] text-muted">Số dư trước</div><div className="num font-semibold text-forest">{fmt(t.prev)}</div></div><ArrowRight className="text-olive" /><div className="text-right"><div className="text-[11.5px] text-muted">Số dư sau</div><div className="num font-semibold text-forest text-[17px]">{fmt(t.next)}</div></div></div></Card>
      <Card className="px-4 mt-4 divide-y divide-line">
        <KV k="Mã giao dịch" v={t.id} strong /><KV k="Quỹ" v={f.name} /><KV k="Loại giao dịch" v={`${kindLabel[t.kind]} (${t.dir === 'in' ? 'thu' : 'chi'})`} /><KV k="Danh mục" v={t.category} />
        <KV k="Thành viên liên quan" v={<span className="inline-flex items-center gap-1.5">{t.memberId === s.meId ? 'Bạn' : user(s, t.memberId).name}<RoleBadge role={roleOf(f, t.memberId)} /></span>} />
        <KV k={t.kind === 'contribution' || t.kind === 'opening' ? 'Người xác nhận' : 'Người phê duyệt'} v={t.approverId ? user(s, t.approverId).name : '—'} />
        {t.method && <KV k="Hình thức" v={t.method} />}
        <KV k="Thời gian ghi sổ" v={fmtDateTime(t.at)} />
        {t.refTxId && <KV k="Liên quan giao dịch" v={<button className="font-semibold text-olive underline" onClick={() => nav.go('D09', { fundId: f.id, txId: t.refTxId })}>{t.refTxId}</button>} />}
        {t.requestId && <KV k="Yêu cầu chi" v={<button className="font-semibold text-olive underline" onClick={() => nav.go('D07', { fundId: f.id, requestId: t.requestId })}>{t.requestId}</button>} />}
        {reversedBy && <KV k="Đã được đảo bởi" v={<button className="font-semibold text-olive underline" onClick={() => nav.go('D09', { fundId: f.id, txId: reversedBy.id })}>{reversedBy.id}</button>} />}
      </Card>
      <SectionTitle>Chứng từ đính kèm</SectionTitle>
      {t.receipt ? <ReceiptThumb r={{ ...t.receipt, amount: t.amount }} onOpen={() => setSheet({ title: 'Chứng từ giao dịch', body: <ReceiptView r={{ ...t.receipt!, amount: t.amount }} /> })} /> : <div className="rounded-[18px] bg-white/60 border border-dashed border-line p-4 text-[13px] text-muted">Giao dịch này không có chứng từ đính kèm ({t.kind === 'contribution' ? 'nộp tiền mặt' : 'ghi nhận hệ thống'}).</div>}
      <SectionTitle>Lịch sử kiểm toán</SectionTitle>
      <Card solid className="p-4">
        {t.audit.map((a, i) => (
          <div key={i} className="flex gap-3">
            <div className="flex flex-col items-center"><span className={cx('size-3 rounded-full mt-1.5', a.actor === 'system' ? 'bg-forest' : 'bg-nature')} />{i < t.audit.length - 1 && <span className="w-px flex-1 bg-line my-1" />}</div>
            <div className="pb-4"><div className="text-[13.5px] font-semibold text-forest leading-snug">{a.action}</div><div className="text-[12px] text-muted">{a.actor === 'system' ? 'Hệ thống COFIOS' : user(s, a.actor).name} · {fmtDateTime(a.at)}</div></div>
          </div>
        ))}
      </Card>
      <p className="mt-4 px-1 text-[12.5px] text-muted leading-relaxed">Giao dịch đã ghi sổ không thể sửa hoặc xóa. Nếu có sai sót, Thủ quỹ đề xuất giao dịch đảo kèm lý do và Người phê duyệt chấp thuận; bản ghi gốc luôn được giữ nguyên.</p>
      {role === 'treasurer' && t.kind !== 'reversal' && t.kind !== 'opening' && !reversedBy && (pendingRev ? <div className="mt-3 flex items-center gap-2 text-[13px] text-warn bg-warn-bg rounded-[14px] px-4 py-3"><Clock size={16} />Đã có đề xuất đảo bút toán đang chờ phê duyệt</div> : <Btn full variant="secondary" className="mt-3" icon={<RotateCcw size={17} />} onClick={() => setSheet({ title: 'Đề xuất đính chính', body: <Reverse /> })}>Đề xuất đảo bút toán</Btn>)}
    </Page>
  )
}

export function D10({ p }: { p: { fundId: string } }) {
  const { s, nav } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const role = myRole(f, s.meId)
  const { act } = useApp()
  const notify = s.settings.notif[`fund:${f.id}`] ?? true
  const digest = s.settings.notif[`digest:${f.id}`] ?? false
  const setN = (k: string, v: boolean) => act.saveSettings({ notif: { ...s.settings.notif, [k]: v } })
  const can: Record<string, string[]> = { treasurer: ['Xem số dư, sổ quỹ', 'Nộp quỹ', 'Xác nhận khoản nộp', 'Gửi yêu cầu chi kèm hóa đơn', 'Đề xuất giao dịch đảo'], approver: ['Xem số dư, sổ quỹ', 'Nộp quỹ', 'Phê duyệt / từ chối yêu cầu chi'], member: ['Xem số dư, sổ quỹ, chứng từ', 'Nộp quỹ qua quy trình ghi nhận'] }
  const th = holder(f, 'treasurer')
  const ap = holder(f, 'approver')
  return (
    <Page top={<TopBar title="Thông tin & quy định quỹ" />}>
      <Card solid className="p-5 flex items-center gap-4"><Avatar kind="fund" name={f.name} tone={f.tone} size={64} /><div className="min-w-0"><div className="text-[19px] font-semibold text-forest">{f.name}</div><div className="text-[12.5px] text-muted mt-0.5">{f.category} · Lập ngày {fmtDate(f.createdAt)}</div><Badge tone={f.status === 'active' ? 'ok' : 'neutral'} className="mt-1.5">{f.status === 'active' ? 'Đang hoạt động' : 'Tạm khóa'}</Badge></div></Card>
      <Card className="px-4 mt-4 divide-y divide-line"><div className="py-3"><div className="text-[12.5px] text-muted">Mô tả</div><div className="text-[14px] text-forest leading-snug mt-0.5">{f.desc}</div></div><div className="py-3"><div className="text-[12.5px] text-muted">Mục đích</div><div className="text-[14px] text-forest leading-snug mt-0.5">{f.purpose}</div></div></Card>
      <SectionTitle action="Phân quyền" onAction={() => nav.go('D04', { fundId: f.id })}>Thành viên & vai trò</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        {[['Thủ quỹ', th], ['Người phê duyệt', ap]].map(([k, id]) => <div key={k as string} className="flex items-center gap-3 py-3">{id && <Avatar id={id as string} size={40} />}<div className="flex-1"><div className="text-[12px] text-muted">{k}</div><div className="font-semibold text-forest">{id ? (id === s.meId ? 'Bạn' : user(s, id as string).name) : '—'}</div></div></div>)}
        <KV k="Tổng thành viên" v={`${f.memberCount} người`} />
      </Card>
      <SectionTitle>Quy tắc đóng quỹ</SectionTitle>
      <Card className="px-4 divide-y divide-line"><KV k="Mức đóng gợi ý" v={fmt(f.rules.amount)} strong /><KV k="Chu kỳ" v={f.rules.cycle} /><KV k="Tài khoản quỹ" v={`${f.bank.bank} · ${f.bank.acc}`} /><KV k="Chủ tài khoản" v={f.bank.holder} /><KV k="Ghi nhận khoản nộp" v="Sau khi thủ quỹ đối chiếu" /></Card>
      <SectionTitle>Quy tắc phê duyệt chi</SectionTitle>
      <Card className="p-4 space-y-2.5">{['Mọi khoản chi cần một yêu cầu chi được phê duyệt', 'Bắt buộc đính kèm ảnh hóa đơn / chứng từ', 'Người đề xuất không được tự phê duyệt', 'Yêu cầu từ chối phải có lý do và được lưu lại', 'Yêu cầu chờ duyệt không làm thay đổi số dư chính thức'].map((x) => <div key={x} className="flex gap-2.5 text-[13.5px] text-forest leading-snug"><CheckCircle2 size={17} className="text-olive shrink-0 mt-0.5" />{x}</div>)}</Card>
      <SectionTitle>Nguyên tắc vận hành sổ quỹ</SectionTitle>
      <Card className="p-4 space-y-2.5">{['Sổ quỹ công khai cho mọi thành viên', 'Giao dịch đã ghi sổ không thể sửa hoặc xóa', 'Sai sót xử lý bằng giao dịch đảo có lý do & phê duyệt', 'Số dư chỉ thay đổi qua nộp quỹ hoặc chi được duyệt'].map((x) => <div key={x} className="flex gap-2.5 text-[13.5px] text-forest leading-snug"><Lock size={16} className="text-olive shrink-0 mt-0.5" />{x}</div>)}</Card>
      <SectionTitle>Quyền của bạn</SectionTitle>
      <Card solid className="p-4"><div className="flex items-center gap-2 mb-2"><RoleBadge role={role} /><span className="text-[12.5px] text-muted">trong {f.name}</span></div>{can[role].map((x) => <div key={x} className="flex gap-2.5 text-[13.5px] text-forest py-1"><CheckCircle2 size={16} className="text-ok shrink-0 mt-0.5" />{x}</div>)}<div className="flex gap-2.5 text-[13.5px] text-muted py-1"><Lock size={15} className="shrink-0 mt-0.5" />Không thể sửa / xóa giao dịch đã ghi sổ</div></Card>
      <SectionTitle>Cài đặt quỹ</SectionTitle>
      <Card className="px-4 divide-y divide-line"><div className="flex items-center justify-between py-3.5"><span className="text-[14.5px] font-semibold text-forest">Thông báo biến động quỹ</span><Toggle on={notify} onChange={(v) => setN(`fund:${f.id}`, v)} label="Thông báo biến động quỹ" /></div><div className="flex items-center justify-between py-3.5"><span className="text-[14.5px] font-semibold text-forest">Tóm tắt thu chi hàng tuần</span><Toggle on={digest} onChange={(v) => setN(`digest:${f.id}`, v)} label="Tóm tắt hàng tuần" /></div></Card>
    </Page>
  )
}

export function D11({ p }: { p: { fundId: string } }) {
  const { s, nav, setSheet } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const rec = f.ledger.filter((t) => t.kind === 'contribution' && t.memberId === s.meId)
  const pend = f.contribs.filter((c) => c.memberId === s.meId && c.status === 'pending')
  const total = sumBy(rec, (t) => t.amount)
  const rows = [...pend.map((c) => ({ id: c.id, at: c.at, amount: c.amount, method: c.method, proof: c.proof, status: 'pending' as const, txId: undefined as string | undefined })), ...[...rec].reverse().map((t) => ({ id: t.id, at: t.at, amount: t.amount, method: t.method ?? '', proof: t.receipt, status: 'recorded' as const, txId: t.id }))]
  return (
    <Page top={<TopBar title="Lịch sử đóng góp của tôi" />}>
      <Card solid className="p-5"><div className="text-[12.5px] text-muted">Tổng bạn đã đóng góp vào {f.name}</div><div className="num text-[32px] font-semibold text-forest">{fmt(total)}</div><div className="text-[12.5px] text-muted mt-1">{rec.length} khoản đã ghi sổ{pend.length ? ` · ${fmt(sumBy(pend, (c) => c.amount))} đang chờ xác nhận` : ''}</div></Card>
      <div className="mt-3 text-[12.5px] text-muted bg-white/60 rounded-[14px] px-3.5 py-2.5 leading-snug">Đây là lịch sử khoản nộp của riêng bạn, không đại diện cho quyền sở hữu một phần số dư quỹ.</div>
      <SectionTitle>Giao dịch đóng góp</SectionTitle>
      <div className="space-y-3">
        {rows.map((r) => (
          <Card key={r.id} onClick={r.txId ? () => nav.go('D09', { fundId: f.id, txId: r.txId }) : undefined} className="p-3.5 flex items-center gap-3">
            <span className={cx('size-11 rounded-[15px] grid place-items-center', r.status === 'recorded' ? 'bg-ok-bg text-ok' : 'bg-warn-bg text-warn')}>{r.status === 'recorded' ? <CheckCircle2 size={20} /> : <Clock size={20} />}</span>
            <div className="flex-1 min-w-0"><div className="num font-semibold text-forest text-[15px]">{fmt(r.amount)}</div><div className="text-[12px] text-muted">{fmtDate(r.at)} · {r.method}</div><div className="mt-1 flex items-center gap-2">{r.status === 'recorded' ? <Badge tone="ok">Đã ghi nhận</Badge> : <Badge tone="warn">Chờ xác nhận</Badge>}{r.proof && <button onClick={(e) => { e.stopPropagation(); setSheet({ title: 'Minh chứng nộp quỹ', body: <ReceiptView r={{ ...r.proof!, amount: r.amount }} /> }) }} className="inline-flex items-center gap-1 text-[12px] text-olive font-semibold"><Paperclip size={12} />Minh chứng</button>}</div></div>
            {r.txId && <ChevronRight size={18} className="text-muted" />}
          </Card>
        ))}
        {!rows.length && <EmptyState title="Bạn chưa nộp quỹ" msg="Khoản nộp của bạn sẽ hiện ở đây sau khi gửi." action="Nộp quỹ" onAction={() => nav.go('D05', { fundId: f.id })} />}
      </div>
      <Btn full size="lg" className="mt-5" onClick={() => nav.go('D05', { fundId: f.id })}>Nộp quỹ</Btn>
    </Page>
  )
}
