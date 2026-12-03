import { useEffect, useState } from 'react'
import { Bell, Check, CheckCheck, Clock, CreditCard, FileCheck2, Mail, Plus, Receipt as ReceiptIcon, UserPlus, Users, Vault, X } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Chips, EmptyState, Field, KV, Page, SearchField, SectionTitle, Segmented, TextInput, TopBar, IconBtn, cx } from '../components/ui'
import { myNet, user } from '../lib/calc'
import { ago, fmt, fmtDateTime } from '../lib/format'
import type { NotifCat } from '../lib/types'
import { backend } from '../lib/api'
import { DebtBadge, NetText } from './spend-shared'

const catMeta: Record<NotifCat, { label: string; icon: React.ReactNode }> = {
  spend: { label: 'Chi tiêu nhóm', icon: <Users size={19} /> }, fund: { label: 'Quỹ chung', icon: <Vault size={19} /> }, payment: { label: 'Thanh toán', icon: <CreditCard size={19} /> }, approval: { label: 'Phê duyệt', icon: <FileCheck2 size={19} /> }, invite: { label: 'Lời mời', icon: <Mail size={19} /> },
}

export function E01() {
  const { s, nav, act } = useApp()
  const [c, setC] = useState<'all' | NotifCat>('all')
  const list = s.notifs.filter((n) => c === 'all' || n.cat === c).sort((a, b) => b.at.localeCompare(a.at))
  const unread = (k: 'all' | NotifCat) => s.notifs.filter((n) => !n.read && (k === 'all' || n.cat === k)).length
  const opts = [{ value: 'all' as const, label: 'Tất cả' }, ...(Object.keys(catMeta) as NotifCat[]).map((k) => ({ value: k, label: catMeta[k].label }))].map((o) => ({ ...o, count: unread(o.value) || undefined }))
  return (
    <Page top={<TopBar title="Thông báo" right={<IconBtn label="Đánh dấu đã đọc tất cả" onClick={act.markAllRead}><CheckCheck size={20} /></IconBtn>} />}>
      <Chips value={c} onChange={setC} options={opts} />
      <div className="mt-4 space-y-3">
        {list.map((n) => (
          <Card key={n.id} className={cx('p-3.5 relative', !n.read && '!bg-white')}>
            <button className="w-full flex gap-3 text-left" onClick={() => { act.markRead(n.id); nav.go(n.to.screen, n.to.p) }}>
              <span className={cx('size-11 rounded-[15px] grid place-items-center shrink-0', n.read ? 'bg-soft text-olive' : 'bg-olive text-lime')}>{catMeta[n.cat].icon}</span>
              <div className="flex-1 min-w-0"><div className="flex items-center gap-1.5">{!n.read && <i className="size-2 rounded-full bg-bad shrink-0" />}<div className={cx('text-[14px] text-forest leading-snug', !n.read ? 'font-semibold' : 'font-semibold')}>{n.title}</div></div><p className="text-[12.5px] text-muted mt-0.5 line-clamp-2 leading-snug">{n.msg}</p><div className="text-[11.5px] text-muted mt-1.5">{catMeta[n.cat].label} · {ago(n.at)}</div></div>
            </button>
            <button onClick={() => { act.markRead(n.id); nav.go('E02', { id: n.id }) }} className="absolute right-3.5 bottom-3 text-[12px] font-semibold text-olive">Chi tiết</button>
          </Card>
        ))}
        {!list.length && <EmptyState icon={<Bell size={30} />} title="Chưa có thông báo" msg="Thông báo về chi tiêu nhóm, quỹ chung và lời mời sẽ xuất hiện ở đây." />}
      </div>
    </Page>
  )
}

