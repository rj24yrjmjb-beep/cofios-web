import type { Persona } from './lib/types'
export interface Flow {
  n: number
  name: string
  desc: string
  steps: string[]
  starts: { label: string; persona: Persona; session: boolean; screen: string }[]
}
export const FLOWS: Flow[] = [
  { n: 1, name: 'Xác thực lần đầu', desc: 'Chưa có phiên đăng nhập: Splash → Chào mừng → Đăng ký → OTP → Hồ sơ → Trang chủ.', steps: ['A01', 'A02', 'A03', 'A04', 'A05', 'H01'], starts: [{ label: 'Bắt đầu', persona: 'member', session: false, screen: 'A01' }] },
  { n: 2, name: 'Người dùng quay lại', desc: 'Có phiên đăng nhập: Splash đi thẳng tới Trang chủ.', steps: ['A01', 'H01'], starts: [{ label: 'Bắt đầu', persona: 'member', session: true, screen: 'A01' }] },
  { n: 3, name: 'Chi tiêu nhóm – 1–1', desc: 'Chọn bạn bè, thêm khoản chi, chia tiền, thanh toán VietQR và xác nhận nhận tiền.', steps: ['C01', 'C02', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09'], starts: [{ label: 'Bắt đầu', persona: 'member', session: true, screen: 'C01' }] },
  { n: 4, name: 'Chi tiêu nhóm – Nhiều thành viên', desc: 'Mở nhóm, xem công nợ, tối giản, thanh toán và xác nhận.', steps: ['C01', 'C03', 'C04', 'C05', 'C06', 'C07', 'C08', 'C09', 'C12'], starts: [{ label: 'Bắt đầu', persona: 'member', session: true, screen: 'C01' }] },
  { n: 5, name: 'Quỹ chung – Nộp quỹ', desc: 'Nộp quỹ, chờ thủ quỹ xác nhận, sổ quỹ cập nhật.', steps: ['D01', 'D02', 'D05', 'D08', 'D09', 'D11'], starts: [{ label: 'Bắt đầu với Thành viên', persona: 'member', session: true, screen: 'D01' }, { label: 'Thủ quỹ: đối chiếu khoản nộp', persona: 'treasurer', session: true, screen: 'D01' }] },
  { n: 6, name: 'Quỹ chung – Phê duyệt chi', desc: 'Thủ quỹ gửi yêu cầu chi kèm hóa đơn; Người phê duyệt duyệt hoặc từ chối.', steps: ['D01', 'D02', 'D06', 'D07', 'D08', 'D09'], starts: [{ label: 'Bắt đầu với Thủ quỹ', persona: 'treasurer', session: true, screen: 'D01' }, { label: 'Bắt đầu với Người phê duyệt', persona: 'approver', session: true, screen: 'D01' }] },
  { n: 7, name: 'Quỹ chung – Trải nghiệm thành viên', desc: 'Thành viên theo dõi số dư, sổ quỹ, chứng từ, quyền hạn; hành động bị giới hạn theo vai trò.', steps: ['D01', 'D02', 'D04', 'D08', 'D09', 'D10', 'D11'], starts: [{ label: 'Bắt đầu với Thành viên', persona: 'member', session: true, screen: 'D01' }] },
  { n: 8, name: 'Thông báo & hồ sơ', desc: 'Thông báo, lời mời, bạn bè, hồ sơ và cài đặt.', steps: ['H01', 'E01', 'E02', 'E03', 'E04', 'F01', 'F02', 'F03', 'F04', 'F05', 'F06'], starts: [{ label: 'Bắt đầu', persona: 'member', session: true, screen: 'H01' }] },
  { n: 9, name: 'Kết nối Excel – Nhập dữ liệu', desc: 'Từ Quỹ chung mở Kết nối Excel, chọn file, xem trước và ghép cột, kiểm tra lỗi, xác nhận nhập và nhận thông báo thành công.', steps: ['D02', 'X01', 'X02', 'X03', 'X04', 'X05', 'X06'], starts: [{ label: 'Bắt đầu với Thành viên', persona: 'member', session: true, screen: 'X01' }, { label: 'Bắt đầu với Thủ quỹ', persona: 'treasurer', session: true, screen: 'X01' }] },
  { n: 10, name: 'Kết nối Excel – Xuất báo cáo', desc: 'Chọn loại báo cáo, quỹ và kỳ, tạo file, xem trước nội dung Excel và tải file xuống.', steps: ['X01', 'X07', 'X08'], starts: [{ label: 'Bắt đầu', persona: 'member', session: true, screen: 'X01' }] },
  { n: 11, name: 'Kết nối Excel – Đồng bộ dữ liệu', desc: 'Chọn file của thủ quỹ, đối chiếu dữ liệu mới, trùng khớp và khác biệt, rồi xác nhận từng thay đổi. Giao dịch đã ghi sổ không bị ghi đè.', steps: ['X01', 'X09', 'X10', 'X11', 'X12'], starts: [{ label: 'Bắt đầu với Thủ quỹ', persona: 'treasurer', session: true, screen: 'X01' }, { label: 'Bắt đầu với Thành viên', persona: 'member', session: true, screen: 'X01' }] },
]
export const PERSONA_LABEL: Record<Persona, string> = { member: 'Thành viên', treasurer: 'Thủ quỹ', approver: 'Người phê duyệt' }
