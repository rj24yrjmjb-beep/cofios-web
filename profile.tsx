import { useState } from 'react'
import { Bell, ChevronDown, ChevronRight, FileText, Fingerprint, KeyRound, Lock, LogOut, Mail, MessageCircle, Phone, ShieldCheck, Smartphone, User, UserCog, Users, HelpCircle, Info, Mailbox } from 'lucide-react'
import { useApp } from '../store'
import { changePassword } from '../lib/supabase'
import { Avatar, Badge, Btn, Card, ErrorState, Field, Hero, HeroBar, KV, Logo, Page, TextArea, TextInput, Toggle, TopBar, Wordmark, SectionTitle, SelectBox, cx, BrandBar } from '../components/ui'
import { overview } from '../lib/calc'
import { fmt } from '../lib/format'

const MenuRow = ({ icon, label, sub, onClick, right }: { icon: React.ReactNode; label: string; sub?: string; onClick: () => void; right?: React.ReactNode }) => (
  <button onClick={onClick} className="w-full flex items-center gap-3.5 py-3.5 text-left"><span className="size-10 rounded-[14px] bg-soft text-olive grid place-items-center shrink-0">{icon}</span><div className="flex-1 min-w-0"><div className="text-[14.5px] font-semibold text-forest">{label}</div>{sub && <div className="text-[12px] text-muted truncate">{sub}</div>}</div>{right}<ChevronRight size={18} className="text-muted" /></button>
)

export function F01() {
  const { s, nav } = useApp()
  const pend = s.invites.filter((i) => i.status === 'pending').length
  return (
    <Page pad={false} top={
      <Hero className="!pb-7"><HeroBar title="Hồ sơ" />
        <div className="flex flex-col items-center mt-3"><Avatar id="u0" size={88} tone={s.me.tone} ring /><div className="text-[22px] font-semibold text-lime mt-3">{s.me.name}</div><div className="text-[13px] text-white/75">Tên hiển thị: {s.me.display}</div></div>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))] space-y-4">
        <Card solid className="px-4 divide-y divide-line"><KV k="Email" v={s.me.email} /><KV k="Số điện thoại" v={s.me.phone} /><KV k="Đơn vị" v={s.me.school} /></Card>
        <Card className="px-4 divide-y divide-line">
          <MenuRow icon={<UserCog size={19} />} label="Chỉnh sửa hồ sơ" onClick={() => nav.go('F02')} />
          <MenuRow icon={<User size={19} />} label="Tài khoản" sub="Thông tin & phiên đăng nhập" onClick={() => nav.go('F03')} />
          <MenuRow icon={<ShieldCheck size={19} />} label="Bảo mật" sub="Mật khẩu, sinh trắc học" onClick={() => nav.go('F04')} />
          <MenuRow icon={<Bell size={19} />} label="Cài đặt thông báo" onClick={() => nav.go('F05')} />
          <MenuRow icon={<HelpCircle size={19} />} label="Hỗ trợ & Giới thiệu COFIOS" onClick={() => nav.go('F06')} />
        </Card>
        <Card className="px-4 divide-y divide-line">
          <MenuRow icon={<Users size={19} />} label="Bạn bè" sub={`${s.friends.length} bạn bè`} onClick={() => nav.go('E03')} />
          <MenuRow icon={<Mailbox size={19} />} label="Lời mời tham gia" onClick={() => nav.go('E04')} right={pend ? <Badge tone="bad">{pend} mới</Badge> : undefined} />
        </Card>
      </div>
    </Page>
  )
}

