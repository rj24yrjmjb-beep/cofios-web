import { useState } from 'react'
import { Camera, Check, Clock, Copy, Lock, ShieldAlert, X, XCircle } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, AmountInput, Badge, Btn, Card, Chips, ErrorState, Field, FakeQR, Footer, KV, Page, ReceiptThumb, ReceiptView, RoleBadge, SelectBox, SimBox, Stepper, SuccessMark, TextArea, TextInput, TopBar, SectionTitle, cx } from '../components/ui'
import { fundBalance, holder, myRole, roleLabel, user } from '../lib/calc'
import { fmt, fmtDateTime, now } from '../lib/format'
import { FUND_SPEND_CATS } from '../lib/seed'
import { SAMPLE_RECEIPT } from './spend2'

const Proof = ({ r, set, amount, label }: { r?: { name: string }; set: (x?: { name: string }) => void; amount: number; label: string }) => {
  const { setSheet } = useApp()
  return r ? <ReceiptThumb r={{ ...r, amount }} onOpen={() => setSheet({ title: label, body: <ReceiptView r={{ ...r, amount }} /> })} onRemove={() => set(undefined)} /> : <button onClick={() => set(SAMPLE_RECEIPT(amount))} className="w-full h-[68px] rounded-[18px] border-2 border-dashed border-nature bg-white/50 flex items-center justify-center gap-2.5 text-olive font-semibold text-[14px]"><Camera size={20} />{label}</button>
}

