import { useEffect, useMemo, useState } from 'react'
import { FileSpreadsheet, Landmark, ArrowDownToLine, BookOpen, Check, ChevronRight, CircleDollarSign, Clock, Info, Lock, Plus, RefreshCw, Settings, ShieldCheck, Users, X, UserPlus, Vault, Wallet, Receipt as ReceiptIcon } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Chips, EmptyState, Field, Footer, Hero, HeroBar, BrandBar, IconBtn, Page, RoleBadge, SearchField, Segmented, SectionTitle, SelectBox, SuccessMark, TextArea, TextInput, TopBar, AmountInput, Checkbox, cx, KV } from '../components/ui'
import { fundBalance, fundExpense, fundIncome, holder, myRole, roleLabel, roleOf, sortedLedger, sumBy, user } from '../lib/calc'
import { fmt, fmtDateTime, fmtTime, ago, now, fmtShortDate } from '../lib/format'
import type { Fund, Role } from '../lib/types'
import { FUND_CATS } from '../lib/seed'
import { TxIcon, RecordedBadge, Paperclip } from './fund-shared'

const monthStart = () => new Date(now().getFullYear(), now().getMonth(), 1)

export function D01() {
  const { s, nav, setSheet, act, showToast } = useApp()
  const [q, setQ] = useState('')
  const [f, setF] = useState<'all' | 'mine' | 'active'>('all')
  const total = sumBy(s.funds.flatMap((f) => f.ledger), (t) => (t.kind === 'contribution' && t.memberId === s.meId ? t.amount : 0))
  const list = s.funds.filter((x) => x.name.toLowerCase().includes(q.toLowerCase()) && (f === 'all' || (f === 'mine' ? myRole(x, s.meId) !== 'member' : x.status === 'active')))
  const Join = () => {
    const [code, setCode] = useState('')
    const [err, setErr] = useState('')
    return (
      <div className="space-y-4">
        <p className="text-[14px] text-muted">Nhập mã mời do thủ quỹ chia sẻ để tham gia quỹ với vai trò thành viên.</p>
        <Field label="Mã tham gia quỹ" error={err}><TextInput value={code} onChange={(e) => { setCode(e.target.value); setErr('') }} placeholder="VD: COFIOS-2026" error={!!err} /></Field>
        <p className="text-[12px] text-muted bg-soft rounded-[12px] px-3 py-2">Mã demo: <b className="text-forest">COFIOS-2026</b></p>
        <Btn full size="lg" onClick={() => { const id = act.joinFund(code); if (!id) return setErr('Mã không hợp lệ hoặc đã hết hạn. Hãy kiểm tra lại với thủ quỹ.'); setSheet(null); nav.go('D02', { id }); showToast('Đã tham gia quỹ với vai trò Thành viên') }}>Tham gia quỹ</Btn>
      </div>
    )
  }
  return (
    <Page pad={false} top={
      <Hero>
        <BrandBar back />
        <div className="mt-5 text-[13px] font-semibold text-white/70">QUỸ CHUNG</div>
        <div className="text-[12.5px] text-white/70 mt-2">Tổng số tiền bạn đã đóng vào các quỹ</div>
        <div className="num text-[34px] font-semibold text-lime leading-tight">{fmt(total)}</div>
        <div className="flex items-center gap-2 mt-1.5 text-[12px] text-white/70"><Landmark size={14} />Các khoản nộp đã ghi sổ của riêng bạn, trong {s.funds.length} quỹ đang tham gia</div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-4">
        <SearchField value={q} onChange={setQ} placeholder="Tìm quỹ" />
        <Chips value={f} onChange={setF} options={[{ value: 'all', label: 'Tất cả', count: s.funds.length }, { value: 'mine', label: 'Tôi quản lý' }, { value: 'active', label: 'Đang hoạt động' }]} />
        <div className="grid grid-cols-2 gap-3">
          <Btn icon={<Plus size={18} />} onClick={() => nav.go('D03')}>Tạo quỹ mới</Btn>
          <Btn variant="secondary" icon={<UserPlus size={18} />} onClick={() => setSheet({ title: 'Tham gia quỹ', body: <Join /> })}>Tham gia quỹ</Btn>
        </div>
        <Btn full variant="lime" icon={<FileSpreadsheet size={18} />} onClick={() => nav.go('X01')}>Kết nối Excel · Nhập, xuất, đồng bộ</Btn>
        <SectionTitle>Danh sách quỹ ({list.length})</SectionTitle>
        <div className="space-y-3 -mt-1">
          {list.map((x) => (
            <Card key={x.id} onClick={() => nav.go('D02', { id: x.id })} className="p-4">
              <div className="flex items-center gap-3.5"><Avatar kind="fund" name={x.name} tone={x.tone} size={50} /><div className="flex-1 min-w-0"><div className="text-[15.5px] font-semibold text-forest truncate">{x.name}</div><div className="text-[12.5px] text-muted flex items-center gap-1"><Users size={13} />{x.memberCount} thành viên</div></div><ChevronRight size={18} className="text-muted" /></div>
              <div className="mt-3 flex items-end justify-between"><div><div className="text-[11.5px] text-muted">Số dư chính thức</div><div className="num text-[21px] font-semibold text-forest">{fmt(fundBalance(x))}</div></div><div className="flex flex-col items-end gap-1"><RoleBadge role={myRole(x, s.meId)} /><span className={cx('text-[11.5px] font-medium', x.status === 'active' ? 'text-ok' : 'text-muted')}>{x.status === 'active' ? 'Đang hoạt động' : 'Tạm khóa'}</span></div></div>
              {x.requests.some((r) => r.status === 'pending') && <div className="mt-3 flex items-center gap-1.5 text-[12px] text-warn bg-warn-bg rounded-[10px] px-2.5 py-1.5"><Clock size={13} />{x.requests.filter((r) => r.status === 'pending').length} yêu cầu chi đang chờ phê duyệt</div>}
            </Card>
          ))}
          {list.length === 0 && <EmptyState icon={<Wallet size={30} />} title={q ? 'Không tìm thấy quỹ' : 'Chưa có quỹ phù hợp'} msg="Tạo quỹ mới cho lớp, CLB hoặc phòng trọ, hoặc tham gia bằng mã mời từ thủ quỹ." action="Tạo quỹ mới" onAction={() => nav.go('D03')} />}
        </div>
      </div>
    </Page>
  )
}

export function D02({ p }: { p: { id: string } }) {
  const { s, nav, act, setSheet, confirm, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.id)
  const [period, setPeriod] = useState<'month' | 'all'>('all')
  if (!f) return <Page top={<Hero><HeroBar title="Quỹ" /></Hero>}><EmptyState title="Không tìm thấy quỹ" msg="Quỹ này không còn tồn tại." action="Về danh sách quỹ" onAction={() => nav.reset('D01')} /></Page>
  const role = myRole(f, s.meId)
  const bal = fundBalance(f)
  const from = period === 'month' ? monthStart() : undefined
  const pendingReq = f.requests.filter((r) => r.status === 'pending')
  const pendingContrib = f.contribs.filter((c) => c.status === 'pending')
  const recent = [...sortedLedger(f)].reverse().slice(0, 5)
  const last = sortedLedger(f).slice(-1)[0]
  const treasurer = holder(f, 'treasurer')
  const denied = (title: string, msg: string) => setSheet({ title, body: <div className="space-y-4"><div className="flex gap-3 p-4 rounded-[18px] bg-warn-bg text-warn"><Lock size={20} className="shrink-0 mt-0.5" /><p className="text-[13.5px] leading-relaxed">{msg}</p></div><Btn full variant="secondary" onClick={() => { setSheet(null); nav.go('D04', { fundId: f.id }) }}>Xem phân quyền của quỹ</Btn></div> })
  const actions = [
    { l: 'Nộp quỹ', i: <ArrowDownToLine size={22} />, a: () => nav.go('D05', { fundId: f.id }), ok: true },
    { l: 'Đề xuất chi', i: <ReceiptIcon size={22} />, a: () => (role === 'treasurer' ? nav.go('D06', { fundId: f.id }) : denied('Bạn chưa có quyền đề xuất chi', `Chỉ Thủ quỹ mới được gửi yêu cầu chi. Vai trò của bạn là ${roleLabel[role]}. ${role === 'approver' ? 'Người phê duyệt không được tự đề xuất để đảm bảo tách bạch trách nhiệm.' : 'Bạn có thể theo dõi sổ quỹ và nộp quỹ.'}`)), ok: role === 'treasurer' },
    { l: 'Sổ quỹ', i: <BookOpen size={22} />, a: () => nav.go('D08', { fundId: f.id }), ok: true },
    { l: 'Thành viên', i: <Users size={22} />, a: () => nav.go('D04', { fundId: f.id }), ok: true },
  ]
  return (
    <Page pad={false} top={
      <Hero className="!pb-6">
        <HeroBar title={f.name} sub={`${f.memberCount} thành viên`} right={<IconBtn dark label="Thông tin & cài đặt quỹ" onClick={() => nav.go('D10', { fundId: f.id })}><Settings size={20} /></IconBtn>} />
        <div className="mt-5 text-[13px] text-white/75 flex items-center gap-2">Số dư chính thức · {roleLabel[role]}</div>
        <div className="num text-[38px] font-semibold text-lime leading-tight mt-1">{fmt(bal)}</div>
                <div className="mt-3 flex items-center gap-2 text-[12px] text-white/80"><span className="size-2.5 rounded-full bg-nature dot-live" />{last ? `Cập nhật ${fmtDateTime(last.at)}` : 'Chưa có giao dịch nào'}</div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-5">
        <div>
          <div className="flex items-center justify-between mb-2"><SectionTitle>Tổng quan thu chi</SectionTitle></div>
          <Segmented value={period} onChange={setPeriod} options={[{ value: 'month', label: `Tháng ${now().getMonth() + 1}/${now().getFullYear()}` }, { value: 'all', label: 'Từ khi lập quỹ' }]} />
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Card solid className="p-4"><div className="text-[12.5px] text-muted flex items-center gap-1"><ArrowDownToLine size={14} className="text-ok" />Tổng thu</div><div className="num text-[18px] font-semibold text-ok mt-1">{fundIncome(f, from) ? '+' : ''}{fmt(fundIncome(f, from))}</div></Card>
            <Card solid className="p-4"><div className="text-[12.5px] text-muted flex items-center gap-1"><ReceiptIcon size={14} className="text-bad" />Tổng chi</div><div className="num text-[18px] font-semibold text-bad mt-1">{fundExpense(f, from) ? '-' : ''}{fmt(fundExpense(f, from))}</div></Card>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {actions.map((x) => (
            <button key={x.l} onClick={x.a} className="flex flex-col items-center gap-1.5 active:scale-95 transition">
              <span className={cx('relative size-[58px] rounded-[19px] grid place-items-center', x.ok ? 'bg-olive text-lime shadow-[0_10px_18px_-10px_rgba(62,79,43,.9)]' : 'glass text-muted')}>{x.i}{!x.ok && <Lock size={12} className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 text-warn size-[18px]" />}</span>
              <span className={cx('text-[12px] font-semibold text-center leading-tight', x.ok ? 'text-forest' : 'text-muted')}>{x.l}</span>
            </button>
          ))}
        </div>
        <Card onClick={() => nav.go('X01', { fundId: f.id })} className="p-3.5 flex items-center gap-3">
          <span className="size-11 rounded-[15px] bg-lime text-forest grid place-items-center shrink-0"><FileSpreadsheet size={22} /></span>
          <div className="flex-1 min-w-0"><div className="text-[14.5px] font-semibold text-forest">Kết nối Excel</div><div className="text-[12px] text-muted leading-snug">Nhập, xuất và đồng bộ sổ quỹ với file Excel</div></div>
          <ChevronRight size={18} className="text-muted shrink-0" />
        </Card>
        {(pendingReq.length > 0 || pendingContrib.length > 0) && (
          <div>
            <SectionTitle>Đang chờ xử lý</SectionTitle>
            <div className="space-y-3">
              {pendingReq.map((r) => (
                <Card key={r.id} onClick={() => nav.go('D07', { fundId: f.id, requestId: r.id })} className="p-3.5 flex items-center gap-3 !border-warn/30">
                  <span className="size-11 rounded-[15px] bg-warn-bg text-warn grid place-items-center"><Clock size={20} /></span>
                  <div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{r.title}</div><div className="text-[12px] text-muted">Đề xuất chi · {user(s, r.requesterId).short} · {ago(r.at)}</div><Badge tone="warn" className="mt-1">{role === 'approver' ? 'Chờ bạn phê duyệt' : 'Chờ phê duyệt'}</Badge>{r.src && <Badge tone="brand" className="mt-1 ml-1.5" icon={<FileSpreadsheet size={11} />}>Từ Excel</Badge>}</div>
                  <div className="text-right"><div className="num font-semibold text-forest">{fmt(r.amount)}</div><div className="text-[10.5px] text-muted">chưa trừ số dư</div></div>
                </Card>
              ))}
              {pendingContrib.map((c) => (
                <Card key={c.id} className="p-3.5 !border-warn/30">
                  <div className="flex items-center gap-3"><Avatar id={c.memberId} size={44} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px]">{c.memberId === s.meId ? 'Bạn' : user(s, c.memberId).short} nộp quỹ</div><div className="text-[12px] text-muted">{c.method} · {ago(c.at)}</div><Badge tone="warn" className="mt-1">Chờ thủ quỹ xác nhận</Badge>{c.src && <Badge tone="brand" className="mt-1 ml-1.5" icon={<FileSpreadsheet size={11} />}>Từ Excel</Badge>}</div><div className="num font-semibold text-forest">{fmt(c.amount)}</div></div>
                  {role === 'treasurer' && c.memberId !== s.meId ? <Btn full size="sm" className="mt-3" icon={<Check size={16} />} onClick={() => confirm({ title: 'Xác nhận ghi nhận khoản nộp?', msg: `Bạn xác nhận đã đối chiếu ${fmt(c.amount)} của ${user(s, c.memberId).short} trên sao kê tài khoản quỹ. Khoản này sẽ được ghi vào sổ cái và không thể sửa/xóa.`, confirmLabel: 'Ghi nhận', onConfirm: async () => { try { const id = await act.recordContribution(f.id, c.id); showToast(`Đã ghi sổ ${id}. Số dư quỹ đã cập nhật.`) } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể ghi nhận.', 'bad') } } })}>Đối chiếu & ghi nhận vào sổ</Btn> : <p className="text-[12px] text-muted mt-2.5">Số dư chỉ tăng sau khi thủ quỹ{treasurer ? ` (${user(s, treasurer).short})` : ''} xác nhận.</p>}
                </Card>
              ))}
            </div>
          </div>
        )}
        <div>
          <SectionTitle action="Sổ quỹ" onAction={() => nav.go('D08', { fundId: f.id })}>Hoạt động gần đây</SectionTitle>
          <Card solid className="px-4 divide-y divide-line">
            {recent.map((t) => (
              <button key={t.id} onClick={() => nav.go('D09', { fundId: f.id, txId: t.id })} className="w-full flex items-center gap-3 py-3 text-left">
                <TxIcon t={t} />
                <div className="flex-1 min-w-0"><div className="text-[14px] font-semibold text-forest truncate">{t.desc}</div><div className="text-[12px] text-muted truncate">{user(s, t.memberId).short} · {fmtShortDate(t.at)} {fmtTime(t.at)}</div><RecordedBadge /></div>
                <div className={cx('num font-semibold text-[14.5px]', t.dir === 'in' ? 'text-ok' : 'text-bad')}>{t.dir === 'in' ? '+' : '-'}{fmt(t.amount)}</div>
              </button>
            ))}
            {!recent.length && <EmptyState title="Chưa có giao dịch" msg="Khi có khoản nộp hoặc khoản chi được ghi sổ, chúng sẽ xuất hiện ở đây." />}
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Btn variant="secondary" icon={<Info size={17} />} onClick={() => nav.go('D10', { fundId: f.id })} className="!px-2 text-[13px]">Thông tin & quy định</Btn>
          <Btn variant="secondary" icon={<CircleDollarSign size={17} />} onClick={() => nav.go('D11', { fundId: f.id })} className="!px-2 text-[13px]">Tôi đã đóng góp</Btn>
        </div>
      </div>
    </Page>
  )
}

export function D03() {
  const { s, nav, act, confirm, showToast } = useApp()
  const others = s.friends.map((id) => user(s, id))
  const [name, setName] = useState('')
  const [desc, setDesc] = useState('')
  const [cat, setCat] = useState('Quỹ lớp')
  const [purpose, setPurpose] = useState('')
  const [tone, setTone] = useState(0)
  const [members, setMembers] = useState<string[]>([])
  const [tr0, setTr] = useState(s.meId)
  const [ap, setAp] = useState('')
  const [amount, setAmount] = useState(100000)
  const [cycle, setCycle] = useState('Hàng tháng')
  const [tried, setTried] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const pool = [s.meId, ...members]
  const tr = pool.includes(tr0) ? tr0 : s.meId
  const err = { name: !name.trim() ? 'Vui lòng nhập tên quỹ' : '', purpose: !purpose.trim() ? 'Vui lòng nhập mục đích quỹ' : '', members: members.length < 1 ? 'Chọn ít nhất 1 thành viên' : '', ap: !ap || !pool.includes(ap) ? 'Chọn người phê duyệt' : ap === tr ? 'Thủ quỹ và người phê duyệt phải là hai người khác nhau' : '' }
  useEffect(() => { if (done) { const t = setTimeout(() => nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: done } }]), 2200); return () => clearTimeout(t) } }, [done])
  const submit = () => {
    setTried(true)
    if (Object.values(err).some(Boolean)) return
    confirm({ title: 'Tạo quỹ mới?', msg: `Quỹ "${name}" có ${pool.length} thành viên. Thủ quỹ: ${user(s, tr).short}; người phê duyệt: ${user(s, ap).short}. Mọi khoản chi cần ảnh hóa đơn và được phê duyệt.`, confirmLabel: 'Tạo quỹ', onConfirm: async () => {
      const roles: Fund['roles'] = Object.fromEntries(pool.map((m) => [m, 'member' as Role]))
      roles[tr] = 'treasurer'
      roles[ap] = 'approver'
      const id = `d${Date.now() % 100000}`
      const fund: Fund = { id, name: name.trim(), desc: desc.trim() || 'Quỹ chung mới', category: cat, purpose: purpose.trim(), memberIds: pool, memberCount: pool.length, roles, tone, status: 'active', bank: { bank: 'MB Bank', acc: `0888 ${String(1000 + Math.floor(Math.random() * 8999))} ${String(1000 + Math.floor(Math.random() * 8999))}`, holder: `QUY ${name.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/Đ/g, 'D')}` }, rules: { amount, cycle, maxNoApproval: 0, requireReceipt: true }, createdAt: new Date(now()).toISOString(), ledger: [], requests: [], contribs: [] }
      try {
        const createdId = await act.createFund(fund)
        setDone(createdId)
        showToast('Đã tạo quỹ thành công')
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Không thể tạo quỹ.', 'bad')
      }
    } })
  }
  if (done) return (
    <Page top={<TopBar title="Tạo quỹ mới" onBack={() => nav.setStack([{ id: 'D01' }])} />}>
      <div className="flex flex-col items-center text-center pt-6"><SuccessMark /><h2 className="text-[23px] font-semibold text-forest mt-6">Quỹ đã được tạo</h2><p className="text-[14px] text-muted mt-2 px-4 leading-relaxed">"{name}" đã sẵn sàng. Số dư ban đầu 0đ, số dư chỉ tăng khi có khoản nộp được thủ quỹ xác nhận.</p>
        <Card solid className="p-4 mt-6 w-full text-left divide-y divide-line"><KV k="Thủ quỹ" v={user(s, tr).name} /><KV k="Người phê duyệt" v={user(s, ap).name} /><KV k="Thành viên" v={`${pool.length} người`} /><KV k="Mức đóng gợi ý" v={`${fmt(amount)} · ${cycle}`} /></Card>
        <Btn size="lg" full className="mt-6" onClick={() => nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: done } }])}>Mở quỹ</Btn><p className="text-[12px] text-muted mt-3">Tự động chuyển tới quỹ…</p></div>
    </Page>
  )
  return (
    <Page top={<TopBar title="Tạo quỹ mới" />} footer={<Footer><Btn size="lg" full onClick={submit}>Tạo quỹ</Btn></Footer>}>
      <div className="flex flex-col items-center"><Avatar kind="fund" name="Q" tone={tone} size={80} /><div className="flex gap-2 mt-3">{[0, 1, 2, 3, 4].map((t) => <button key={t} aria-label={`Màu quỹ ${t + 1}`} onClick={() => setTone(t)} className={cx('rounded-full p-0.5 border-2', tone === t ? 'border-olive' : 'border-transparent')}><Avatar kind="fund" tone={t} size={30} /></button>)}</div></div>
      <div className="space-y-4 mt-5">
        <Field label="Tên quỹ" required error={tried && err.name}><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Quỹ lớp K66A" error={tried && !!err.name} /></Field>
        <Field label="Danh mục quỹ"><Chips value={cat} onChange={setCat} options={FUND_CATS.map((c) => ({ value: c, label: c }))} /></Field>
        <Field label="Mô tả"><TextArea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Giới thiệu ngắn về quỹ" /></Field>
        <Field label="Mục đích sử dụng" required error={tried && err.purpose}><TextInput value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="VD: Chi hoạt động chung của lớp" error={tried && !!err.purpose} /></Field>
        <div>
          <div className="flex justify-between mb-2"><span className="text-[13px] font-semibold text-forest">Thành viên ({pool.length})</span>{tried && err.members && <span className="text-[12px] text-bad">{err.members}</span>}</div>
          <Card className="px-4 divide-y divide-line">
            <div className="flex items-center gap-3 py-3"><Avatar id={s.meId} size={38} /><span className="flex-1 font-semibold text-forest text-[14.5px]">Bạn (người tạo quỹ)</span><Checkbox on /></div>
            {others.map((u) => <button key={u.id} onClick={() => setMembers(members.includes(u.id) ? members.filter((x) => x !== u.id) : [...members, u.id])} className="w-full flex items-center gap-3 py-3 text-left"><Avatar id={u.id} size={38} /><span className="flex-1 font-semibold text-forest text-[14.5px]">{u.name}</span><Checkbox on={members.includes(u.id)} /></button>)}
          </Card>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Thủ quỹ"><SelectBox value={tr} onChange={setTr} options={pool.map((m) => ({ value: m, label: m === s.meId ? 'Bạn' : user(s, m).short }))} /></Field>
          <Field label="Người phê duyệt" error={tried && err.ap}><SelectBox value={ap} onChange={setAp} options={[{ value: '', label: 'Chọn…' }, ...pool.map((m) => ({ value: m, label: m === s.meId ? 'Bạn' : user(s, m).short }))]} /></Field>
        </div>
        <Card solid className="p-4 space-y-4">
          <div className="font-semibold text-forest text-[14.5px]">Quy tắc đóng quỹ</div>
          <Field label="Mức đóng gợi ý"><AmountInput value={amount} onChange={setAmount} /></Field>
          <Field label="Chu kỳ"><Chips scroll={false} value={cycle} onChange={setCycle} options={['Hàng tháng', 'Mỗi học kỳ', 'Một lần'].map((c) => ({ value: c, label: c }))} /></Field>
        </Card>
        <Card solid className="p-4">
          <div className="font-semibold text-forest text-[14.5px] mb-2">Quy tắc phê duyệt chi (cố định)</div>
          {['Mọi khoản chi phải có ảnh hóa đơn / chứng từ', 'Người phê duyệt xem xét từng yêu cầu chi', 'Người đề xuất không được tự phê duyệt', 'Giao dịch đã ghi sổ không thể sửa hoặc xóa'].map((t) => <div key={t} className="flex items-start gap-2.5 py-1.5 text-[13px] text-forest"><Lock size={15} className="text-olive shrink-0 mt-0.5" />{t}</div>)}
        </Card>
      </div>
    </Page>
  )
}

