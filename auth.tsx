import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Eye, EyeOff, Lock, Mail, ShieldCheck, Users, Wallet } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Btn, Checkbox, Field, Logo, Page, Segmented, SuccessMark, TextInput, TopBar, Wordmark, cx, ErrorState } from '../components/ui'
import { loginWithEmail, registerWithEmail, sendPasswordReset } from '../lib/supabase'

const authBg = { background: 'radial-gradient(90% 60% at 50% 38%, #dcffbf 0%, #bfe39e 45%, #a0c485 100%)' }
const validId = (v: string) => /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(v.trim()) || /^(0|\+84)\d{9}$/.test(v.replace(/\s/g, ''))

export function A01() {
  const { s, nav, authReady } = useApp()
  useEffect(() => {
    if (!authReady) return
    const t = setTimeout(() => (s.session ? nav.reset('H01') : nav.reset('A02')), 2000)
    return () => clearTimeout(t)
  }, [s.session, nav, authReady])
  return (
    <div className="h-full relative overflow-hidden flex flex-col items-center justify-center" style={authBg}>
      <div className="absolute -top-20 -left-16 size-72 rounded-full bg-white/40 blur-3xl" />
      <div className="absolute -bottom-24 -right-10 size-80 rounded-full bg-olive/30 blur-3xl" />
      <div style={{ animation: 'float 4s ease-in-out infinite' }}><Logo size={132} /></div>
      <Wordmark className="text-[56px] mt-5 !tracking-[0.1em]" />
      <p className="italic text-olive text-[15px] mt-3 font-medium">Split with Ease, Share with Peace.</p>
      <div className="absolute bottom-24 w-40 h-1.5 rounded-full bg-white/50 overflow-hidden"><div className="h-full bg-olive rounded-full" style={{ animation: 'bar 1.9s ease-out forwards' }} /></div>
      <style>{`@keyframes bar{from{width:0}to{width:100%}}`}</style>
      <p className="absolute bottom-14 text-[12.5px] text-forest/70">{!authReady || s.session ? 'Đang khôi phục phiên đăng nhập…' : 'Đang khởi động…'}</p>
    </div>
  )
}

export function A02() {
  const { nav } = useApp()
  return (
    <div className="h-full relative overflow-hidden flex flex-col px-6 pt-[72px] pb-10" style={authBg}>
      <div className="absolute -top-24 -right-16 size-72 rounded-full bg-white/45 blur-3xl" />
      <div className="relative flex flex-col items-center text-center anim-up">
        <Logo size={92} />
        <h1 className="text-[27px] font-semibold text-forest mt-5 leading-tight">Chào mừng bạn đến với COFIOS</h1>
        <p className="italic text-olive mt-1.5 text-[14.5px]">Split with Ease, Share with Peace.</p>
      </div>
      <p className="relative text-center text-[14px] text-forest/80 mt-5 leading-relaxed">Quản lý tài chính nhóm minh bạch</p>
      <div className="relative mt-6 space-y-3">
        {[
          { i: <Users size={22} />, t: 'Chi tiêu nhóm', d: 'Chi trước – chia sau. Tự động cấn trừ nợ chéo, thanh toán VietQR.' },
          { i: <Wallet size={22} />, t: 'Quỹ chung', d: 'Đóng quỹ trước – chi quỹ sau. Sổ quỹ công khai, chứng từ rõ ràng.' },
        ].map((x, k) => (
          <div key={x.t} className="glass rounded-[22px] p-4 flex gap-3.5 anim-up" style={{ animationDelay: `${0.12 * (k + 1)}s` }}>
            <span className="size-11 rounded-[15px] bg-olive text-lime grid place-items-center shrink-0">{x.i}</span>
            <div><div className="font-semibold text-forest text-[15px]">{x.t}</div><div className="text-[12.5px] text-muted leading-snug mt-0.5">{x.d}</div></div>
          </div>
        ))}
      </div>
      <div className="relative mt-auto space-y-3">
        <Btn size="lg" full onClick={() => nav.go('A03', { tab: 'login' })}>Đăng nhập</Btn>
        <Btn size="lg" full variant="secondary" onClick={() => nav.go('A03', { tab: 'register' })}>Đăng ký</Btn>
      </div>
    </div>
  )
}

