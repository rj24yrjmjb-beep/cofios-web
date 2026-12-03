import { useEffect, useMemo, useState } from 'react'
import { Camera, Check, ChevronRight, FileText, ScanLine, Percent, Equal, Coins } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, AmountInput, Badge, Btn, Card, Checkbox, ErrorState, Field, Footer, Hero, HeroBar, KV, Page, ReceiptThumb, ReceiptView, SelectBox, Segmented, TextArea, TextInput, TopBar, cx, SectionTitle } from '../components/ui'
import { distributeEqual, distributePercent, expenseStatus, isFriendScope, scopeMembers, scopeName, sumBy, user } from '../lib/calc'
import { fmt, fmtDate, fmtTime, now } from '../lib/format'
import type { DistMethod, ExpenseDraft } from '../lib/types'
import { SPEND_CATS } from '../lib/seed'
import { PayBadge, methodLabel, scopeRoute, CatTile } from './spend-shared'

export const SAMPLE_RECEIPT = (amount?: number) => ({ name: `hoa-don-${String(now().getDate()).padStart(2, '0')}${String(now().getMonth() + 1).padStart(2, '0')}.jpg`, amount })

export function C04({ p }: { p?: { scope?: string } }) {
  const { s, nav, act, setSheet } = useApp()
  const [scope, setScope] = useState(p?.scope ?? s.draft?.scope ?? s.groups[0]?.id ?? `f:${s.friends[0]}`)
  const members = scopeMembers(s, scope)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState(0)
  const [payer, setPayer] = useState(s.meId)
  const [cat, setCat] = useState('Ăn uống')
  const [date, setDate] = useState(now().toISOString().slice(0, 10))
  const [parts, setParts] = useState<string[]>(members)
  const [note, setNote] = useState('')
  const [receipt, setReceipt] = useState<{ name: string; amount?: number } | undefined>()
  const [tried, setTried] = useState(false)
  const changeScope = (v: string) => { setScope(v); const m = scopeMembers(s, v); setParts(m); setPayer(s.meId) }
  const err = {
    title: !title.trim() ? 'Vui lòng nhập tên khoản chi' : '',
    amount: amount <= 0 ? 'Số tiền phải lớn hơn 0đ' : '',
    parts: parts.filter((x) => x !== payer).length < 1 ? 'Chọn ít nhất 1 người cùng chia (ngoài người trả)' : '',
  }
  const go = () => {
    setTried(true)
    if (err.title || err.amount || err.parts) return
    act.saveDraft({ scope, title: title.trim(), amount, payerId: payer, category: cat, date, memberIds: parts, note, receipt })
    nav.go('C05')
  }
  const scopeOpts = [...s.groups.map((g) => ({ value: g.id, label: `Nhóm · ${g.name}` })), ...s.friends.map((f) => ({ value: `f:${f}`, label: `Bạn bè · ${user(s, f).name}` }))]
  return (
    <Page top={<TopBar title="Thêm khoản chi" />} footer={<Footer><Btn size="lg" full onClick={go}>Tiếp tục chia tiền</Btn></Footer>}>
      <div className="space-y-5">
        <Field label="Chia với"><SelectBox value={scope} onChange={changeScope} options={scopeOpts} /></Field>
        <Field label="Tên khoản chi" required error={tried && err.title}><TextInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Ăn tối cuối tuần" error={tried && !!err.title} /></Field>
        <Field label="Tổng số tiền (VND)" required error={tried && err.amount}><AmountInput big value={amount} onChange={setAmount} error={tried && !!err.amount} /></Field>
        <div>
          <span className="block text-[13px] font-semibold text-forest mb-2">Người trả trước</span>
          <div className="flex gap-2 overflow-x-auto -mx-5 px-5 pb-1">
            {members.map((m) => (
              <button key={m} onClick={() => setPayer(m)} className={cx('flex items-center gap-2 pl-1.5 pr-3.5 h-11 rounded-full shrink-0 border-2 transition', payer === m ? 'bg-lime border-olive' : 'bg-white/80 border-line')}>
                <Avatar id={m} size={30} /><span className="text-[13.5px] font-semibold text-forest">{m === s.meId ? 'Bạn' : user(s, m).short}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Danh mục"><SelectBox value={cat} onChange={setCat} options={SPEND_CATS.map((c) => ({ value: c, label: c }))} /></Field>
          <Field label="Ngày chi"><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} max={now().toISOString().slice(0, 10)} /></Field>
        </div>
        <div>
          <div className="flex items-center justify-between mb-2"><span className="text-[13px] font-semibold text-forest">Thành viên tham gia ({parts.length}/{members.length})</span><button className="text-[13px] font-semibold text-olive" onClick={() => setParts(parts.length === members.length ? [payer] : members)}>{parts.length === members.length ? 'Bỏ chọn' : 'Chọn tất cả'}</button></div>
          <Card className="px-4 divide-y divide-line">
            {members.map((m) => (
              <button key={m} onClick={() => setParts(parts.includes(m) ? parts.filter((x) => x !== m) : [...parts, m])} className="w-full flex items-center gap-3 py-3 text-left">
                <Avatar id={m} size={38} /><span className="flex-1 text-[14.5px] font-semibold text-forest">{m === s.meId ? 'Bạn' : user(s, m).name}{m === payer && <span className="text-[11.5px] text-muted font-medium"> · đã trả</span>}</span><Checkbox on={parts.includes(m)} />
              </button>
            ))}
          </Card>
          {tried && err.parts && <div className="text-[12px] text-bad mt-1.5">{err.parts}</div>}
        </div>
        <Field label="Ghi chú"><TextArea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Thêm chi tiết (không bắt buộc)" /></Field>
        <div>
          <span className="block text-[13px] font-semibold text-forest mb-2">Ảnh hóa đơn (không bắt buộc)</span>
          {receipt ? <ReceiptThumb r={{ ...receipt, amount }} onOpen={() => setSheet({ title: 'Ảnh hóa đơn', body: <ReceiptView r={{ ...receipt, amount }} /> })} onRemove={() => setReceipt(undefined)} /> : (
            <button onClick={() => setReceipt(SAMPLE_RECEIPT(amount))} className="w-full h-[68px] rounded-[18px] border-2 border-dashed border-nature bg-white/50 flex items-center justify-center gap-2.5 text-olive font-semibold text-[14px]"><Camera size={20} />Chụp / chọn ảnh hóa đơn</button>
          )}
        </div>
      </div>
    </Page>
  )
}

export function C05() {
  const { s, nav, act, showToast } = useApp()
  const d = s.draft as ExpenseDraft | null
  const ids = d?.memberIds ?? []
  const [method, setMethod] = useState<DistMethod>(s.settings.equalDefault ? 'equal' : 'amount')
  const amount = d?.amount ?? 0
  const eq = useMemo(() => distributeEqual(amount, ids), [amount, ids.join()])
  const [custom, setCustom] = useState<Record<string, number>>(eq)
  const [pct, setPct] = useState<Record<string, number>>(() => {
    const base = Math.floor(100 / Math.max(ids.length, 1))
    let rem = 100 - base * ids.length
    return Object.fromEntries(ids.map((i) => [i, base + (rem-- > 0 ? 1 : 0)]))
  })
  useEffect(() => { if (method === 'amount' && sumBy(Object.values(custom), (x) => x) === 0) setCustom(eq) }, [method])
  if (!d) return <Page top={<TopBar title="Chia tiền" />}><div className="p-4 text-muted">Chưa có khoản chi để chia. Hãy quay lại bước trước.</div></Page>
  const alloc = method === 'equal' ? eq : method === 'amount' ? custom : distributePercent(amount, pct)
  const total = sumBy(ids, (i) => alloc[i] ?? 0)
  const pctSum = sumBy(ids, (i) => pct[i] ?? 0)
  const diff = amount - total
  const ok = method === 'percent' ? Math.abs(pctSum - 100) < 0.001 && diff === 0 : diff === 0
  const msg = method === 'percent' && Math.abs(pctSum - 100) >= 0.001 ? (pctSum < 100 ? `Tỷ lệ còn thiếu ${(100 - pctSum).toFixed(1).replace('.0', '')}%` : `Tỷ lệ vượt ${(pctSum - 100).toFixed(1).replace('.0', '')}%`) : diff > 0 ? `Còn thiếu ${fmt(diff)}` : `Đang vượt ${fmt(-diff)}`
  const confirmIt = async () => {
    const shares = Object.fromEntries(ids.filter((i) => (alloc[i] ?? 0) > 0).map((i) => [i, alloc[i]]))
    try {
      const id = await act.addExpense(shares, method)
      nav.setStack([{ id: 'C01' }, scopeRoute(d.scope), { id: 'C06', p: { id } }])
      showToast('Đã ghi nhận khoản chi và cập nhật công nợ')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Không thể ghi nhận khoản chi.', 'bad')
    }
  }
  return (
    <Page top={<TopBar title="Chia tiền" />} footer={<Footer><div className={cx('flex items-center justify-between gap-3 text-[13px] font-medium px-1', ok ? 'text-ok' : 'text-bad')}><span className="flex items-center gap-1.5 min-w-0">{ok && <Check size={16} className="shrink-0" />}<span className="truncate">{ok ? 'Đã khớp tổng khoản chi' : msg}</span></span><span className="num shrink-0 text-forest">{fmt(total)} / {fmt(amount)}</span></div><Btn size="lg" full disabled={!ok} onClick={confirmIt}>Xác nhận khoản chi</Btn></Footer>}>
      <Card solid className="p-4 flex items-center gap-3.5 mb-5"><CatTile cat={d.category} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest truncate">{d.title}</div><div className="text-[12.5px] text-muted">{d.payerId === s.meId ? 'Bạn' : user(s, d.payerId).short} trả trước · {scopeName(s, d.scope)}</div></div><div className="num text-[18px] font-semibold text-forest">{fmt(amount)}</div></Card>
      <Segmented value={method} onChange={setMethod} options={[{ value: 'equal', label: 'Chia đều' }, { value: 'amount', label: 'Số tiền' }, { value: 'percent', label: 'Tỷ lệ %' }]} />
      <p className="text-[12.5px] text-muted mt-2.5 mb-3 leading-snug">{method === 'equal' ? 'Chia đều cho mọi người; số dư lẻ (nếu có) được làm tròn để tổng luôn khớp.' : method === 'amount' ? 'Nhập số tiền mỗi người phải chịu. Tổng phải bằng đúng tổng khoản chi.' : 'Nhập tỷ lệ phần trăm mỗi người. Tổng phải bằng 100%.'}</p>
      <div className="space-y-3">
        {ids.map((i) => (
          <Card key={i} className="p-3.5">
            <div className="flex items-center gap-3">
              <Avatar id={i} size={42} />
              <div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{i === s.meId ? 'Bạn' : user(s, i).name}</div><div className="text-[12px] text-muted">{amount ? ((alloc[i] ?? 0) / amount * 100).toFixed(1).replace('.0', '') : 0}% khoản chi</div></div>
              {method === 'equal' && <div className="num font-semibold text-forest text-[16px]">{fmt(alloc[i] ?? 0)}</div>}
              {method === 'amount' && <div className="w-[138px]"><AmountInput value={custom[i] ?? 0} onChange={(v) => setCustom({ ...custom, [i]: v })} /></div>}
              {method === 'percent' && (
                <div className="flex items-center gap-2"><div className="relative w-[84px]"><input inputMode="decimal" value={pct[i] ?? 0} onChange={(e) => { const v = Number(e.target.value.replace(',', '.').replace(/[^\d.]/g, '')); setPct({ ...pct, [i]: Number.isFinite(v) ? Math.min(100, v) : 0 }) }} className="w-full h-12 pl-3 pr-7 rounded-[15px] bg-white/85 border border-line text-[16px] num font-semibold focus:border-olive" aria-label={`Tỷ lệ của ${user(s, i).short}`} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted font-semibold">%</span></div><div className="num font-semibold text-forest text-[14px] w-[84px] text-right">{fmt(alloc[i] ?? 0)}</div></div>
              )}
            </div>
          </Card>
        ))}
      </div>
      {!ok && <div className="mt-4"><ErrorState title="Chưa thể xác nhận" msg={`${msg}. Hãy điều chỉnh để tổng phân bổ khớp với khoản chi ${fmt(amount)}.`} /></div>}
    </Page>
  )
}

export function C06({ p }: { p: { id: string } }) {
  const { s, nav, setSheet } = useApp()
  const e = s.expenses.find((x) => x.id === p.id)
  if (!e) return <Page top={<TopBar title="Chi tiết khoản chi" />}><div className="text-muted">Không tìm thấy khoản chi.</div></Page>
  const st = expenseStatus(s, e.scope)[e.id]
  const ids = Object.keys(e.shares)
  return (
    <Page top={<TopBar title="Chi tiết khoản chi" />} footer={<Footer><Btn size="lg" full onClick={() => nav.go('C07', { scope: e.scope })} icon={<ScanLine size={19} />}>Xem công nợ</Btn></Footer>}>
      <Card solid className="p-5 text-center">
        <div className="flex justify-center"><CatTile cat={e.category} /></div>
        <div className="text-[17px] font-semibold text-forest mt-3">{e.title}</div>
        <div className="num text-[34px] font-semibold text-forest mt-1">{fmt(e.amount)}</div>
        <div className="flex justify-center gap-2 mt-2 flex-wrap"><PayBadge st={st?.status ?? 'none'} /><Badge tone="neutral">{methodLabel[e.method]}</Badge></div>
      </Card>
      <Card className="px-4 mt-4 divide-y divide-line">
        <KV k="Mã giao dịch" v={e.id} strong />
        <KV k="Nhóm / bạn bè" v={scopeName(s, e.scope)} />
        <KV k="Người trả trước" v={e.payerId === s.meId ? 'Bạn' : user(s, e.payerId).name} />
        <KV k="Danh mục" v={e.category} />
        <KV k="Thời gian" v={`${fmtTime(e.at)} · ${fmtDate(e.at)}`} />
        {e.note && <KV k="Ghi chú" v={e.note} />}
      </Card>
      <SectionTitle>Phần chia của từng người</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        {ids.map((i) => (
          <div key={i} className="flex items-center gap-3 py-3">
            <Avatar id={i} size={38} /><div className="flex-1"><div className="text-[14px] font-semibold text-forest">{i === s.meId ? 'Bạn' : user(s, i).name}</div>{i === e.payerId && <div className="text-[11.5px] text-muted">Người trả trước</div>}</div>
            <div className="text-right"><div className="num font-semibold text-forest text-[14.5px]">{fmt(e.shares[i])}</div><div className="text-[11.5px] text-muted num">{(e.shares[i] / e.amount * 100).toFixed(1).replace('.0', '')}%</div></div>
          </div>
        ))}
      </Card>
      <div className="mt-4 text-[12.5px] text-muted px-1">Tổng các phần chia: <b className="text-forest num">{fmt(sumBy(ids, (i) => e.shares[i]))}</b> = tổng khoản chi</div>
      <SectionTitle>Chứng từ đính kèm</SectionTitle>
      {e.receipt ? <ReceiptThumb r={{ ...e.receipt, amount: e.amount }} onOpen={() => setSheet({ title: 'Ảnh hóa đơn', body: <ReceiptView r={{ ...e.receipt!, amount: e.amount }} /> })} /> : <div className="rounded-[18px] bg-white/60 border border-dashed border-line p-4 text-[13px] text-muted flex items-center gap-2"><FileText size={18} />Khoản chi này không có ảnh hóa đơn.</div>}
    </Page>
  )
}
export { Hero, HeroBar, ChevronRight, Percent, Equal, Coins }