export function E02({ p }: { p: { id: string } }) {
  const { s, nav } = useApp()
  const n = s.notifs.find((x) => x.id === p.id)
  if (!n) return <Page top={<TopBar title="Chi tiết thông báo" />}><EmptyState title="Không tìm thấy thông báo" msg="Thông báo có thể đã bị xóa." /></Page>
  return (
    <Page top={<TopBar title="Chi tiết thông báo" />}>
      <Card solid className="p-5">
        <div className="flex items-center gap-3"><span className="size-12 rounded-[16px] bg-olive text-lime grid place-items-center">{catMeta[n.cat].icon}</span><Badge tone="brand">{catMeta[n.cat].label}</Badge></div>
        <h2 className="text-[19px] font-semibold text-forest mt-4 leading-snug">{n.title}</h2>
        <p className="text-[14.5px] text-ink/85 mt-3 leading-relaxed">{n.msg}</p>
      </Card>
      <Card className="px-4 mt-4 divide-y divide-line">
        {n.fromId && <div className="flex items-center gap-3 py-3"><Avatar id={n.fromId} size={40} /><div><div className="text-[12px] text-muted">Người gửi / liên quan</div><div className="font-semibold text-forest">{user(s, n.fromId).name}</div></div></div>}
        <KV k="Thời gian" v={fmtDateTime(n.at)} /><KV k="Liên quan" v={n.related} /><KV k="Trạng thái" v={<Badge tone={n.read ? 'neutral' : 'warn'}>{n.read ? 'Đã đọc' : 'Chưa đọc'}</Badge>} />
      </Card>
      <Btn size="lg" full className="mt-5" onClick={() => nav.go(n.to.screen, n.to.p)}>{n.cta}</Btn>
    </Page>
  )
}