export function A03({ p }: { p?: { tab?: 'login' | 'register' } }) {
  const { act, nav, showToast } = useApp()
  const [tab, setTab] = useState<'login' | 'register'>(p?.tab ?? 'login')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [tried, setTried] = useState(false)
  const [serverError, setServerError] = useState('')
  const [f, setF] = useState({ id: '', pw: '', remember: true, name: '', rid: '', rpw: '', rpw2: '', terms: false })
  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }))
  const e = {
    id: !f.id ? 'Vui lòng nhập email' : !validId(f.id) || !f.id.includes('@') ? 'Email chưa đúng định dạng' : '',
    pw: f.pw.length < 6 ? 'Mật khẩu tối thiểu 6 ký tự' : '',
    name: f.name.trim().split(/\s+/).length < 2 ? 'Vui lòng nhập họ và tên đầy đủ' : '',
    rid: !validId(f.rid) || !f.rid.includes('@') ? 'Email chưa đúng định dạng' : '',
    rpw: f.rpw.length < 8 ? 'Mật khẩu tối thiểu 8 ký tự' : '',
    rpw2: f.rpw2 !== f.rpw || !f.rpw2 ? 'Mật khẩu xác nhận chưa khớp' : '',
    terms: !f.terms ? 'Bạn cần đồng ý điều khoản để tiếp tục' : '',
  }
  const submit = async () => {
    setTried(true)
    setServerError('')
    if (tab === 'login') {
      if (e.id || e.pw) return
      setBusy(true)
      try {
        const profile = await loginWithEmail(f.id, f.pw)
        act.login(f.remember, profile)
        nav.reset('H01')
        showToast(`Đăng nhập thành công. Chào mừng ${profile.name}!`)
      } catch (error) {
        setServerError(error instanceof Error ? error.message : 'Không thể đăng nhập. Vui lòng thử lại.')
      } finally {
        setBusy(false)
      }
    } else {
      if (e.name || e.rid || e.rpw || e.rpw2 || e.terms) return
      setBusy(true)
      try {
        const profile = await registerWithEmail(f.name, f.rid, f.rpw)
        act.login(true, profile)
        nav.reset('H01')
        showToast('Đăng ký thành công. Chào mừng đến với COFIOS!')
      } catch (error) {
        setServerError(error instanceof Error ? error.message : 'Không thể đăng ký. Vui lòng thử lại.')
      } finally {
        setBusy(false)
      }
    }
  }
  const eye = <button type="button" aria-label="Hiện/ẩn mật khẩu" onClick={() => setShow(!show)} className="size-9 grid place-items-center text-muted">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>
  return (
    <Page top={<TopBar title={tab === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'} />} footer={undefined}>
      <div className="flex justify-center mb-5"><Logo size={56} /></div>
      <Segmented value={tab} onChange={(v) => { setTab(v); setTried(false); setServerError('') }} options={[{ value: 'login', label: 'ĐĂNG NHẬP' }, { value: 'register', label: 'ĐĂNG KÝ' }]} />
      <div className="mt-6 space-y-4">
        {tab === 'login' ? (
          <>
            <Field label="Email" error={tried && e.id}><TextInput type="email" value={f.id} onChange={(x) => set('id', x.target.value)} left={<Mail size={18} />} error={tried && !!e.id} placeholder="email@vidu.com" autoComplete="email" /></Field>
            <Field label="Mật khẩu" error={tried && e.pw}><TextInput type={show ? 'text' : 'password'} value={f.pw} onChange={(x) => set('pw', x.target.value)} left={<Lock size={18} />} right={eye} error={tried && !!e.pw} placeholder="Nhập mật khẩu" /></Field>
            <div className="flex items-center justify-between">
              <button className="flex items-center gap-2 text-[13.5px] text-forest font-medium" onClick={() => set('remember', !f.remember)}><Checkbox on={f.remember} />Ghi nhớ đăng nhập</button>
              <button onClick={() => nav.go('A06')} className="text-[13.5px] font-semibold text-olive">Quên mật khẩu?</button>
            </div>
            {serverError && <ErrorState title="Chưa thể đăng nhập" msg={serverError} />}
            <Btn size="lg" full loading={busy} onClick={submit} icon={undefined}>Đăng nhập <ArrowRight size={18} /></Btn>
          </>
        ) : (
          <>
            <Field label="Họ và tên" error={tried && e.name}><TextInput value={f.name} onChange={(x) => set('name', x.target.value)} placeholder="Nguyễn Văn A" error={tried && !!e.name} /></Field>
            <Field label="Email" error={tried && e.rid}><TextInput type="email" value={f.rid} onChange={(x) => set('rid', x.target.value)} left={<Mail size={18} />} placeholder="email@vidu.com" error={tried && !!e.rid} autoComplete="email" /></Field>
            <Field label="Mật khẩu" error={tried && e.rpw} hint="Tối thiểu 8 ký tự"><TextInput type={show ? 'text' : 'password'} value={f.rpw} onChange={(x) => set('rpw', x.target.value)} left={<Lock size={18} />} right={eye} error={tried && !!e.rpw} /></Field>
            <Field label="Xác nhận mật khẩu" error={tried && e.rpw2}><TextInput type={show ? 'text' : 'password'} value={f.rpw2} onChange={(x) => set('rpw2', x.target.value)} left={<Lock size={18} />} error={tried && !!e.rpw2} /></Field>
            <div>
              <button className="flex items-start gap-2.5 text-left text-[13px] text-forest" onClick={() => set('terms', !f.terms)}><Checkbox on={f.terms} /><span className="leading-snug">Tôi đồng ý với <b className="text-olive">Điều khoản sử dụng</b> và <b className="text-olive">Chính sách bảo mật</b> của COFIOS</span></button>
              {tried && e.terms && <div className="text-[12px] text-bad mt-1.5">{e.terms}</div>}
            </div>
            {serverError && <ErrorState title="Chưa thể đăng ký" msg={serverError} />}
            <Btn size="lg" full loading={busy} onClick={submit}>Đăng ký <ArrowRight size={18} /></Btn>
          </>
        )}
      </div>
    </Page>
  )
}

export function OtpInput({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const setAt = (i: number, ch: string) => {
    const arr = value.padEnd(6, ' ').split('')
    arr[i] = ch || ' '
    onChange(arr.join('').replace(/\s+$/, ''))
  }
  return (
    <div className="flex justify-between gap-2" onPaste={(e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6); if (t) { e.preventDefault(); onChange(t); refs.current[Math.min(t.length, 5)]?.focus() } }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <input key={i} ref={(el) => { refs.current[i] = el }} inputMode="numeric" maxLength={1} value={value[i]?.trim() ?? ''} aria-label={`Chữ số ${i + 1}`}
          onChange={(e) => { const ch = e.target.value.replace(/\D/g, ''); setAt(i, ch); if (ch && i < 5) refs.current[i + 1]?.focus() }}
          onKeyDown={(e) => { if (e.key === 'Backspace' && !value[i]?.trim() && i > 0) refs.current[i - 1]?.focus() }}
          className={cx('w-full min-w-0 h-14 rounded-[16px] text-center text-[22px] font-semibold text-forest bg-white/90 border-2 transition focus:border-olive focus:ring-4 focus:ring-nature/30', error ? 'border-bad' : value[i]?.trim() ? 'border-nature' : 'border-line')} />
      ))}
    </div>
  )
}
export function useCountdown(sec: number) {
  const [t, setT] = useState(sec)
  useEffect(() => { if (t <= 0) return; const i = setTimeout(() => setT(t - 1), 1000); return () => clearTimeout(i) }, [t])
  return [t, () => setT(sec)] as const
}