export function D05({ p }: { p: { fundId: string } }) {
  const { s, nav, act, confirm, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const [amount, setAmount] = useState(0)
  const [date, setDate] = useState(now().toISOString().slice(0, 10))
  const [method, setMethod] = useState('VietQR')
  const [note, setNote] = useState(`Nộp quỹ ${f.name}`)
  const [proof, setProof] = useState<{ name: string } | undefined>()
  const [tried, setTried] = useState(false)
  const [cid, setCid] = useState<string | null>(null)
  const c = f.contribs.find((x) => x.id === cid)
  const needProof = method !== 'Tiền mặt'
  const err = { amount: amount <= 0 ? 'Số tiền nộp phải lớn hơn 0đ' : '', proof: needProof && !proof ? 'Vui lòng đính kèm ảnh chuyển khoản để thủ quỹ đối chiếu' : '' }
  const submit = () => {
    setTried(true)
    if (err.amount || err.proof) return
    confirm({ title: 'Gửi khoản nộp quỹ?', msg: `Bạn gửi ${fmt(amount)} vào ${f.name}. Số dư quỹ chỉ tăng sau khi thủ quỹ đối chiếu và ghi nhận.`, confirmLabel: 'Gửi khoản nộp', onConfirm: async () => { try { setCid(await act.submitContribution(f.id, amount, method, note, proof ? { ...proof, amount } : undefined)); showToast('Đã gửi khoản nộp, chờ thủ quỹ xác nhận') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể gửi khoản nộp.', 'bad') } } })
  }
  if (c) {
    const rec = c.status === 'recorded'
    return (
      <Page top={<TopBar title="Nộp quỹ" onBack={() => nav.popTo('D02', { id: f.id })} />} footer={<Footer>{rec ? <><Btn size="lg" full onClick={() => nav.go('D08', { fundId: f.id })}>Xem trong sổ quỹ</Btn><Btn variant="secondary" full onClick={() => nav.popTo('D02', { id: f.id })}>Về quỹ</Btn></> : <Btn size="lg" variant="secondary" full onClick={() => nav.popTo('D02', { id: f.id })}>Về quỹ</Btn>}</Footer>}>
        <div className="flex flex-col items-center text-center pt-2">
          {rec ? <SuccessMark /> : <div className="size-[84px] rounded-full bg-warn-bg text-warn grid place-items-center anim-pop"><Clock size={40} /></div>}
          <h2 className="text-[22px] font-semibold text-forest mt-5">{rec ? 'Khoản nộp đã được ghi nhận' : 'Chờ thủ quỹ xác nhận'}</h2>
          <p className="text-[14px] text-muted mt-2 px-3 leading-relaxed">{rec ? `Giao dịch ${c.txId} đã được ghi vào sổ quỹ, không thể sửa hoặc xóa. Các thành viên đã được thông báo.` : 'Khoản nộp chưa được cộng vào số dư chính thức cho tới khi thủ quỹ đối chiếu sao kê.'}</p>
        </div>
        <Card solid className="p-5 mt-5"><Stepper steps={['Đã gửi', 'Thủ quỹ đối chiếu', 'Ghi sổ']} current={rec ? 3 : 1} /></Card>
        <Card solid className="p-5 mt-4 text-center"><div className="text-[12.5px] text-muted">{rec ? 'Số dư chính thức mới' : 'Số dư chính thức hiện tại (chưa thay đổi)'}</div><div className="num text-[30px] font-semibold text-forest">{fmt(fundBalance(f))}</div>{!rec && <div className="text-[12.5px] text-warn mt-1">+{fmt(c.amount)} đang chờ ghi nhận</div>}</Card>
        <Card className="px-4 mt-4 divide-y divide-line"><KV k="Quỹ" v={f.name} /><KV k="Người nộp" v={user(s, c.memberId).name} /><KV k="Số tiền" v={fmt(c.amount)} strong /><KV k="Hình thức" v={c.method} /><KV k="Mã khoản nộp" v={c.txId ?? c.id} /><KV k="Trạng thái" v={rec ? <Badge tone="ok">Đã ghi nhận</Badge> : <Badge tone="warn">Chờ xác nhận</Badge>} /></Card>
        {!rec && s.meId === 'u0' && <div className="mt-4"><SimBox label="Mô phỏng thủ quỹ đối chiếu sao kê. Trong ứng dụng thật, chỉ Thủ quỹ mới có thao tác này."><Btn size="sm" variant="dark" onClick={async () => { const id = await act.recordContribution(f.id, c.id); showToast(`Đã ghi sổ ${id}`) }}>Thủ quỹ xác nhận ghi nhận</Btn></SimBox></div>}
      </Page>
    )
  }
  return (
    <Page top={<TopBar title="Nộp quỹ" />} footer={<Footer><Btn size="lg" full onClick={submit}>Gửi khoản nộp</Btn></Footer>}>
      <div className="space-y-4">
        <Card solid className="p-4 flex items-center gap-3"><Avatar kind="fund" name={f.name} tone={f.tone} size={46} /><div className="flex-1 min-w-0"><div className="text-[12px] text-muted">Quỹ nhận</div><div className="font-semibold text-forest truncate">{f.name}</div></div><RoleBadge role={myRole(f, s.meId)} /></Card>
        <Field label="Người nộp"><div className="h-12 px-4 rounded-[15px] bg-soft flex items-center gap-2.5 text-[15px] text-forest font-medium"><Avatar id={s.meId} size={26} />{s.me.name}</div></Field>
        <Field label="Số tiền nộp (VND)" required error={tried && err.amount} hint={`Mức đóng gợi ý: ${fmt(f.rules.amount)} · ${f.rules.cycle}`}><AmountInput big value={amount} onChange={setAmount} error={tried && !!err.amount} /></Field>
        <div className="flex gap-2">{[100000, 200000, 500000].map((v) => <button key={v} onClick={() => setAmount(v)} className={cx('flex-1 h-10 rounded-full text-[13px] font-semibold num', amount === v ? 'bg-olive text-white' : 'glass text-forest')}>{fmt(v)}</button>)}</div>
        <Field label="Ngày nộp"><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} max={now().toISOString().slice(0, 10)} /></Field>
        <Field label="Hình thức thanh toán"><Chips scroll={false} value={method} onChange={setMethod} options={['VietQR', 'Chuyển khoản', 'Tiền mặt', 'Ví điện tử'].map((m) => ({ value: m, label: m }))} /></Field>
        {(method === 'VietQR' || method === 'Chuyển khoản') && (
          <Card solid className="p-4 flex gap-4 items-center"><div className="rounded-[14px] border border-line p-1.5 bg-white shrink-0"><FakeQR seed={f.bank.acc + amount} size={92} /></div><div className="min-w-0 text-[13px]"><div className="font-semibold text-forest">Tài khoản quỹ</div><div className="text-muted">{f.bank.bank}</div><button className="flex items-center gap-1.5 font-semibold text-forest num" onClick={() => { navigator.clipboard?.writeText(f.bank.acc.replace(/\s/g, '')).catch(() => {}); showToast('Đã sao chép số tài khoản quỹ') }}>{f.bank.acc}<Copy size={13} className="text-olive" /></button><div className="text-[11.5px] text-muted mt-1">{f.bank.holder} · QR mô phỏng</div></div></Card>
        )}
        <Field label="Ghi chú"><TextInput value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <Field label={needProof ? 'Minh chứng chuyển khoản' : 'Biên nhận (không bắt buộc)'} required={needProof} error={tried && err.proof}><Proof r={proof} set={setProof} amount={amount} label={needProof ? 'Đính kèm ảnh chuyển khoản' : 'Đính kèm ảnh biên nhận'} /></Field>
        <p className="px-1 text-[12.5px] text-muted leading-relaxed">Số dư chính thức không tăng ngay. Khoản nộp được thủ quỹ đối chiếu, sau đó ghi vào sổ cái bất biến.</p>
      </div>
    </Page>
  )
}

export function D06({ p }: { p: { fundId: string } }) {
  const { s, nav, act, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const role = myRole(f, s.meId)
  const bal = fundBalance(f)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState(0)
  const [purpose, setPurpose] = useState('')
  const [cat, setCat] = useState(FUND_SPEND_CATS[0])
  const [spender, setSpender] = useState(s.meId)
  const [desc, setDesc] = useState('')
  const [receipt, setReceipt] = useState<{ name: string } | undefined>()
  const [tried, setTried] = useState(false)
  const [rid, setRid] = useState<string | null>(null)
  const req = f.requests.find((r) => r.id === rid)
  if (role !== 'treasurer') return (
    <Page top={<TopBar title="Đề xuất chi" />}>
      <div className="flex flex-col items-center text-center pt-10"><div className="size-20 rounded-full bg-warn-bg text-warn grid place-items-center"><Lock size={34} /></div><h2 className="text-[20px] font-semibold text-forest mt-5">Bạn chưa có quyền đề xuất chi</h2><p className="text-[14px] text-muted mt-2 leading-relaxed px-3">Chỉ Thủ quỹ mới được gửi yêu cầu chi. Vai trò của bạn: {roleLabel[role]}.</p><Btn className="mt-6" variant="secondary" onClick={() => nav.go('D04', { fundId: f.id })}>Xem phân quyền</Btn></div>
    </Page>
  )
  const err = { title: !title.trim() ? 'Vui lòng nhập tên khoản chi' : '', amount: amount <= 0 ? 'Số tiền phải lớn hơn 0đ' : amount > bal ? `Vượt số dư chính thức (${fmt(bal)})` : '', purpose: !purpose.trim() ? 'Vui lòng nêu mục đích chi' : '', receipt: !receipt ? 'Bắt buộc đính kèm ảnh hóa đơn / chứng từ' : '' }
  const submit = async () => { setTried(true); if (Object.values(err).some(Boolean)) return; try { setRid(await act.submitRequest(f.id, { title: title.trim(), amount, purpose: purpose.trim(), category: cat, spenderId: spender, desc: desc.trim() || '—', receipt: { ...receipt!, amount } })); showToast('Đã gửi yêu cầu, đang chờ phê duyệt') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể gửi yêu cầu.', 'bad') } }
  if (req) {
    const approver = holder(f, 'approver')
    return (
      <Page top={<TopBar title="Yêu cầu chi" onBack={() => nav.popTo('D02', { id: f.id })} />} footer={<Footer><Btn size="lg" full onClick={() => nav.go('D07', { fundId: f.id, requestId: req.id })}>Xem chi tiết yêu cầu</Btn><Btn variant="secondary" full onClick={() => nav.popTo('D02', { id: f.id })}>Về quỹ</Btn></Footer>}>
        <div className="flex flex-col items-center text-center pt-2">
          {req.status === 'pending' ? <div className="size-[84px] rounded-full bg-warn-bg text-warn grid place-items-center anim-pop"><Clock size={40} /></div> : req.status === 'approved' ? <SuccessMark /> : <div className="size-[84px] rounded-full bg-bad-bg text-bad grid place-items-center anim-pop"><XCircle size={42} /></div>}
          <h2 className="text-[22px] font-semibold text-forest mt-5">{req.status === 'pending' ? 'Đang chờ phê duyệt' : req.status === 'approved' ? 'Yêu cầu đã được phê duyệt' : 'Yêu cầu bị từ chối'}</h2>
          <p className="text-[14px] text-muted mt-2 px-3 leading-relaxed">{req.status === 'pending' ? `Yêu cầu đã gửi tới ${approver ? user(s, approver).name : 'người phê duyệt'}. Số dư chính thức chưa bị trừ.` : req.status === 'approved' ? `Đã ghi sổ ${req.txId}. Số dư chính thức đã được cập nhật.` : `Lý do: ${req.reason}`}</p>
        </div>
        <Card solid className="p-5 mt-5 text-center"><div className="text-[12.5px] text-muted">Số dư chính thức hiện tại</div><div className="num text-[30px] font-semibold text-forest">{fmt(bal)}</div><div className="text-[12.5px] mt-1 text-muted">{req.status === 'pending' ? `Không đổi, yêu cầu ${fmt(req.amount)} chưa được trừ` : req.status === 'approved' ? `Đã trừ ${fmt(req.amount)}` : 'Không đổi'}</div></Card>
        <Card className="px-4 mt-4 divide-y divide-line"><KV k="Khoản chi" v={req.title} strong /><KV k="Số tiền" v={fmt(req.amount)} /><KV k="Mã yêu cầu" v={req.id} /><KV k="Trạng thái" v={<Badge tone={req.status === 'pending' ? 'warn' : req.status === 'approved' ? 'ok' : 'bad'}>{req.status === 'pending' ? 'Chờ phê duyệt' : req.status === 'approved' ? 'Đã phê duyệt' : 'Từ chối'}</Badge>} /></Card>
        {req.status === 'pending' && approver && approver !== s.meId && s.meId === 'u0' && <div className="mt-4"><SimBox label={`Mô phỏng người phê duyệt (${user(s, approver).short}). Trong ứng dụng thật chỉ người phê duyệt mới xử lý được.`}><div className="grid grid-cols-2 gap-2.5"><Btn size="sm" variant="dark" onClick={async () => { const r = await act.approveRequest(f.id, req.id, approver); showToast(r.ok ? `Đã phê duyệt · ${r.txId}` : r.error!, r.ok ? 'ok' : 'bad') }}>Phê duyệt</Btn><Btn size="sm" variant="secondary" onClick={async () => { await act.rejectRequest(f.id, req.id, approver, 'Cần bổ sung báo giá và hóa đơn rõ nét hơn.'); showToast('Yêu cầu đã bị từ chối') }}>Từ chối</Btn></div></SimBox></div>}
      </Page>
    )
  }
  return (
    <Page top={<TopBar title="Đề xuất chi từ quỹ" />} footer={<Footer><Btn size="lg" full onClick={submit}>Gửi yêu cầu phê duyệt</Btn></Footer>}>
      <div className="space-y-4">
        <Card solid className="p-4 flex items-center justify-between"><div><div className="text-[12px] text-muted">Số dư chính thức · {f.name}</div><div className="num text-[24px] font-semibold text-forest">{fmt(bal)}</div></div><Badge tone="ok" icon={<Lock size={11} />}>Đã ghi sổ</Badge></Card>
        <Field label="Tên khoản chi" required error={tried && err.title}><TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Mua nước & snack workshop" error={tried && !!err.title} /></Field>
        <Field label="Số tiền (VND)" required error={tried && err.amount}><AmountInput big value={amount} onChange={setAmount} error={tried && !!err.amount} /></Field>
        <Field label="Mục đích" required error={tried && err.purpose}><TextArea value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Khoản chi phục vụ hoạt động nào?" error={tried && !!err.purpose} /></Field>
        <Field label="Danh mục"><SelectBox value={cat} onChange={setCat} options={FUND_SPEND_CATS.map((c) => ({ value: c, label: c }))} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Người đề xuất"><div className="h-12 px-3 rounded-[15px] bg-soft flex items-center gap-2 text-[14px] text-forest font-medium truncate"><Avatar id={s.meId} size={24} />Bạn</div></Field>
          <Field label="Người chi tiền"><SelectBox value={spender} onChange={setSpender} options={f.memberIds.map((m) => ({ value: m, label: m === s.meId ? 'Bạn' : user(s, m).short }))} /></Field>
        </div>
        <Field label="Mô tả chứng từ"><TextArea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Mô tả ngắn nội dung hóa đơn" /></Field>
        <Field label="Ảnh hóa đơn / chứng từ" required error={tried && err.receipt}><Proof r={receipt} set={setReceipt} amount={amount} label="Đính kèm ảnh hóa đơn (bắt buộc)" /></Field>
        <p className="px-1 text-[12.5px] text-muted leading-relaxed">Yêu cầu sẽ ở trạng thái chờ phê duyệt. Số dư chính thức chỉ bị trừ sau khi người phê duyệt chấp thuận.</p>
      </div>
    </Page>
  )
}

export function D07({ p }: { p: { fundId: string; requestId: string } }) {
  const { s, nav, act, confirm, setSheet, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const r = f.requests.find((x) => x.id === p.requestId)
  const [error, setError] = useState('')
  if (!r) return <Page top={<TopBar title="Phê duyệt chi" />}><div className="text-muted">Không tìm thấy yêu cầu.</div></Page>
  const role = myRole(f, s.meId)
  const bal = fundBalance(f)
  const canDecide = r.status === 'pending' && role === 'approver' && r.requesterId !== s.meId
  const isRev = r.kind === 'reversal'
  const approve = () => confirm({ title: 'Phê duyệt yêu cầu?', msg: isRev ? `Hệ thống sẽ tạo giao dịch đảo ${fmt(r.amount)}. Giao dịch gốc ${r.refTxId} vẫn được giữ nguyên.` : `Số dư chính thức sẽ giảm ${fmt(r.amount)} (còn ${fmt(bal - r.amount)}) và giao dịch được ghi vào sổ quỹ bất biến.`, confirmLabel: 'Phê duyệt', onConfirm: async () => { const res = await act.approveRequest(f.id, r.id, s.meId); if (!res.ok) { setError(res.error!); showToast(res.error!, 'bad') } else showToast(`Đã phê duyệt và ghi sổ ${res.txId}`) } })
  const Reject = () => {
    const [why, setWhy] = useState('')
    const [t, setT] = useState(false)
    return <div className="space-y-4"><p className="text-[14px] text-muted">Lý do từ chối sẽ gửi tới người đề xuất và lưu vĩnh viễn trong lịch sử yêu cầu.</p><Field label="Lý do từ chối" required error={t && why.trim().length < 5 && 'Vui lòng nhập lý do (tối thiểu 5 ký tự)'}><TextArea value={why} onChange={(e) => setWhy(e.target.value)} placeholder="VD: Hóa đơn chưa rõ, cần bổ sung báo giá" error={t && why.trim().length < 5} /></Field><Btn full size="lg" variant="danger" onClick={async () => { setT(true); if (why.trim().length < 5) return; try { await act.rejectRequest(f.id, r.id, s.meId, why.trim()); setSheet(null); showToast('Đã từ chối và thông báo tới người đề xuất') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể từ chối.', 'bad') } }}>Xác nhận từ chối</Btn></div>
  }
  return (
    <Page top={<TopBar title={isRev ? 'Duyệt giao dịch đảo' : 'Phê duyệt khoản chi'} />} footer={canDecide ? <Footer><div className="grid grid-cols-2 gap-3"><Btn size="lg" variant="secondary" className="!text-bad !border-bad/30" onClick={() => setSheet({ title: 'Từ chối yêu cầu', body: <Reject /> })} icon={<X size={18} />}>Từ chối</Btn><Btn size="lg" onClick={approve} icon={<Check size={18} />}>Phê duyệt</Btn></div></Footer> : undefined}>
      <Card solid className="p-5">
        <div className="flex items-center justify-between"><span className="text-[12.5px] text-muted">{f.name}</span><Badge tone={r.status === 'pending' ? 'warn' : r.status === 'approved' ? 'ok' : 'bad'}>{r.status === 'pending' ? 'Chờ phê duyệt' : r.status === 'approved' ? 'Đã phê duyệt' : 'Đã từ chối'}</Badge></div>
        <div className="text-[18px] font-semibold text-forest mt-2">{r.title}</div>
        <div className="num text-[34px] font-semibold text-bad mt-1">-{fmt(r.amount)}</div>
        <div className="grid grid-cols-2 gap-3 mt-3"><div className="rounded-[14px] bg-soft p-3"><div className="text-[11.5px] text-muted">Số dư chính thức hiện tại</div><div className="num font-semibold text-forest">{fmt(bal)}</div></div><div className="rounded-[14px] bg-soft p-3"><div className="text-[11.5px] text-muted">{r.status === 'pending' ? 'Dự kiến sau khi duyệt' : 'Số dư hiện tại'}</div><div className="num font-semibold text-forest">{r.status === 'pending' ? fmt(bal - r.amount) : fmt(bal)}</div></div></div>
        {r.status === 'pending' && <div className="mt-3 text-[12px] text-warn bg-warn-bg rounded-[10px] px-3 py-2">Yêu cầu đang chờ không làm thay đổi số dư chính thức.</div>}
      </Card>
      {error && <div className="mt-4"><ErrorState title="Không thể phê duyệt" msg={error} /></div>}
      {r.status === 'approved' && <Card solid className="p-4 mt-4 !border-ok/30 bg-ok-bg"><div className="flex items-center gap-2 font-semibold text-ok"><Check size={18} />Đã phê duyệt · {r.decidedBy ? user(s, r.decidedBy).name : ''}</div><p className="text-[13px] text-forest/80 mt-1 leading-snug">Khoản chi đã ghi sổ và trừ vào số dư chính thức. Toàn bộ thành viên đã được thông báo.</p><Btn size="sm" variant="secondary" className="mt-3" onClick={() => nav.go('D09', { fundId: f.id, txId: r.txId })}>Xem giao dịch {r.txId}</Btn></Card>}
      {r.status === 'rejected' && <Card solid className="p-4 mt-4 !border-bad/30 bg-bad-bg"><div className="flex items-center gap-2 font-semibold text-bad"><XCircle size={18} />Đã từ chối · {r.decidedBy ? user(s, r.decidedBy).name : ''}</div><p className="text-[13px] text-forest/85 mt-1 leading-snug"><b>Lý do:</b> {r.reason}</p><p className="text-[12px] text-muted mt-1.5">Hồ sơ yêu cầu được giữ lại để đối chiếu. Người đề xuất đã nhận thông báo.</p></Card>}
      {r.status === 'pending' && !canDecide && <div className="mt-4 flex gap-3 p-4 rounded-[18px] bg-warn-bg text-warn"><Lock size={19} className="shrink-0 mt-0.5" /><p className="text-[13px] leading-relaxed">{r.requesterId === s.meId ? 'Bạn là người đề xuất nên không thể tự phê duyệt yêu cầu này.' : `Chỉ Người phê duyệt mới có quyền duyệt hoặc từ chối. Vai trò của bạn: ${roleLabel[role]}.`}</p></div>}
      <Card className="px-4 mt-4 divide-y divide-line">
        <div className="flex items-center gap-3 py-3"><Avatar id={r.requesterId} size={40} /><div><div className="text-[12px] text-muted">Người đề xuất</div><div className="font-semibold text-forest">{r.requesterId === s.meId ? 'Bạn' : user(s, r.requesterId).name}</div></div></div>
        <KV k="Người chi tiền" v={r.spenderId === s.meId ? 'Bạn' : user(s, r.spenderId).name} /><KV k="Danh mục" v={r.category} /><KV k="Ngày gửi" v={fmtDateTime(r.at)} /><KV k="Mã yêu cầu" v={r.id} />
        {isRev && <KV k="Giao dịch gốc" v={r.refTxId} />}
        <div className="py-3"><div className="text-[13px] text-muted mb-1">Mục đích</div><div className="text-[14px] text-forest leading-snug">{r.purpose}</div></div>
        {r.desc && r.desc !== '—' && <div className="py-3"><div className="text-[13px] text-muted mb-1">Mô tả chứng từ</div><div className="text-[14px] text-forest leading-snug">{r.desc}</div></div>}
      </Card>
      {r.receipt && <><SectionTitle>Hóa đơn / chứng từ</SectionTitle><ReceiptThumb r={{ ...r.receipt, amount: r.amount }} onOpen={() => setSheet({ title: 'Hóa đơn đính kèm', body: <ReceiptView r={{ ...r.receipt!, amount: r.amount }} /> })} /></>}
    </Page>
  )
}
