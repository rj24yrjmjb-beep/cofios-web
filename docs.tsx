import { useState } from 'react'
import { ArrowRight, Bell, Inbox, Lock, Play, Plus } from 'lucide-react'
import { Avatar, Badge, Btn, Card, Chips, ErrorState, EmptyState, Field, Logo, ReceiptThumb, RoleBadge, SearchField, Segmented, Skeleton, SuccessMark, TextInput, Toggle, Wordmark, AmountInput, FakeQR, cx, ModuleTag, Stepper } from './components/ui'
import { BarChart, Donut, LineChart } from './components/charts'
import { FLOWS, PERSONA_LABEL } from './flows'
import { SCREENS, MODULES } from './screens'
import type { Persona } from './lib/types'

export type DocTab = 'cover' | 'ds' | 'ia' | 'lib' | 'flows'
const Wrap = ({ children, title, sub }: { children: React.ReactNode; title: string; sub?: string }) => (
  <main className="max-w-[1100px] mx-auto px-5 py-10"><h1 className="text-[34px] font-semibold text-forest">{title}</h1>{sub && <p className="text-[15px] text-muted mt-1 mb-8">{sub}</p>}{children}</main>
)
const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-[19px] font-semibold text-forest mt-10 mb-4">{children}</h2>

const COLORS = [['Forest Deep', '#3E4F2B', 'Tiêu đề, bề mặt tối, chữ quan trọng'], ['Olive Green', '#58744B', 'Nút chính, điều hướng, trạng thái chủ động'], ['Nature Green', '#A0C485', 'Bề mặt phụ, biểu đồ, điểm nhấn thẻ'], ['Fresh Lime', '#DCFFBF', 'Điểm nhấn sáng, chữ trên nền tối'], ['Nền chính', '#F5F8F2', 'Nền màn hình'], ['Nền xanh nhạt', '#EDF3E7', 'Bề mặt phụ'], ['Chữ chính', '#273321', 'Nội dung'], ['Chữ phụ', '#74816D', 'Nhãn, mô tả'], ['Đường kẻ', '#DFE8D8', 'Divider'], ['Thành công', '#3F7D4E', 'Trạng thái đã hoàn tất'], ['Cảnh báo', '#A9781F', 'Chờ xử lý'], ['Lỗi / quá hạn', '#B4483F', 'Nợ, từ chối']]