export function A04({ p }: { p?: { id: string; name: string } }) {
  const { nav, showToast } = useApp()
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [left, reset] = useCountdown(30)
  const [busy, setBusy] = useState(false)
  const verify = () => {
    if (code.trim().length < 6) return setErr('Vui lòng nhập đủ 6 chữ số')
    if (code !== '123456') return setErr('Mã OTP không đúng. Hãy kiểm tra lại hoặc yêu cầu gửi lại mã.')
    setBusy(true)
    setTimeout(() => { setBusy(false); nav.go('A05', p) }, 600)
  }
  return (
    <Page top={<TopBar title="Xác thực OTP" />} footer={undefined}>
      <div className="flex flex-col items-center text-center">
        <div className="size-[72px] rounded-[24px] glass grid place-items-center text-olive"><ShieldCheck size={32} /></div>
        <h2 className="text-[20px] font-semibold text-forest mt-4">Nhập mã xác thực</h2>
        <p className="text-[14px] text-muted mt-1.5 leading-relaxed">Chúng tôi đã gửi mã gồm 6 chữ số tới<br /><b className="text-forest">{p?.id || 'tài khoản của bạn'}</b></p>
      </div>
      <div className="mt-7"><OtpInput value={code} onChange={(v) => { setCode(v); setErr('') }} error={!!err} /></div>
      {err && <div className="mt-3"><ErrorState title="Chưa xác thực được" msg={err} /></div>}
      <p className="text-center text-[12.5px] text-muted bg-white/60 rounded-[14px] px-3 py-2 mt-4">Mã OTP demo: <b className="text-forest">123456</b> (mô phỏng, không gửi tin nhắn thật)</p>
      <div className="text-center mt-5 text-[14px] text-muted">
        {left > 0 ? <>Gửi lại mã sau <b className="text-forest num">00:{String(left).padStart(2, '0')}</b></> : <button className="font-semibold text-olive" onClick={() => { reset(); showToast('Đã gửi lại mã OTP (mô phỏng)') }}>Gửi lại mã OTP</button>}
      </div>
      <Btn size="lg" full className="mt-6" loading={busy} onClick={verify}>Xác nhận</Btn>
    </Page>
  )
}