export function E03() {
  const { s, nav, act, setSheet, showToast, refreshData } = useApp()
  const [q, setQ] = useState('')
  const list = s.friends.filter((f) => user(s, f).name.toLowerCase().includes(q.toLowerCase()))
  const Add = () => {
    const [v, setV] = useState('')
    const [err, setErr] = useState('')
    const [found, setFound] = useState<any[]>([])
    useEffect(() => {
      if (s.meId === 'u0' || v.trim().length < 3) return setFound([])
      const timer = setTimeout(() => void backend.searchUsers(v.trim()).then(setFound).catch(() => setFound([])), 350)
      return () => clearTimeout(timer)
    }, [v])
    const sug = s.meId === 'u0'
      ? Object.values(s.customUsers).filter((u) => !s.friends.includes(u.id) && u.id !== s.meId)
      : found.map((u) => ({ id: u.id, name: u.full_name, short: u.display_name || u.full_name, email: u.email }))
    const send = async (id: string, label: string) => {
      try {
        await backend.sendFriendRequest(id)
        await refreshData()
        setSheet(null)
        showToast(`Đã gửi lời mời kết bạn tới ${label}`)
      } catch (error) {
        setErr(error instanceof Error ? error.message : 'Không thể gửi lời mời.')
      }
    }
    return (
      <div className="space-y-4">
        <Field label="Email" error={err}><TextInput type="email" value={v} onChange={(e) => { setV(e.target.value); setErr('') }} placeholder="email@vidu.com" error={!!err} /></Field>
        {sug.length > 0 && <div><div className="text-[13px] font-semibold text-forest mb-1">Kết quả</div>{sug.map((u) => <div key={u.id} className="flex items-center gap-3 py-2"><Avatar id={u.id} size={40} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14px] truncate">{u.name}</div>{u.email && <div className="text-[12px] text-muted truncate">{u.email}</div>}</div><Btn size="sm" variant="lime" onClick={() => s.meId === 'u0' ? (act.addFriendDirect(u.id), setSheet(null), showToast(`Đã gửi lời mời kết bạn tới ${u.short}`)) : void send(u.id, u.short)}>Kết bạn</Btn></div>)}</div>}
        {v.trim().length >= 3 && !sug.length && <p className="text-[13px] text-muted text-center py-2">Không tìm thấy tài khoản phù hợp.</p>}
      </div>
    )
  }
  return (
    <Page top={<TopBar title="Bạn bè" right={<IconBtn label="Thêm bạn" onClick={() => setSheet({ title: 'Thêm bạn', body: <Add /> })}><UserPlus size={20} /></IconBtn>} />}>
      <SearchField value={q} onChange={setQ} placeholder="Tìm bạn bè" />
      {(s.friendIn.length > 0 || s.friendOut.length > 0) && <>
        <SectionTitle>Lời mời kết bạn</SectionTitle>
        <div className="space-y-3">
          {s.friendIn.map((id) => <Card key={id} className="p-3.5 flex items-center gap-3"><Avatar id={id} size={44} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{user(s, id).name}</div><div className="text-[12px] text-muted">Muốn kết bạn với bạn</div></div><button aria-label="Từ chối" onClick={async () => { try { await act.declineFriend(id); showToast('Đã từ chối lời mời') } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể xử lý lời mời.', 'bad') } }} className="size-10 rounded-full bg-soft grid place-items-center text-muted"><X size={18} /></button><button aria-label="Chấp nhận" onClick={async () => { try { await act.acceptFriend(id); showToast(`Bạn và ${user(s, id).short} đã là bạn bè`) } catch (error) { showToast(error instanceof Error ? error.message : 'Không thể xử lý lời mời.', 'bad') } }} className="size-10 rounded-full bg-olive grid place-items-center text-white"><Check size={18} /></button></Card>)}
          {s.friendOut.map((o) => <Card key={o.name + o.at} className="p-3.5 flex items-center gap-3"><Avatar name={o.name} size={44} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{o.name}</div><div className="text-[12px] text-muted">Đã gửi lời mời · {ago(o.at)}</div></div><Badge tone="warn" icon={<Clock size={12} />}>Chờ phản hồi</Badge></Card>)}
        </div>
      </>}
      <SectionTitle>Danh sách bạn bè ({list.length})</SectionTitle>
      <div className="space-y-3">
        {list.map((f) => { const net = myNet(s, `f:${f}`); return <Card key={f} onClick={() => nav.go('C02', { friend: f })} className="p-3.5 flex items-center gap-3"><Avatar id={f} size={46} /><div className="flex-1 min-w-0"><div className="font-semibold text-forest text-[14.5px] truncate">{user(s, f).name}</div><div className="text-[12px] text-muted">{user(s, f).phone}</div></div><div className="text-right flex flex-col items-end gap-1"><NetText net={net} /><DebtBadge net={net} /></div></Card> })}
        {!list.length && <EmptyState title="Không tìm thấy bạn bè" msg="Thêm bạn mới để cùng chia chi tiêu." action="Thêm bạn" onAction={() => setSheet({ title: 'Thêm bạn', body: <Add /> })} />}
      </div>
    </Page>
  )
}

export function E04() {
  const { s, nav, act, showToast } = useApp()
  const [t, setT] = useState<'all' | 'group' | 'fund'>('all')
  const list = s.invites.filter((i) => t === 'all' || i.type === t)
  return (
    <Page top={<TopBar title="Lời mời tham gia" />}>
      <Segmented value={t} onChange={setT} options={[{ value: 'all', label: 'Tất cả' }, { value: 'group', label: 'Nhóm' }, { value: 'fund', label: 'Quỹ' }]} />
      <div className="mt-5 space-y-3">
        {list.map((i) => (
          <Card key={i.id} solid className="p-4">
            <div className="flex items-center gap-3"><Avatar kind={i.type === 'group' ? 'group' : 'fund'} name={i.name} tone={i.type === 'group' ? 2 : 3} size={50} /><div className="flex-1 min-w-0"><Badge tone={i.type === 'group' ? 'brand' : 'dark'}>{i.type === 'group' ? 'Nhóm chi tiêu' : 'Quỹ chung'}</Badge><div className="font-semibold text-forest text-[15.5px] mt-1 truncate">{i.name}</div></div></div>
            <p className="text-[13px] text-muted mt-2.5 leading-snug">{i.desc}</p>
            <div className="flex items-center gap-2 mt-2.5 text-[12.5px] text-muted"><Avatar id={i.fromId} size={24} />Mời bởi <b className="text-forest">{user(s, i.fromId).name}</b> · {ago(i.at)}</div>
            {i.status === 'pending' ? (
              <div className="grid grid-cols-2 gap-3 mt-4"><Btn variant="secondary" onClick={() => { act.declineInvite(i.id); showToast('Đã từ chối lời mời') }}>Từ chối</Btn><Btn onClick={() => { const r = act.acceptInvite(i.id); if (!r) return; showToast(`Đã tham gia ${i.name}`); r.type === 'group' ? nav.setStack([{ id: 'C01' }, { id: 'C03', p: { id: r.targetId } }]) : nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: r.targetId } }]) }}>Chấp nhận</Btn></div>
            ) : i.status === 'accepted' ? <Btn full variant="lime" className="mt-4" onClick={() => (i.type === 'group' ? nav.setStack([{ id: 'C01' }, { id: 'C03', p: { id: i.targetId } }]) : nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: i.targetId } }]))}>Đã tham gia · Mở {i.type === 'group' ? 'nhóm' : 'quỹ'}</Btn> : <div className="mt-4"><Badge tone="neutral">Đã từ chối</Badge></div>}
          </Card>
        ))}
        {!list.length && <EmptyState icon={<Mail size={30} />} title="Không có lời mời" msg="Khi bạn bè mời vào nhóm hoặc quỹ, lời mời sẽ hiện tại đây." />}
      </div>
    </Page>
  )
}
export { Plus, ReceiptIcon }
