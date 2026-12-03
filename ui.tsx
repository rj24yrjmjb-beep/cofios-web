import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AlertCircle, Bell, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, FileText, Home, Image as ImageIcon, Inbox, Landmark, Search, Users, Wallet, X } from 'lucide-react'
import logoUrl from '../assets/cofios-logo.png'
import { useApp } from '../store'
import { fmtNum } from '../lib/format'
import type { Role } from '../lib/types'
import { USERS } from '../lib/seed'
import { roleLabel, user as userOf } from '../lib/calc'

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

// ---------------------------------------------------------------- Brand
export function Logo({ size = 40, light = false }: { size?: number; light?: boolean }) {
  // Official COFIOS mark. On dark surfaces it sits on a soft light tile so the green gradient stays legible.
  const mark = <img src={logoUrl} width={size} height={size} alt="COFIOS" draggable={false} style={{ width: size, height: size, objectFit: 'contain' }} />
  if (!light) return mark
  return (
    <span className="grid place-items-center rounded-[28%] bg-gradient-to-b from-white to-lime/90 shadow-[inset_0_1px_0_#fff,0_6px_14px_-8px_rgba(0,0,0,.5)]" style={{ width: size * 1.2, height: size * 1.2 }}>
      <img src={logoUrl} alt="COFIOS" draggable={false} style={{ width: size * 0.86, height: size * 0.86, objectFit: 'contain' }} />
    </span>
  )
}
export const Wordmark = ({ light, className = '' }: { light?: boolean; className?: string }) => (
  <span className={cx('font-logo tracking-[0.14em] leading-none', light ? 'text-lime' : 'text-forest', className)}>COFIOS</span>
)