export function D04({ p }: { p: { fundId: string } }) {
  const { s, nav, setSheet, showToast } = useApp()
  const f = s.funds.find((x) => x.id === p.fundId)!
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<Role | null>(null)
  const role = myRole(f, s.meId)
  const members = f.memberIds.filter((m) => user(s, m).name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => ['treasurer', 'approver', 'member'].indexOf(roleOf(f, a)) - ['treasurer', 'approver', 'member'].indexOf(roleOf(f, b)))
  const perms: [string, boolean[]][] = [
    ['Xem số dư & sổ quỹ', [true, true, true]], ['Nộp quỹ', [true, true, true]], ['Xác nhận khoản nộp', [true, false, false]], ['Đề xuất chi (kèm hóa đơn)', [true, false, false]], ['Phê duyệt / từ chối chi', [false, true, false]], ['Đề xuất giao dịch đảo', [true, false, false]], ['Sửa / xóa giao dịch đã ghi', [false, false, false]],
  ]
  const idx = { treasurer: 0, approver: 1, member: 2 }
  const desc: Record<Role, string> = { treasurer: 'Quản lý khoản nộp, gửi yêu cầu chi kèm chứng từ và đề xuất đính chính. Không tự phê duyệt.', approver: 'Xem xét hóa đơn và phê duyệt hoặc từ chối yêu cầu chi. Không đề xuất chi.', member: 'Theo dõi số dư, sổ quỹ, chứng từ và nộp quỹ qua quy trình ghi nhận. Không chỉnh sửa số liệu.' }
  return (
    <Page top={<TopBar title="Thành viên & phân quyền" right={role === 'treasurer' ? <IconBtn label="Mời thành viên" onClick={() => setSheet({ title: 'Mời thành viên', body: <div className="space-y-3"><p className="text-[14px] text-muted">Chia sẻ mã mời để thành viên mới tham gia với vai trò Thành viên.</p><div className="rounded-[16px] bg-soft p-4 text-center num font-semibold text-[22px] tracking-widest text-forest">COFIOS-2026</div><Btn full onClick={() => { navigator.clipboard?.writeText('COFIOS-2026').catch(() => {}); setSheet(null); showToast('Đã sao chép mã mời') }}>Sao chép mã mời</Btn></div> })}><UserPlus size={20} /></IconBtn> : undefined} />}>
      <div className="text-[13px] text-muted -mt-2 mb-3">{f.name} · Vai trò của bạn: <b className="text-forest">{roleLabel[role]}</b></div>
      <SearchField value={q} onChange={setQ} placeholder="Tìm thành viên" />
      <Card className="px-4 mt-3 divide-y divide-line">
        {members.map((m) => <div key={m} className="flex items-center gap-3 py-3"><Avatar id={m} size={42} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{m === s.meId ? `${user(s, m).name} (Bạn)` : user(s, m).name}</div></div>{roleOf(f, m) !== 'member' && <RoleBadge role={roleOf(f, m)} />}</div>)}
        {!members.length && <div className="py-6 text-center text-[13px] text-muted">Không tìm thấy thành viên</div>}
        {f.memberCount > f.memberIds.length && !q && <div className="py-3 text-center text-[12.5px] text-muted">và {f.memberCount - f.memberIds.length} thành viên khác</div>}
      </Card>
      <SectionTitle>Quyền theo vai trò</SectionTitle>
      <div className="space-y-3">
        {(['treasurer', 'approver', 'member'] as Role[]).map((r) => (
          <Card key={r} className={cx('overflow-hidden', role === r && '!border-nature')}>
            <button onClick={() => setOpen(open === r ? null : r)} className="w-full flex items-center gap-3 p-4 text-left"><ShieldCheck size={20} className="text-olive" /><div className="flex-1"><div className="font-semibold text-forest text-[14.5px] flex items-center gap-2">{roleLabel[r]}{role === r && <Badge tone="brand">Bạn</Badge>}</div><div className="text-[12.5px] text-muted leading-snug">{desc[r]}</div></div><ChevronRight size={18} className={cx('text-muted transition', open === r && 'rotate-90')} /></button>
            {open === r && <div className="px-4 pb-4 divide-y divide-line">{perms.map(([k, v]) => <div key={k} className="flex items-center justify-between py-2.5 text-[13px]"><span className="text-forest">{k}</span>{v[idx[r]] ? <span className="size-6 rounded-full bg-ok-bg text-ok grid place-items-center"><Check size={14} strokeWidth={3} /></span> : <span className="size-6 rounded-full bg-bad-bg text-bad grid place-items-center"><X size={14} strokeWidth={3} /></span>}</div>)}</div>}
          </Card>
        ))}
      </div>
      <p className="mt-4 px-1 text-[12.5px] text-muted leading-snug">Không vai trò nào được sửa hoặc xóa giao dịch đã ghi sổ. Sai sót chỉ được xử lý bằng giao dịch đảo có lý do và phê duyệt.</p>
    </Page>
  )
}
export { ReceiptIcon, Paperclip, Hero }