export function A05({ p }: { p?: { id: string; name: string } }) {
  const { act, nav, s, showToast } = useApp()
  const [tone, setTone] = useState(0)
  const [name, setName] = useState(p?.name ?? s.me.name)
  const [display, setDisplay] = useState((p?.name ?? s.me.name).split(' ').slice(-2).join(' '))
  const [org, setOrg] = useState('')
  const [tried, setTried] = useState(false)
  const bad = !name.trim() || !display.trim()
  return (
    <Page top={<TopBar title="Thiết lập hồ sơ" />} footer={undefined}>
      <div className="flex flex-col items-center">
        <div className="relative"><Avatar name={name || 'A'} tone={tone} size={96} /><span className="absolute -bottom-1 -right-1 size-9 rounded-full bg-olive text-white grid place-items-center border-4 border-paper"><Camera size={16} /></span></div>
        <div className="flex gap-2 mt-4">{[0, 1, 2, 3, 4].map((t) => <button key={t} aria-label={`Màu ảnh đại diện ${t + 1}`} onClick={() => setTone(t)} className={cx('rounded-full p-0.5 border-2', tone === t ? 'border-olive' : 'border-transparent')}><Avatar name="A" tone={t} size={30} /></button>)}</div>
      </div>
      <div className="mt-6 space-y-4">
        <Field label="Họ và tên" error={tried && !name.trim() && 'Vui lòng nhập họ tên'} required><TextInput value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Tên hiển thị" hint="Tên bạn bè sẽ nhìn thấy trong nhóm và quỹ" error={tried && !display.trim() && 'Vui lòng nhập tên hiển thị'} required><TextInput value={display} onChange={(e) => setDisplay(e.target.value)} /></Field>
        <Field label="Email / số điện thoại"><TextInput value={p?.id ?? s.me.email} readOnly className="bg-soft text-muted" /></Field>
        <Field label="Trường / đơn vị (không bắt buộc)"><TextInput value={org} onChange={(e) => setOrg(e.target.value)} placeholder="VD: Trường Đại học Ngoại Thương" /></Field>
        <Btn size="lg" full onClick={() => { setTried(true); if (bad) return; act.saveProfile({ name, display, tone, ...(org ? { school: org } : {}) }); act.login(true); nav.reset('H01'); showToast('Hồ sơ đã được thiết lập. Chào mừng đến với COFIOS!') }}>Tiếp tục <ArrowRight size={18} /></Btn>
      </div>
    </Page>
  )
}

export function A06() {
  const { nav, showToast } = useApp()
  const [step, setStep] = useState(0)
  const [id, setId] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const next = async () => {
    setErr('')
    if (!validId(id) || !id.includes('@')) return setErr('Vui lòng nhập email hợp lệ')
    setBusy(true)
    try {
      await sendPasswordReset(id)
      setStep(3)
      showToast('Đã gửi email đặt lại mật khẩu')
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Không thể gửi email đặt lại mật khẩu.')
    } finally {
      setBusy(false)
    }
  }
  const titles = ['Quên mật khẩu', 'Kiểm tra email', 'Mật khẩu mới', 'Đã gửi email']
  return (
    <Page top={<TopBar title={titles[step]} />}>
      {step === 0 && <div className="space-y-4"><p className="text-[14px] text-muted leading-relaxed">Nhập email đã đăng ký. Supabase sẽ gửi liên kết bảo mật để bạn đặt lại mật khẩu.</p><Field label="Email" error={err}><TextInput type="email" value={id} onChange={(e) => setId(e.target.value)} left={<Mail size={18} />} placeholder="email@vidu.com" error={!!err} /></Field>{err && <ErrorState title="Chưa thể gửi email" msg={err} />}<Btn size="lg" full loading={busy} onClick={next}>Gửi liên kết đặt lại</Btn></div>}
      {step === 3 && <div className="flex flex-col items-center text-center pt-10"><SuccessMark /><h2 className="text-[22px] font-semibold text-forest mt-6">Hãy kiểm tra email</h2><p className="text-[14px] text-muted mt-2 leading-relaxed">Liên kết đặt lại mật khẩu đã được gửi tới <b className="text-forest">{id}</b>. Liên kết sẽ hết hạn theo chính sách bảo mật của Supabase.</p><Btn size="lg" full className="mt-8" onClick={() => nav.reset('A03', { tab: 'login' })}>Về trang đăng nhập</Btn></div>}
    </Page>
  )
}