// ---------------------------------------------------------------- Avatars
const TONES = [
  ['#58744b', '#a0c485'], ['#3e4f2b', '#7fa06a'], ['#4f8a80', '#b9dccf'], ['#7d8f4a', '#d4e0a5'], ['#4f7a5a', '#9fcfa8'], ['#76895f', '#c9dbb5'], ['#5d6f3a', '#b7c98b'],
]
export function Avatar({ id, name, size = 44, tone, kind = 'user', ring }: { id?: string; name?: string; size?: number; tone?: number; kind?: 'user' | 'group' | 'fund'; ring?: boolean }) {
  const { s } = useApp()
  const u = id ? userOf(s, id) : undefined
  const label = name ?? u?.name ?? '?'
  const t = TONES[(tone ?? u?.tone ?? 0) % TONES.length]
  const w = label.trim().split(/\s+/)
  // Initials of the last two given-name words so people sharing a first letter stay distinguishable.
  const initial = (w.length > 1 ? w[w.length - 2][0] + w[w.length - 1][0] : w[0]?.[0] ?? '?').toUpperCase()
  return (
    <span className={cx('shrink-0 grid place-items-center rounded-full text-white font-semibold select-none', ring && 'ring-2 ring-white/70')} style={{ width: size, height: size, background: `linear-gradient(150deg, ${t[1]}, ${t[0]})`, fontSize: size * 0.34, letterSpacing: '0.02em', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), inset 0 -6px 10px -6px rgba(0,0,0,.18)' }}>
      {kind === 'group' ? <Users size={size * 0.46} /> : kind === 'fund' ? <Landmark size={size * 0.46} /> : initial}
    </span>
  )
}
export function AvatarStack({ ids, max = 4, size = 28 }: { ids: string[]; max?: number; size?: number }) {
  return (
    <div className="flex items-center">
      {ids.slice(0, max).map((i, k) => (
        <div key={i} style={{ marginLeft: k ? -size * 0.3 : 0 }}>
          <Avatar id={i} size={size} ring />
        </div>
      ))}
      {ids.length > max && <span className="ml-1.5 text-xs text-muted font-medium">+{ids.length - max}</span>}
    </div>
  )
}

// ---------------------------------------------------------------- Buttons / badges
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'lime' | 'dark'
export function Btn({ children, variant = 'primary', size = 'md', full, icon, loading, className, ...rest }: { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; full?: boolean; icon?: ReactNode; loading?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition active:scale-[0.97] disabled:opacity-45 disabled:active:scale-100 select-none'
  const sizes = { sm: 'h-9 px-3.5 text-[13px] rounded-[12px]', md: 'h-11 px-5 text-[14px] rounded-[16px]', lg: 'h-[52px] px-6 text-[15px] rounded-[18px]' }
  const v: Record<BtnVariant, string> = {
    primary: 'bg-gradient-to-b from-[#66864f] to-olive text-white shadow-[0_8px_18px_-10px_rgba(39,51,33,.75),inset_0_1px_0_rgba(255,255,255,.34)]',
    secondary: 'glass text-forest',
    ghost: 'text-olive hover:bg-soft',
    danger: 'bg-bad text-white shadow-[0_10px_20px_-12px_rgba(180,72,63,.8)]',
    lime: 'bg-lime/80 text-forest shadow-[inset_0_1px_0_rgba(255,255,255,.8)]',
    dark: 'bg-forest text-lime',
  }
  return (
    <button {...rest} disabled={rest.disabled || loading} className={cx(base, sizes[size], v[variant], full && 'w-full', className)}>
      {loading ? <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" /> : icon}
      {children}
    </button>
  )
}
export const IconBtn = ({ children, onClick, dark, label, className, badge }: { children: ReactNode; onClick?: () => void; dark?: boolean; label: string; className?: string; badge?: number }) => (
  <button aria-label={label} onClick={onClick} className={cx('relative size-11 shrink-0 grid place-items-center rounded-full transition active:scale-95', dark ? 'glass-dark text-lime' : 'glass text-forest', className)}>
    {children}
    {!!badge && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-lime text-forest text-[10px] font-semibold grid place-items-center border border-forest/30">{badge}</span>}
  </button>
)
type Tone = 'ok' | 'warn' | 'bad' | 'neutral' | 'brand' | 'dark'
export function Badge({ tone = 'neutral', children, icon, className }: { tone?: Tone; children: ReactNode; icon?: ReactNode; className?: string }) {
  const t: Record<Tone, string> = { ok: 'bg-ok/10 text-ok', warn: 'bg-warn/12 text-warn', bad: 'bg-bad/10 text-bad', neutral: 'bg-[#e6ede0] text-muted', brand: 'bg-olive/12 text-olive', dark: 'bg-forest text-lime' }
  return <span className={cx('inline-flex items-center gap-1 h-[22px] px-2 rounded-full text-[11px] font-semibold whitespace-nowrap', t[tone], className)}>{icon}{children}</span>
}
export const RoleBadge = ({ role }: { role: Role }) => <Badge tone={role === 'treasurer' ? 'dark' : role === 'approver' ? 'brand' : 'neutral'}>{roleLabel[role]}</Badge>

// ---------------------------------------------------------------- Cards
export const Card = ({ children, className, solid, onClick }: { children: ReactNode; className?: string; solid?: boolean; onClick?: () => void }) => {
  return (
    <div onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick()) : undefined} className={cx('rounded-[22px] text-left w-full block', solid ? 'solid' : 'glass', onClick && 'cursor-pointer transition active:scale-[0.985]', className)}>{children}</div>
  )
}
export const SectionTitle = ({ children, action, onAction }: { children: ReactNode; action?: string; onAction?: () => void }) => (
  <div className="flex items-baseline justify-between mb-3 mt-7 first:mt-0 px-0.5">
    <h3 className="text-[17px] font-semibold text-forest tracking-[-0.01em]">{children}</h3>
    {action && <button onClick={onAction} className="text-[14px] font-medium text-olive flex items-center gap-0.5">{action}<ChevronRight size={15} /></button>}
  </div>
)
export const Divider = () => <div className="h-px bg-line" />
export const ModuleTag = ({ m }: { m: 'spend' | 'fund' }) => <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-muted"><i className="size-1.5 rounded-full" style={{ background: m === 'spend' ? '#a0c485' : '#3e4f2b' }} />{m === 'spend' ? 'Chi tiêu nhóm' : 'Quỹ chung'}</span>

// ---------------------------------------------------------------- Forms
export function Field({ label, hint, error, children, required }: { label?: string; hint?: string; error?: string | false; children: ReactNode; required?: boolean }) {
  return (
    <label className="block">
      {label && <span className="block text-[13px] font-semibold text-forest mb-1.5">{label}{required && <span className="text-bad"> *</span>}</span>}
      {children}
      {error ? <span className="flex items-center gap-1 text-[12px] text-bad mt-1.5"><AlertCircle size={13} />{error}</span> : hint ? <span className="block text-[12px] text-muted mt-1.5">{hint}</span> : null}
    </label>
  )
}
const inputCls = (err?: boolean) => cx('w-full h-12 px-4 rounded-[15px] bg-white/85 border text-[15px] text-ink transition focus:border-olive focus:ring-4 focus:ring-nature/25', err ? 'border-bad/60' : 'border-line')
export const TextInput = ({ error, left, right, ...p }: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean; left?: ReactNode; right?: ReactNode }) => (
  <div className="relative">
    {left && <span className="absolute z-10 pointer-events-none left-4 top-1/2 -translate-y-1/2 text-muted">{left}</span>}
    <input {...p} className={cx(inputCls(error), !!left && 'pl-11', !!right && 'pr-12', p.className)} />
    {right && <span className="absolute right-3 top-1/2 -translate-y-1/2">{right}</span>}
  </div>
)
export const TextArea = ({ error, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) => <textarea rows={3} {...p} className={cx(inputCls(error), 'h-auto py-3 resize-none', p.className)} />
export function AmountInput({ value, onChange, error, big, placeholder = '0' }: { value: number; onChange: (n: number) => void; error?: boolean; big?: boolean; placeholder?: string }) {
  return (
    <div className="relative">
      <input
        inputMode="numeric"
        value={value ? fmtNum(value) : ''}
        placeholder={placeholder}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 11)) || 0)}
        className={cx(inputCls(error), 'num font-semibold pr-10', big ? 'h-16 text-[28px] text-forest' : 'text-[16px]')}
      />
      <span className={cx('absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-muted', big ? 'text-xl' : 'text-[15px]')}>đ</span>
    </div>
  )
}
export const SelectBox = ({ value, onChange, options, className }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; className?: string }) => (
  <div className="relative">
    <select value={value} onChange={(e) => onChange(e.target.value)} className={cx(inputCls(), 'appearance-none pr-10 font-medium', className)}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    <ChevronDown size={18} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
  </div>
)
export function SearchField({ value, onChange, placeholder = 'Tìm kiếm' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Search size={18} className="absolute z-10 pointer-events-none left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full h-12 pl-11 pr-10 rounded-[16px] glass text-[15px]" />
      {value && <button aria-label="Xóa" onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 size-6 grid place-items-center rounded-full bg-soft text-muted"><X size={14} /></button>}
    </div>
  )
}
export function Chips<T extends string>({ options, value, onChange, scroll = true }: { options: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; scroll?: boolean }) {
  return (
    <div className={cx('flex gap-2', scroll ? 'overflow-x-auto -mx-5 px-5 pb-1' : 'flex-wrap')}>
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={cx('h-9 px-4 rounded-full text-[13px] font-semibold whitespace-nowrap transition shrink-0', value === o.value ? 'bg-olive text-white shadow-[0_6px_14px_-8px_rgba(62,79,43,.8)]' : 'glass text-forest')}>
          {o.label}{o.count !== undefined && <span className={cx('ml-1.5 text-[11px]', value === o.value ? 'text-lime' : 'text-muted')}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex p-[3px] rounded-[14px] bg-[#e3eadc]" role="tablist">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)} className={cx('flex-1 h-9 rounded-[11px] text-[13px] px-1 whitespace-nowrap font-semibold transition', value === o.value ? 'bg-white text-forest shadow-[0_2px_8px_-2px_rgba(39,51,33,.25)]' : 'text-muted')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}
export const Toggle = ({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) => (
  <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative w-[50px] h-[30px] rounded-full transition shrink-0', on ? 'bg-olive' : 'bg-[#cfd9c7]')}>
    <span className={cx('absolute top-[3px] size-6 rounded-full bg-white shadow transition-all', on ? 'left-[23px]' : 'left-[3px]')} />
  </button>
)
export const Checkbox = ({ on, onChange }: { on: boolean; onChange?: (v: boolean) => void }) => (
  <span onClick={onChange ? () => onChange(!on) : undefined} className={cx('size-6 shrink-0 rounded-[8px] grid place-items-center border-2 transition', on ? 'bg-olive border-olive text-white' : 'bg-white border-[#c3d1b8]')}>{on && <Check size={15} strokeWidth={3} />}</span>
)

// ---------------------------------------------------------------- Layout
export function Hero({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('hero-bg relative text-white rounded-b-[30px] pt-[52px] px-5 pb-5 overflow-hidden shrink-0 z-10 shadow-[0_20px_36px_-24px_rgba(39,51,33,.85)]', className)}>
      <div className="absolute inset-x-0 top-0 h-[120px] bg-gradient-to-b from-white/[0.1] to-transparent pointer-events-none" />
      <div className="absolute inset-x-6 bottom-0 h-px bg-gradient-to-r from-transparent via-lime/40 to-transparent" />
      <div className="relative">{children}</div>
    </div>
  )
}
export function HeroBar({ title, sub, back = true, right, onBack }: { title?: ReactNode; sub?: ReactNode; back?: boolean; right?: ReactNode; onBack?: () => void }) {
  const { nav } = useApp()
  return (
    <div className="flex items-center gap-3">
      {back && <IconBtn dark label="Quay lại" onClick={onBack ?? nav.back}><ChevronLeft size={22} /></IconBtn>}
      <div className="min-w-0 flex-1">
        <div className="text-[17px] font-semibold text-lime truncate leading-tight">{title}</div>
        {sub && <div className="text-[12.5px] text-white/70 truncate mt-0.5">{sub}</div>}
      </div>
      <div className="flex gap-2">{right}</div>
    </div>
  )
}
/** Brand row used on the three primary destinations: logo, bell and avatar. */
export function BrandBar({ back }: { back?: boolean }) {
  const { s, nav, stack } = useApp()
  const unread = s.notifs.filter((n) => !n.read).length
  const goBack = () => (stack.length > 1 ? nav.back() : nav.reset('H01'))
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2.5 -ml-1">
        {back && <IconBtn dark label="Quay lại" onClick={goBack}><ChevronLeft size={22} /></IconBtn>}
        <button onClick={() => nav.reset('H01')} className="flex items-center gap-2" aria-label="COFIOS">
          <Logo size={30} light />
          <Wordmark light className="text-[20px]" />
        </button>
      </div>
      <div className="flex gap-2">
        <IconBtn dark label="Thông báo" badge={unread || undefined} onClick={() => nav.go('E01')}><Bell size={20} /></IconBtn>
        <button aria-label="Hồ sơ" onClick={() => nav.go('F01')} className="rounded-full active:scale-95 transition"><Avatar id="u0" size={44} tone={s.me.tone} ring /></button>
      </div>
    </div>
  )
}
export function TopBar({ title, right, onBack, back = true }: { title: ReactNode; right?: ReactNode; onBack?: () => void; back?: boolean }) {
  const { nav } = useApp()
  return (
    <div className="shrink-0 pt-[52px] pb-2 px-4 grid grid-cols-[56px_1fr_56px] items-center z-10">
      <div>{back && <IconBtn label="Quay lại" onClick={onBack ?? nav.back}><ChevronLeft size={22} /></IconBtn>}</div>
      <h1 className="text-[17px] font-semibold text-forest truncate text-center tracking-[-0.01em]">{title}</h1>
      <div className="flex justify-end gap-2">{right}</div>
    </div>
  )
}
export function Page({ top, children, footer, bg = true, pad = true }: { top?: ReactNode; children: ReactNode; footer?: ReactNode; bg?: boolean; pad?: boolean }) {
  return (
    <div className={cx('h-full flex flex-col', bg && 'screen-bg')}>
      {top}
      <div className={cx('flex-1 min-h-0 overflow-y-auto overscroll-contain', pad && 'px-5 pt-4 pb-[calc(2rem+var(--nav,0px))]')}>{children}</div>
      {footer}
    </div>
  )
}
export const Footer = ({ children }: { children: ReactNode }) => (
  <div className="shrink-0 px-5 pt-3 pb-7 bg-white/70 backdrop-blur-2xl backdrop-saturate-150 border-t border-white/70 flex flex-col gap-2 z-10">{children}</div>
)
export function BottomNav({ active }: { active: 'spend' | 'home' | 'fund' | null }) {
  const { nav, s } = useApp()
  const pending = s.settlements.filter((t) => t.status === 'pending' && t.to === s.meId).length
  const idx = active === 'spend' ? 0 : active === 'home' ? 1 : active === 'fund' ? 2 : -1
  const items: { key: 'spend' | 'home' | 'fund'; label: string; icon: ReactNode; to: string }[] = [
    { key: 'spend', label: 'Chi tiêu nhóm', icon: <Users size={22} />, to: 'C01' },
    { key: 'home', label: 'Trang chủ', icon: <Home size={23} />, to: 'H01' },
    { key: 'fund', label: 'Quỹ chung', icon: <Wallet size={22} />, to: 'D01' },
  ]
  return (
    <nav aria-label="Điều hướng chính" className="absolute z-20 left-4 right-4 bottom-[22px] h-[64px] rounded-full glass !bg-white/60 flex p-1 shadow-[0_18px_40px_-16px_rgba(39,51,33,.5)]">
      {idx >= 0 && <span className="absolute top-1 bottom-1 rounded-full bg-gradient-to-b from-white to-white/70 shadow-[0_4px_14px_-6px_rgba(39,51,33,.45),inset_0_1px_0_#fff] transition-all duration-300 ease-out" style={{ left: `calc(${idx} * (100% - 8px) / 3 + 4px)`, width: 'calc((100% - 8px) / 3)' }} />}
      {items.map((it) => (
        <button key={it.key} onClick={() => nav.reset(it.to)} aria-current={active === it.key ? 'page' : undefined} aria-label={it.label} className={cx('relative flex-1 flex flex-col items-center justify-center gap-0.5 rounded-full transition-colors', active === it.key ? 'text-olive' : 'text-muted')}>
          <span className="relative">{it.icon}{it.key === 'spend' && pending > 0 && <span className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-bad border-2 border-white" />}</span>
          <span className={cx('text-[11px] leading-none', active === it.key ? 'font-semibold text-forest' : 'font-medium')}>{it.label}</span>
        </button>
      ))}
    </nav>
  )
}
// ---------------------------------------------------------------- Overlays
export function SheetView() {
  const { sheet, setSheet } = useApp()
  if (!sheet) return null
  return (
    <div className="absolute inset-0 z-[60] flex flex-col justify-end" style={{ animation: 'fade .2s' }}>
      <button aria-label="Đóng" className="absolute inset-0 bg-[#1d2a15]/50 backdrop-blur-[2px]" onClick={() => setSheet(null)} />
      <div className={cx('relative bg-[#f8fbf5]/90 backdrop-blur-3xl backdrop-saturate-150 rounded-t-[32px] pt-3 px-5 pb-8 shadow-[0_-20px_50px_-20px_rgba(0,0,0,.5)] overflow-y-auto', sheet.tall ? 'max-h-[88%]' : 'max-h-[82%]')} style={{ animation: 'sheet-up .28s cubic-bezier(.2,.8,.2,1)' }}>
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#cdd9c4]" />
        {sheet.title && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[19px] font-semibold text-forest">{sheet.title}</h3>
            <button aria-label="Đóng" onClick={() => setSheet(null)} className="size-9 rounded-full bg-soft grid place-items-center text-forest"><X size={18} /></button>
          </div>
        )}
        {sheet.body}
      </div>
    </div>
  )
}
export function DialogView() {
  const { dialog, setDialog } = useApp()
  if (!dialog) return null
  const close = () => setDialog(null)
  return (
    <div className="absolute inset-0 z-[70] grid place-items-center px-7" style={{ animation: 'fade .18s' }}>
      <button aria-label="Đóng" className="absolute inset-0 bg-[#1d2a15]/55 backdrop-blur-[3px]" onClick={close} />
      <div role="dialog" aria-modal className="relative w-full rounded-[28px] bg-white/90 backdrop-blur-2xl p-6 shadow-2xl anim-pop">
        <h3 className="text-[18px] font-semibold text-forest mb-2">{dialog.title}</h3>
        <div className="text-[14px] text-muted leading-relaxed mb-5">{dialog.msg}</div>
        <div className="flex gap-3">
          {!dialog.hideCancel && <Btn variant="secondary" full onClick={close}>{dialog.cancelLabel ?? 'Hủy'}</Btn>}
          <Btn variant={dialog.tone === 'danger' ? 'danger' : 'primary'} full onClick={() => { close(); dialog.onConfirm?.() }}>{dialog.confirmLabel ?? 'Xác nhận'}</Btn>
        </div>
      </div>
    </div>
  )
}
export function ToastView() {
  const { toast } = useApp()
  if (!toast) return null
  const c = toast.tone === 'bad' ? 'bg-bad text-white' : 'bg-forest text-lime'
  return (
    <div key={toast.k} className="absolute left-5 right-5 top-14 z-[80] anim-up pointer-events-none">
      <div className={cx('flex items-center gap-3 px-4 py-3 rounded-[18px] shadow-[0_18px_30px_-12px_rgba(0,0,0,.5)]', c)}>
        {toast.tone === 'bad' ? <AlertCircle size={20} /> : <CircleCheck size={20} />}
        <span className="text-[13.5px] font-medium leading-snug">{toast.msg}</span>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- States
export const EmptyState = ({ icon, title, msg, action, onAction }: { icon?: ReactNode; title: string; msg: string; action?: string; onAction?: () => void }) => (
  <div className="flex flex-col items-center text-center px-6 py-9">
    <div className="size-16 rounded-[22px] bg-[#e6ede0] grid place-items-center text-olive mb-4">{icon ?? <Inbox size={28} />}</div>
    <div className="text-[16px] font-semibold text-forest">{title}</div>
    <p className="text-[13.5px] text-muted mt-1.5 mb-4 leading-relaxed">{msg}</p>
    {action && <Btn size="sm" onClick={onAction}>{action}</Btn>}
  </div>
)
export const ErrorState = ({ title, msg, action, onAction }: { title: string; msg: string; action?: string; onAction?: () => void }) => (
  <div className="rounded-[20px] bg-bad-bg border border-bad/20 p-4 flex gap-3">
    <AlertCircle className="text-bad shrink-0 mt-0.5" size={20} />
    <div className="flex-1">
      <div className="text-[14px] font-semibold text-bad">{title}</div>
      <p className="text-[13px] text-bad/80 mt-0.5 leading-snug">{msg}</p>
      {action && <button onClick={onAction} className="mt-2 text-[13px] font-semibold text-bad underline">{action}</button>}
    </div>
  </div>
)
export const SuccessMark = ({ size = 84 }: { size?: number }) => (
  <div className="anim-pop rounded-full grid place-items-center text-lime bg-gradient-to-br from-olive to-forest shadow-[0_18px_30px_-12px_rgba(62,79,43,.8)]" style={{ width: size, height: size }}>
    <Check size={size * 0.5} strokeWidth={3} />
  </div>
)
export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy>
      {Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-[72px] rounded-[20px]" />)}
    </div>
  )
}
export function useLoading(ms = 450, dep?: unknown) {
  const [l, setL] = useState(true)
  useEffect(() => {
    setL(true)
    const t = setTimeout(() => setL(false), ms)
    return () => clearTimeout(t)
  }, [dep, ms])
  return l
}
/** Marks UI that simulates the other party in a flow; never part of a production experience. */
export const SimBox = ({ children, label }: { children: ReactNode; label: string }) => (
  <div className="glass rounded-[20px] p-4">
    <div className="flex items-center gap-1.5 text-[12px] font-semibold text-olive mb-1"><span className="size-1.5 rounded-full bg-nature" />Giả lập phía đối tác</div>
    <div className="text-[12.5px] text-muted mb-3 leading-snug">{label}</div>
    {children}
  </div>
)
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-start">
      {steps.map((st, i) => (
        <div key={st} className="flex-1 flex flex-col items-center relative">
          {i > 0 && <span className={cx('absolute top-[13px] right-1/2 w-full h-0.5', i <= current ? 'bg-olive' : 'bg-line')} />}
          <span className={cx('relative z-10 size-7 rounded-full grid place-items-center text-[12px] font-semibold border-2', i < current ? 'bg-olive border-olive text-white' : i === current ? 'bg-lime border-olive text-forest' : 'bg-white border-line text-muted')}>{i < current ? <Check size={14} strokeWidth={3} /> : i + 1}</span>
          <span className={cx('text-[11.5px] font-semibold mt-1.5 text-center px-1', i <= current ? 'text-forest' : 'text-muted')}>{st}</span>
        </div>
      ))}
    </div>
  )
}
export const Row = ({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) => {
  const C: any = onClick ? 'button' : 'div'
  return <C onClick={onClick} className={cx('w-full text-left flex items-center gap-3 py-3.5', onClick && 'active:opacity-70', className)}>{children}</C>
}
export const KV = ({ k, v, strong }: { k: string; v: ReactNode; strong?: boolean }) => (
  <div className="flex items-start justify-between gap-4 py-2.5">
    <span className="text-[13px] text-muted shrink-0">{k}</span>
    <span className={cx('text-[13.5px] text-right text-ink', strong ? 'font-semibold' : 'font-medium')}>{v}</span>
  </div>
)

// ---------------------------------------------------------------- Receipt + QR
export function ReceiptThumb({ r, onOpen, onRemove }: { r: { name: string; amount?: number }; onOpen?: () => void; onRemove?: () => void }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-[18px] bg-white/85 border border-line">
      <button onClick={onOpen} className="size-14 rounded-[14px] bg-[#fbfaf3] border border-line grid place-items-center overflow-hidden shrink-0" aria-label="Xem chứng từ">
        <MiniReceipt />
      </button>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] font-semibold text-forest truncate">{r.name}</div>
        <div className="text-[12px] text-muted">Ảnh chứng từ · bấm để xem</div>
      </div>
      {onRemove ? <button aria-label="Gỡ ảnh" onClick={onRemove} className="size-9 grid place-items-center rounded-full bg-soft text-muted"><X size={16} /></button> : <ChevronRight size={18} className="text-muted" />}
    </div>
  )
}
const MiniReceipt = () => (
  <svg width="34" height="40" viewBox="0 0 34 40"><path d="M4 2h26v36l-4-3-4 3-5-3-5 3-4-3-4 3Z" fill="#fff" stroke="#cfd9c7" /><g stroke="#a0c485" strokeWidth="2" strokeLinecap="round"><path d="M9 10h16M9 16h16M9 22h10" /></g></svg>
)
export function ReceiptView({ r, title }: { r: { name: string; amount?: number }; title?: string }) {
  const rows = ['Mặt hàng 1', 'Mặt hàng 2', 'Mặt hàng 3']
  return (
    <div className="rounded-[20px] bg-[#fdfcf6] border border-[#e9e6d4] p-5 shadow-inner" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent 0 27px,rgba(160,196,133,.1) 27px 28px)' }}>
      <div className="text-center font-semibold text-forest tracking-widest text-[13px]">HÓA ĐƠN BÁN HÀNG</div>
      <div className="text-center text-[11.5px] text-muted mb-3">{title ?? 'Chứng từ tải lên'} · {r.name}</div>
      <div className="border-t border-dashed border-[#cfcab0] pt-3 space-y-2">
        {rows.map((x, i) => (
          <div key={x} className="flex justify-between text-[12.5px] text-ink/80"><span>{x}</span><span className="num">{r.amount ? fmtNum(Math.round((r.amount * [0.5, 0.3, 0.2][i]) / 1000) * 1000) : '—'}</span></div>
        ))}
      </div>
      <div className="border-t border-dashed border-[#cfcab0] mt-3 pt-3 flex justify-between font-semibold text-forest text-[14px]"><span>TỔNG CỘNG</span><span className="num">{r.amount ? fmtNum(r.amount) : '—'}đ</span></div>
      <div className="text-center text-[11px] text-muted mt-4">Hình ảnh minh họa chứng từ trong bản prototype</div>
    </div>
  )
}
/** Deterministic QR-looking placeholder. It is visibly labelled as a simulation. */
export function FakeQR({ seed, size = 220 }: { seed: string; size?: number }) {
  const N = 29
  const cells = useMemo(() => {
    let h = 2166136261
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)), ((h >>> 0) % 1000) / 1000)
    const out: [number, number][] = []
    const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x > N - 9 && y < 8) || (x < 8 && y > N - 9)
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!inFinder(x, y) && !(x > 11 && x < 17 && y > 11 && y < 17) && rnd() > 0.52) out.push([x, y])
    return out
  }, [seed])
  const finder = (x: number, y: number) => (
    <g key={`${x}${y}`} transform={`translate(${x} ${y})`}><rect width="7" height="7" rx="1.4" fill="#273321" /><rect x="1" y="1" width="5" height="5" rx="1" fill="#fff" /><rect x="2" y="2" width="3" height="3" rx=".7" fill="#273321" /></g>
  )
  return (
    <svg width={size} height={size} viewBox={`-1 -1 ${N + 2} ${N + 2}`} role="img" aria-label="Mã QR mô phỏng">
      <rect x="-1" y="-1" width={N + 2} height={N + 2} fill="#fff" />
      {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="#273321" />)}
      {finder(0, 0)}{finder(N - 7, 0)}{finder(0, N - 7)}
      <rect x="12" y="12" width="5" height="5" rx="1.2" fill="#58744b" />
      <path d="M14.5 13.4l.6 1.4 1.5.1-1.2.9.4 1.4-1.3-.8-1.3.8.4-1.4-1.2-.9 1.5-.1Z" fill="#dcffbf" />
    </svg>
  )
}

export const ChevRight = () => <ChevronRight size={18} className="text-muted shrink-0" />
export { USERS, FileText, ImageIcon }