export function F02() {
  const { s, nav, act, showToast } = useApp()
  const [f, setF] = useState({ ...s.me })
  const [tried, setTried] = useState(false)
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }))
  const bad = !f.name.trim() || !f.display.trim() || !/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(f.email)
  return (
    <Page top={<TopBar title="Chỉnh sửa hồ sơ" />}>
      <div className="flex flex-col items-center"><Avatar name={f.name} tone={f.tone} size={88} /><div className="flex gap-2 mt-3">{[0, 1, 2, 3, 4].map((t) => <button key={t} aria-label={`Màu ảnh ${t + 1}`} onClick={() => set('tone', t)} className={cx('rounded-full p-0.5 border-2', f.tone === t ? 'border-olive' : 'border-transparent')}><Avatar name="A" tone={t} size={30} /></button>)}</div></div>
      <div className="space-y-4 mt-5">
        <Field label="Họ và tên" error={tried && !f.name.trim() && 'Vui lòng nhập họ tên'}><TextInput value={f.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="Tên hiển thị" error={tried && !f.display.trim() && 'Vui lòng nhập tên hiển thị'}><TextInput value={f.display} onChange={(e) => set('display', e.target.value)} /></Field>
        <Field label="Email" error={tried && !/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(f.email) && 'Email chưa đúng định dạng'}><TextInput value={f.email} onChange={(e) => set('email', e.target.value)} /></Field>
        <Field label="Số điện thoại"><TextInput value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
        <Field label="Trường / đơn vị"><TextInput value={f.school} onChange={(e) => set('school', e.target.value)} /></Field>
        <Btn size="lg" full onClick={async () => { setTried(true); if (bad) return; try { await act.saveProfile(f); nav.popTo('F01'); showToast('Đã lưu hồ sơ') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể lưu hồ sơ.', 'bad') } }}>Lưu thay đổi</Btn>
      </div>
    </Page>
  )
}

export function F03() {
  const { s, nav, act, confirm, showToast } = useApp()
  const { owe } = overview(s)
  return (
    <Page top={<TopBar title="Tài khoản" />}>
      <SectionTitle>Thông tin tài khoản</SectionTitle>
      <Card solid className="px-4 divide-y divide-line"><KV k="Họ tên" v={s.me.name} /><KV k="Mã người dùng" v="COF-250913" /><KV k="Ngày tham gia" v="13/09/2025" /></Card>
      <SectionTitle>Liên hệ đã liên kết</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        <div className="flex items-center gap-3 py-3.5"><Mail size={19} className="text-olive" /><div className="flex-1"><div className="text-[14px] font-semibold text-forest">{s.me.email}</div><div className="text-[12px] text-muted">Email</div></div><Badge tone="ok">Đã xác minh</Badge></div>
        <div className="flex items-center gap-3 py-3.5"><Phone size={19} className="text-olive" /><div className="flex-1"><div className="text-[14px] font-semibold text-forest">{s.me.phone}</div><div className="text-[12px] text-muted">Số điện thoại</div></div><Badge tone="ok">Đã xác minh</Badge></div>
      </Card>
      <SectionTitle>Phiên đăng nhập</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        <div className="flex items-center justify-between py-3.5"><div><div className="text-[14.5px] font-semibold text-forest">Ghi nhớ đăng nhập</div><div className="text-[12px] text-muted">Bỏ qua màn hình đăng nhập lần sau</div></div><Toggle on={s.settings.remember} label="Ghi nhớ đăng nhập" onChange={(v) => { act.saveSettings({ remember: v }); if (!v) localStorage.removeItem('cofios.session'); else localStorage.setItem('cofios.session', 'active'); showToast(v ? 'Đã bật ghi nhớ đăng nhập' : 'Đã tắt ghi nhớ đăng nhập') }} /></div>
        <div className="py-3.5"><div className="text-[14.5px] font-semibold text-forest mb-2">Tự động đăng xuất sau</div><SelectBox value={s.settings.autoLogout} onChange={(v) => { act.saveSettings({ autoLogout: v }); showToast(`Tự động đăng xuất sau ${v}`) }} options={['15 phút', '30 phút', '1 giờ', 'Không bao giờ'].map((x) => ({ value: x, label: x }))} /></div>
      </Card>
      <SectionTitle>Tùy chọn tài khoản</SectionTitle>
      <Card className="px-4 divide-y divide-line">
        <MenuRow icon={<Lock size={19} />} label="Bảo mật" sub="Mật khẩu, sinh trắc học" onClick={() => nav.go('F04')} />
        <MenuRow icon={<FileText size={19} />} label="Xuất dữ liệu cá nhân" onClick={() => showToast('Đã gửi yêu cầu xuất dữ liệu tới email (mô phỏng)')} />
        <MenuRow icon={<LogOut size={19} />} label="Xóa tài khoản" sub="Cần tất toán công nợ trước" onClick={() => owe > 0 ? confirm({ title: 'Chưa thể xóa tài khoản', msg: `Bạn còn công nợ ${fmt(owe)} chưa thanh toán. Hãy tất toán trước khi xóa tài khoản.`, hideCancel: true, confirmLabel: 'Đã hiểu' }) : confirm({ title: 'Xóa tài khoản?', msg: 'Hành động này không thể hoàn tác.', tone: 'danger', confirmLabel: 'Xóa' })} />
      </Card>
    </Page>
  )
}

export function F04() {
  const { s, act, setSheet, showToast } = useApp()
  const [bio, setBio] = useState(s.settings.biometric)
  const [tfa, setTfa] = useState(s.settings.twoFA)
  const [lock, setLock] = useState(true)
  const dirty = bio !== s.settings.biometric || tfa !== s.settings.twoFA
  const Pw = () => {
    const [a, setA] = useState('')
    const [b, setB] = useState('')
    const [c, setC] = useState('')
    const [e, setE] = useState('')
    return <div className="space-y-3.5"><Field label="Mật khẩu hiện tại"><TextInput type="password" value={a} onChange={(x) => setA(x.target.value)} /></Field><Field label="Mật khẩu mới" hint="Tối thiểu 8 ký tự"><TextInput type="password" value={b} onChange={(x) => setB(x.target.value)} /></Field><Field label="Xác nhận mật khẩu mới"><TextInput type="password" value={c} onChange={(x) => setC(x.target.value)} /></Field>{e && <ErrorState title="Chưa thể đổi" msg={e} />}<Btn full size="lg" onClick={async () => { if (a.length < 6) return setE('Vui lòng nhập mật khẩu hiện tại.'); if (b.length < 8) return setE('Mật khẩu mới tối thiểu 8 ký tự.'); if (b !== c) return setE('Mật khẩu xác nhận chưa khớp.'); try { await changePassword(a, b); setSheet(null); showToast('Đã đổi mật khẩu') } catch (error) { setE(error instanceof Error ? error.message : 'Không thể đổi mật khẩu.') } }}>Đổi mật khẩu</Btn></div>
  }
  return (
    <Page top={<TopBar title="Bảo mật" />} footer={undefined}>
      <Card className="px-4 divide-y divide-line">
        <MenuRow icon={<KeyRound size={19} />} label="Đổi mật khẩu" sub="Cập nhật lần cuối 45 ngày trước" onClick={() => setSheet({ title: 'Đổi mật khẩu', body: <Pw /> })} />
        <div className="flex items-center gap-3.5 py-3.5"><span className="size-10 rounded-[14px] bg-soft text-olive grid place-items-center"><Fingerprint size={19} /></span><div className="flex-1"><div className="text-[14.5px] font-semibold text-forest">Xác thực sinh trắc học</div><div className="text-[12px] text-muted">Vân tay / Face ID khi mở ứng dụng</div></div><Toggle on={bio} onChange={setBio} label="Sinh trắc học" /></div>
        <div className="flex items-center gap-3.5 py-3.5"><span className="size-10 rounded-[14px] bg-soft text-olive grid place-items-center"><ShieldCheck size={19} /></span><div className="flex-1"><div className="text-[14.5px] font-semibold text-forest">Xác minh 2 bước (OTP)</div><div className="text-[12px] text-muted">Mã OTP khi đăng nhập thiết bị mới</div></div><Toggle on={tfa} onChange={setTfa} label="Xác minh 2 bước" /></div>
        <div className="flex items-center gap-3.5 py-3.5"><span className="size-10 rounded-[14px] bg-soft text-olive grid place-items-center"><Lock size={19} /></span><div className="flex-1"><div className="text-[14.5px] font-semibold text-forest">Khóa khi chuyển ứng dụng</div><div className="text-[12px] text-muted">Ẩn số dư khi ở màn hình đa nhiệm</div></div><Toggle on={lock} onChange={setLock} label="Khóa ứng dụng" /></div>
      </Card>
      <SectionTitle>Thiết bị đăng nhập</SectionTitle>
      <Card className="px-4 divide-y divide-line"><div className="flex items-center gap-3 py-3.5"><Smartphone size={20} className="text-olive" /><div className="flex-1"><div className="text-[14px] font-semibold text-forest">Thiết bị này</div><div className="text-[12px] text-muted">Hà Nội · đang hoạt động</div></div><Badge tone="ok">Hiện tại</Badge></div></Card>
      <Btn size="lg" full className="mt-6" disabled={!dirty} onClick={() => { act.saveSettings({ biometric: bio, twoFA: tfa }); showToast('Đã lưu thay đổi bảo mật') }}>Lưu thay đổi</Btn>
      {!dirty && <p className="text-center text-[12px] text-muted mt-2">Thay đổi một tùy chọn để bật nút lưu</p>}
    </Page>
  )
}

export function F05() {
  const { s, act, showToast } = useApp()
  const [n, setN] = useState(s.settings.notif)
  const items = [['spend', 'Chi tiêu nhóm', 'Khoản chi mới và lời nhắc nợ từ COFIOS'], ['payment', 'Thanh toán', 'Chuyển tiền & xác nhận nhận tiền'], ['fund', 'Quỹ chung', 'Khoản nộp, khoản chi, thay đổi số dư'], ['approval', 'Yêu cầu phê duyệt', 'Yêu cầu chi cần duyệt hoặc kết quả'], ['invite', 'Lời mời tham gia', 'Mời vào nhóm hoặc quỹ'], ['marketing', 'Tin tức & cập nhật COFIOS', 'Tính năng mới, mẹo sử dụng']]
  const dirty = JSON.stringify(n) !== JSON.stringify(s.settings.notif)
  return (
    <Page top={<TopBar title="Cài đặt thông báo" />}>
      <Card className="px-4 divide-y divide-line">{items.map(([k, t, d]) => <div key={k} className="flex items-center justify-between gap-3 py-3.5"><div><div className="text-[14.5px] font-semibold text-forest">{t}</div><div className="text-[12px] text-muted">{d}</div></div><Toggle on={!!n[k]} onChange={(v) => setN({ ...n, [k]: v })} label={t} /></div>)}</Card>
      <p className="text-[12.5px] text-muted mt-3 px-1 leading-snug">Thông báo liên quan đến tiền (thanh toán, phê duyệt) nên được bật để bạn không bỏ lỡ xác nhận quan trọng.</p>
      <Btn size="lg" full className="mt-5" disabled={!dirty} onClick={() => { act.saveSettings({ notif: n }); showToast('Đã lưu cài đặt thông báo') }}>Lưu thay đổi</Btn>
    </Page>
  )
}

const FAQ = [
  ['COFIOS khác gì với ghi chú chi tiêu thông thường?', 'COFIOS có hai mô-đun: Chi tiêu nhóm (chi trước – chia sau, tối giản công nợ) và Quỹ chung (đóng quỹ trước – chi sau, sổ quỹ công khai).'],
  ['Khi nào khoản nợ được gạch?', 'Sau khi người nhận xác nhận đã nhận tiền. Chỉ bấm "Tôi đã chuyển tiền" chưa gạch nợ.'],
  ['Ai nhắc nợ khi bạn bè chưa trả?', 'COFIOS tự gửi lời nhắn vui vẻ theo lịch, bạn không phải tự lên tiếng. Bạn chọn nhịp nhắc hoặc tạm dừng từng khoản trong mục Nhắc nợ tự động.'],
  ['Vì sao không sửa/xóa được giao dịch quỹ?', 'Sổ quỹ là sổ cái bất biến để đảm bảo minh bạch. Sai sót được xử lý bằng giao dịch đảo có lý do và phê duyệt.'],
  ['Ai được đề xuất chi và phê duyệt?', 'Thủ quỹ đề xuất chi kèm hóa đơn; Người phê duyệt duyệt hoặc từ chối. Thành viên theo dõi và nộp quỹ.'],
  ['Thanh toán VietQR có kết nối ngân hàng thật không?', 'Trong bản prototype này, mã QR và thanh toán chỉ là mô phỏng.'],
]
export function F06() {
  const { s, nav, act, confirm, setSheet, showToast } = useApp()
  const [open, setOpen] = useState<number | null>(0)
  const Contact = () => {
    const [m, setM] = useState('')
    return <div className="space-y-4"><div className="grid grid-cols-2 gap-3 text-[13px]"><div className="rounded-[16px] bg-soft p-3.5"><Phone size={17} className="text-olive mb-1" /><div className="font-semibold text-forest">1900 6868</div><div className="text-muted text-[12px]">8:00–21:00</div></div><div className="rounded-[16px] bg-soft p-3.5"><Mail size={17} className="text-olive mb-1" /><div className="font-semibold text-forest">hotro@cofios.vn</div><div className="text-muted text-[12px]">Phản hồi 24h</div></div></div><Field label="Nội dung cần hỗ trợ"><TextArea value={m} onChange={(e) => setM(e.target.value)} placeholder="Mô tả vấn đề bạn gặp phải" /></Field><Btn full size="lg" disabled={m.trim().length < 5} onClick={() => { setSheet(null); showToast('Đã gửi yêu cầu hỗ trợ') }}>Gửi yêu cầu</Btn></div>
  }
  const doc = (title: string, paras: string[]) => setSheet({ title, tall: true, body: <div className="space-y-3 text-[14px] text-ink/85 leading-relaxed">{paras.map((p) => <p key={p}>{p}</p>)}</div> })
  return (
    <Page top={<TopBar title="Hỗ trợ & Giới thiệu" />}>
      <div className="flex flex-col items-center text-center mb-5"><Logo size={64} /><Wordmark className="text-[30px] mt-2" /><p className="italic text-olive text-[13px] mt-1.5">Split with Ease, Share with Peace.</p></div>
      <SectionTitle>Câu hỏi thường gặp</SectionTitle>
      <Card className="px-4 divide-y divide-line">{FAQ.map(([q, a], i) => <div key={q}><button onClick={() => setOpen(open === i ? null : i)} className="w-full flex items-center gap-3 py-3.5 text-left"><span className="flex-1 text-[14px] font-semibold text-forest leading-snug">{q}</span><ChevronDown size={18} className={cx('text-muted transition', open === i && 'rotate-180')} /></button>{open === i && <p className="text-[13px] text-muted pb-3.5 leading-relaxed">{a}</p>}</div>)}</Card>
      <Card className="px-4 divide-y divide-line mt-4">
        <MenuRow icon={<MessageCircle size={19} />} label="Liên hệ hỗ trợ" onClick={() => setSheet({ title: 'Liên hệ hỗ trợ', body: <Contact /> })} />
        <MenuRow icon={<FileText size={19} />} label="Điều khoản sử dụng" onClick={() => doc('Điều khoản sử dụng', ['COFIOS là công cụ hỗ trợ ghi nhận và theo dõi chi tiêu nhóm, quỹ chung. COFIOS không phải tổ chức tín dụng và không giữ tiền của người dùng.', 'Người dùng chịu trách nhiệm về tính chính xác của thông tin và chứng từ tải lên. Khoản nợ chỉ được gạch khi người nhận xác nhận đã nhận tiền.', 'Giao dịch đã ghi vào sổ quỹ là bất biến. Việc đính chính được thực hiện bằng giao dịch đảo có lý do và phê duyệt.'])} />
        <MenuRow icon={<Lock size={19} />} label="Chính sách bảo mật" onClick={() => doc('Chính sách bảo mật', ['COFIOS chỉ thu thập dữ liệu cần thiết để vận hành: thông tin tài khoản, danh sách bạn bè, nhóm, quỹ và các giao dịch bạn tham gia.', 'Dữ liệu tài chính chỉ hiển thị cho thành viên có liên quan. Bạn có thể yêu cầu xuất hoặc xóa dữ liệu trong phần Tài khoản.'])} />
      </Card>
      <SectionTitle>Thông tin ứng dụng</SectionTitle>
      <Card className="px-4 divide-y divide-line"><KV k="Phiên bản" v="1.0.0 (prototype)" /><KV k="Bản dựng" v="2025.11.12" /><KV k="Nhà phát triển" v="Nhóm COFIOS" /><div className="py-3 text-[12px] text-muted leading-snug">Thanh toán VietQR và kết nối ngân hàng trong bản này là mô phỏng.</div></Card>
      <Btn size="lg" full variant="secondary" className="mt-5 !text-bad !border-bad/30" icon={<LogOut size={18} />} onClick={() => confirm({ title: 'Đăng xuất?', msg: 'Bạn sẽ cần đăng nhập lại ở lần mở ứng dụng tiếp theo.', tone: 'danger', confirmLabel: 'Đăng xuất', onConfirm: () => { act.logout(); nav.reset('A02') } })}>Đăng xuất</Btn>
    </Page>
  )
}
export { Info, Hero, HeroBar, BrandBar }