export function Docs({ tab, onRun }: { tab: DocTab; onRun: (p: Persona, session: boolean, screen: string) => void }) {
  const [seg, setSeg] = useState('a')
  const [chip, setChip] = useState('all')
  const [amt, setAmt] = useState(1250000)
  const [tg, setTg] = useState(true)
  if (tab === 'cover') return (
    <main className="max-w-[1100px] mx-auto px-5 py-12">
      <div className="rounded-[40px] hero-bg text-white p-10 md:p-16 relative overflow-hidden">
        <div className="absolute -right-20 -top-24 size-96 rounded-full bg-nature/30 blur-3xl" />
        <div className="relative flex flex-col md:flex-row md:items-center gap-10"><Logo size={150} light /><div><Wordmark light className="text-[64px] !tracking-[0.12em]" /><p className="italic text-nature text-[20px] mt-3">Split with Ease, Share with Peace.</p><p className="text-white/80 mt-5 max-w-[520px] leading-relaxed">COFIOS – Ứng dụng quản lý tài chính nhóm với hai mô-đun độc lập: <b className="text-lime">Chi tiêu nhóm</b> (chi trước – chia sau) và <b className="text-lime">Quỹ chung</b> (đóng quỹ trước – chi sau, sổ quỹ bất biến).</p></div></div>
      </div>
      <H>Bảng màu thương hiệu</H><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{COLORS.slice(0, 4).map(([n, h, d]) => <div key={h} className="rounded-[22px] overflow-hidden bg-white border border-line"><div className="h-24" style={{ background: h }} /><div className="p-3.5"><div className="font-semibold text-forest text-[14px]">{n}</div><div className="num text-[12.5px] text-muted">{h}</div></div></div>)}</div>
      <H>Khái niệm thiết kế</H><div className="grid md:grid-cols-3 gap-4">{[['Glass Liquid', 'Bề mặt kính mờ, viền sáng, gradient mềm và hình khối hữu cơ, luôn đủ độ đục ở các con số tài chính quan trọng.'], ['Nature-inspired Fintech', 'Bảng xanh lá tự nhiên truyền tải sự tin cậy, minh bạch và tươi mới.'], ['Minimalist Modern UI', 'Phân cấp rõ ràng, 8-point spacing, bo góc nhất quán, vùng chạm tối thiểu 44px.']].map(([t, d]) => <Card key={t} solid className="p-5"><div className="font-semibold text-forest">{t}</div><p className="text-[13.5px] text-muted mt-1.5 leading-relaxed">{d}</p></Card>)}</div>
      <H>Tổng quan prototype</H><Card solid className="p-6 grid md:grid-cols-3 gap-6 text-[14px] text-forest"><div><div className="num text-[36px] font-semibold text-olive">{Object.keys(SCREENS).length}</div>màn hình, kết nối đầy đủ</div><div><div className="num text-[36px] font-semibold text-olive">{FLOWS.length}</div>luồng prototype với điểm bắt đầu riêng</div><div><div className="num text-[36px] font-semibold text-olive">3</div>vai trò quỹ: Thành viên, Thủ quỹ, Người phê duyệt</div></Card>
    </main>
  )
  if (tab === 'ds') return (
    <Wrap title="Design system" sub="Màu, typography, khoảng cách, bo góc và hiệu ứng kính dùng chung cho cả hai mô-đun.">
      <H>Màu sắc</H><div className="grid grid-cols-2 md:grid-cols-4 gap-4">{COLORS.map(([n, h, d]) => <div key={n} className="rounded-[20px] overflow-hidden bg-white border border-line"><div className="h-16" style={{ background: h }} /><div className="p-3"><div className="font-semibold text-forest text-[13.5px]">{n}</div><div className="num text-[12px] text-muted">{h}</div><div className="text-[11.5px] text-muted mt-0.5 leading-snug">{d}</div></div></div>)}</div>
      <H>Typography · Be Vietnam Pro</H>
      <Card solid className="p-6 space-y-3">{[['Display', 'text-[34px] font-semibold', '1.250.000đ'], ['Tiêu đề màn hình', 'text-[22px] font-semibold', 'Quỹ CLB COFIOS'], ['Tiêu đề thẻ', 'text-[16px] font-semibold', 'Ăn tối cuối tuần'], ['Nội dung', 'text-[14px] font-medium', 'Số dư chính thức chỉ thay đổi qua giao dịch đã ghi sổ.'], ['Nhãn / phụ', 'text-[12px] text-muted', 'Cập nhật lúc 14:30 · 12/11/2025']].map(([k, c, t]) => <div key={k} className="flex items-baseline gap-4 border-b border-line pb-3 last:border-0"><span className="w-32 text-[12px] text-muted shrink-0">{k}</span><span className={cx('text-forest', c)}>{t}</span></div>)}</Card>
      <H>Khoảng cách (8-point) & bo góc</H>
      <div className="grid md:grid-cols-2 gap-4"><Card solid className="p-5"><div className="flex items-end gap-3">{[8, 16, 24, 32, 40].map((x) => <div key={x} className="text-center"><div className="bg-nature rounded-md mx-auto" style={{ width: x, height: x }} /><div className="text-[11.5px] text-muted mt-1 num">{x}</div></div>)}</div></Card><Card solid className="p-5 flex gap-3 items-end">{[['Thẻ', 22], ['Nút', 16], ['Ô nhập', 15], ['Tag', 999]].map(([k, r]) => <div key={k as string} className="text-center"><div className="size-16 bg-lime border border-nature" style={{ borderRadius: r as number }} /><div className="text-[11.5px] text-muted mt-1">{k} {r === 999 ? 'full' : r}</div></div>)}</Card></div>
      <H>Hiệu ứng kính</H>
      <div className="rounded-[28px] p-8 hero-bg grid md:grid-cols-3 gap-5"><div className="glass-dark rounded-[22px] p-5 text-lime"><b>Glass Dark</b><p className="text-[12.5px] text-white/70 mt-1">Bảng điều khiển trên nền xanh đậm</p></div><div className="glass rounded-[22px] p-5 text-forest"><b>Glass</b><p className="text-[12.5px] text-muted mt-1">rgba(255,255,255,.68) · blur 18</p></div><div className="solid rounded-[22px] p-5 text-forest"><b>Solid</b><p className="text-[12.5px] text-muted mt-1">Dùng cho số dư, nợ, xác nhận quan trọng</p></div></div>
    </Wrap>
  )
  if (tab === 'ia') {
    const col = (title: string, tone: string, items: string[]) => <div className="min-w-[200px]"><div className={cx('rounded-[16px] px-4 py-2.5 text-[13.5px] font-semibold text-center mb-3', tone)}>{title}</div><div className="space-y-2">{items.map((i) => <div key={i} className="rounded-[14px] bg-white border border-line px-3.5 py-2 text-[12.5px] text-forest font-medium">{i}</div>)}</div></div>
    return (
      <Wrap title="Kiến trúc thông tin" sub="Sơ đồ trang web và điều hướng chính: ba điểm đến cố định ở thanh dưới, thứ tự Chi tiêu nhóm – Trang chủ – Quỹ chung.">
        <Card solid className="p-6"><div className="flex items-center justify-center gap-4 flex-wrap text-[14px] font-semibold"><span className="rounded-full bg-soft px-5 py-2.5 text-forest">C01 Chi tiêu nhóm</span><span className="rounded-full bg-forest text-lime px-6 py-3">H01 Trang chủ</span><span className="rounded-full bg-soft px-5 py-2.5 text-forest">D01 Quỹ chung</span></div><p className="text-center text-[12.5px] text-muted mt-3">Chuông thông báo → E01 · Ảnh đại diện → F01 · Nút Quay lại luôn trả về màn hình logic trước đó</p></Card>
        <div className="mt-8 flex gap-5 overflow-x-auto pb-3">
          {col('A · Xác thực', 'bg-olive text-white', ['A01 Splash', 'A02 Chào mừng', 'A03 Đăng nhập / Đăng ký', 'A04 OTP', 'A05 Hồ sơ', 'A06 Quên mật khẩu'])}
          {col('H · Trang chủ', 'bg-forest text-lime', ['H01 Bảng điều khiển'])}
          {col('C · Chi tiêu nhóm', 'bg-lime text-forest', ['C01 Bạn bè & nhóm', 'C02 Chi tiết 1–1', 'C03 Chi tiết nhóm', 'C04 Thêm khoản chi', 'C05 Chia tiền', 'C06 Chi tiết khoản chi', 'C07 Tối giản công nợ', 'C08 VietQR', 'C09 Xác nhận nhận tiền', 'C10 Nhắc nợ tự động', 'C11 Tạo nhóm', 'C12 Thông tin nhóm'])}
          {col('D · Quỹ chung', 'bg-nature text-forest', ['D01 Danh sách quỹ', 'D02 Bảng điều khiển quỹ', 'D03 Tạo quỹ', 'D04 Thành viên & quyền', 'D05 Nộp quỹ', 'D06 Đề xuất chi', 'D07 Phê duyệt', 'D08 Sổ quỹ', 'D09 Chi tiết giao dịch', 'D10 Thông tin & quy định', 'D11 Lịch sử đóng góp'])}
          {col('E · Thông báo', 'bg-soft text-forest', ['E01 Trung tâm thông báo', 'E02 Chi tiết', 'E03 Bạn bè', 'E04 Lời mời'])}
          {col('F · Hồ sơ', 'bg-soft text-forest', ['F01 Hồ sơ', 'F02 Chỉnh sửa', 'F03 Tài khoản', 'F04 Bảo mật', 'F05 Thông báo', 'F06 Hỗ trợ & Đăng xuất'])}
          {col('X · Kết nối Excel', 'bg-olive text-white', ['X01 Trung tâm Excel', 'X02 Nhập: chọn file', 'X03 Xem trước & ghép cột', 'X04 Kiểm tra dữ liệu', 'X05 Xác nhận nhập', 'X06 Nhập thành công', 'X07 Xuất: cấu hình', 'X08 Xuất: kết quả', 'X09 Đồng bộ: chọn file', 'X10 Đối chiếu', 'X11 Xác nhận đồng bộ', 'X12 Đồng bộ thành công'])}
        </div>
        <H>Hai mô-đun độc lập</H>
        <div className="grid md:grid-cols-2 gap-4"><Card solid className="p-5"><ModuleTag m="spend" /><p className="text-[13.5px] text-forest mt-3 leading-relaxed">Chi trước – chia sau. Công nợ tính theo từng nhóm / cặp bạn bè; tối giản nợ chéo; gạch nợ chỉ sau khi người nhận xác nhận.</p></Card><Card solid className="p-5"><ModuleTag m="fund" /><p className="text-[13.5px] text-forest mt-3 leading-relaxed">Đóng quỹ trước – chi sau. Số dư chỉ đổi qua nộp quỹ được ghi nhận hoặc chi được phê duyệt; sổ cái bất biến.</p></Card></div>
        <p className="text-[13px] text-muted mt-3">Chỉ Trang chủ H01 tổng hợp thông tin của cả hai mô-đun và không bao giờ cộng gộp công nợ với số dư quỹ.</p>
      </Wrap>
    )
  }
  if (tab === 'lib') return (
    <Wrap title="Thư viện thành phần" sub="Các thành phần tái sử dụng với biến thể và trạng thái, dùng trực tiếp trong ứng dụng.">
      <H>Nút</H><Card solid className="p-6 flex flex-wrap gap-3"><Btn>Chính</Btn><Btn variant="secondary">Phụ</Btn><Btn variant="lime">Lime</Btn><Btn variant="dark">Tối</Btn><Btn variant="danger">Từ chối</Btn><Btn variant="ghost">Văn bản</Btn><Btn disabled>Vô hiệu</Btn><Btn loading>Đang xử lý</Btn></Card>
      <H>Huy hiệu trạng thái & vai trò</H><Card solid className="p-6 flex flex-wrap gap-3"><Badge tone="ok">Đã thanh toán</Badge><Badge tone="warn">Chờ xác nhận</Badge><Badge tone="bad">Bạn nợ</Badge><Badge tone="brand">Được nhận</Badge><Badge tone="neutral">Không liên quan</Badge><RoleBadge role="treasurer" /><RoleBadge role="approver" /><RoleBadge role="member" /><Badge tone="ok" icon={<Lock size={11} />}>Đã ghi sổ</Badge></Card>
      <H>Biểu mẫu</H><Card solid className="p-6 grid md:grid-cols-2 gap-5"><Field label="Ô nhập văn bản"><TextInput placeholder="Nhập nội dung" /></Field><Field label="Số tiền (VND)"><AmountInput value={amt} onChange={setAmt} /></Field><SearchField value="" onChange={() => {}} placeholder="Tìm kiếm" /><div className="flex items-center gap-4"><Toggle on={tg} onChange={setTg} />Công tắc</div><Segmented value={seg} onChange={setSeg} options={[{ value: 'a', label: 'Hoạt động' }, { value: 'b', label: 'Thành viên' }]} /><Chips value={chip} onChange={setChip} options={[{ value: 'all', label: 'Tất cả' }, { value: 'in', label: 'Khoản thu' }, { value: 'out', label: 'Khoản chi' }]} /></Card>
      <H>Thẻ</H><div className="grid md:grid-cols-3 gap-4"><Card className="p-4 flex items-center gap-3"><Avatar id="u1" size={46} /><div className="flex-1"><b className="text-forest">Trần Gia Huy</b><div className="text-[12px] text-muted">Bạn bè</div></div><Badge tone="bad">Bạn nợ</Badge></Card><Card solid className="p-4"><div className="text-[12px] text-muted">Số dư chính thức</div><div className="num text-[24px] font-semibold text-forest">2.800.000đ</div></Card><div className="hero-bg rounded-[22px] p-4 text-white"><div className="text-[12px] text-white/70">Số dư quỹ</div><div className="num text-[24px] font-semibold text-lime">2.800.000đ</div></div></div>
      <H>Biểu đồ</H><div className="grid md:grid-cols-3 gap-4"><Card solid className="p-4"><BarChart data={[{ label: 'T9', value: 1450000 }, { label: 'T10', value: 2140000 }, { label: 'T11', value: 3884000, hl: true }]} /></Card><Card solid className="p-4 flex justify-center"><Donut parts={[{ label: 'a', value: 50, color: '#3e4f2b' }, { label: 'b', value: 30, color: '#a0c485' }, { label: 'c', value: 20, color: '#d2b26b' }]} /></Card><Card solid className="p-4"><LineChart labels={['T9', 'T10', 'T11']} series={[{ name: 'Thu', color: '#58744b', values: [2500000, 3000000, 500000], area: true }, { name: 'Chi', color: '#c0645a', values: [0, 900000, 200000] }]} /></Card></div>
      <H>Chứng từ, mã QR, các bước</H><div className="grid md:grid-cols-3 gap-4"><ReceiptThumb r={{ name: 'hoa-don-12112025.jpg', amount: 350000 }} /><Card solid className="p-4 flex justify-center"><FakeQR seed="demo" size={120} /></Card><Card solid className="p-4"><Stepper steps={['Đã chuyển', 'Chờ xác nhận', 'Hoàn tất']} current={1} /></Card></div>
      <H>Trạng thái: rỗng · tải · lỗi · thành công</H><div className="grid md:grid-cols-2 gap-4"><Card solid><EmptyState title="Chưa có dữ liệu" msg="Mô tả bước tiếp theo hữu ích." action="Thực hiện" /></Card><Card solid className="p-4"><Skeleton rows={2} /></Card><ErrorState title="Không thể phê duyệt" msg="Số dư chính thức không đủ. Hãy từ chối hoặc điều chỉnh." /><Card solid className="p-4 flex justify-center"><SuccessMark /></Card></div>
    </Wrap>
  )
  return (
    <Wrap title="Luồng prototype" sub={`${FLOWS.length} luồng có điểm bắt đầu riêng. Chọn một điểm bắt đầu để chạy trong khung điện thoại.`}>
      <div className="space-y-5">{FLOWS.map((f) => (
        <Card key={f.n} solid className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="text-[17px] font-semibold text-forest">Luồng {f.n} · {f.name}</div><p className="text-[13.5px] text-muted mt-1 max-w-[560px]">{f.desc}</p></div><div className="flex flex-wrap gap-2">{f.starts.map((st) => <Btn key={st.label} size="sm" icon={<Play size={14} />} onClick={() => onRun(st.persona, st.session, st.screen)}>{st.label}</Btn>)}</div></div>
          <div className="flex flex-wrap items-center gap-1.5 mt-4">{f.steps.map((id, i) => <span key={id} className="flex items-center gap-1.5"><span title={SCREENS[id].title} className="rounded-[10px] bg-soft border border-line px-2.5 py-1.5 text-[12px] font-semibold text-forest">{id}<span className="font-medium text-muted"> {SCREENS[id].title}</span></span>{i < f.steps.length - 1 && <ArrowRight size={14} className="text-nature" />}</span>)}</div>
        </Card>
      ))}</div>
    </Wrap>
  )
}
export { MODULES, PERSONA_LABEL, Bell, Inbox, Plus }
