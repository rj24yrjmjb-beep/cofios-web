import type { ComponentType } from 'react'
import { A01, A02, A03, A04, A05, A06 } from './auth'
import { H01 } from './home'
import { C01, C02, C03 } from './spend1'
import { C04, C05, C06 } from './spend2'
import { C07, C08, C09, C10, C11, C12 } from './spend3'
import { D01, D02, D03, D04 } from './fund1'
import { D05, D06, D07 } from './fund2'
import { D08, D09, D10, D11 } from './fund3'
import { E01, E02, E03, E04 } from './social'
import { F01, F02, F03, F04, F05, F06 } from './profile'
import { X01, X02, X03, X04, X05, X06 } from './excel'
import { X07, X08, X09, X10, X11, X12 } from './excel2'

export type NavKind = 'home' | 'spend' | 'fund' | 'neutral' | 'none'
export interface ScreenDef {
  C: ComponentType<any>
  title: string
  module: 'A' | 'H' | 'C' | 'D' | 'E' | 'F' | 'X'
  nav: NavKind
  tone: 'light' | 'dark'
  demo?: any
}
const d = (C: ComponentType<any>, title: string, module: ScreenDef['module'], nav: NavKind, tone: 'light' | 'dark' = 'dark', demo?: any): ScreenDef => ({ C, title, module, nav, tone, demo })

export const SCREENS: Record<string, ScreenDef> = {
  A01: d(A01, 'Splash', 'A', 'none'), A02: d(A02, 'Chào mừng', 'A', 'none'), A03: d(A03, 'Đăng nhập / Đăng ký', 'A', 'none', 'dark', { tab: 'login' }), A04: d(A04, 'Xác thực OTP', 'A', 'none', 'dark', { id: 'trgngleha@cofios.vn', name: 'Trương Nguyễn Lê Hà' }), A05: d(A05, 'Thiết lập hồ sơ', 'A', 'none', 'dark', { id: 'trgngleha@cofios.vn', name: 'Trương Nguyễn Lê Hà' }), A06: d(A06, 'Quên & đặt lại mật khẩu', 'A', 'none'),
  H01: d(H01, 'Bảng điều khiển tài chính', 'H', 'home', 'light'),
  C01: d(C01, 'Bạn bè & nhóm', 'C', 'spend', 'light'), C02: d(C02, 'Chi tiết 1–1', 'C', 'spend', 'light', { friend: 'u1' }), C03: d(C03, 'Chi tiết nhóm', 'C', 'spend', 'light', { id: 'g2' }),
  C04: d(C04, 'Thêm khoản chi', 'C', 'none', 'dark', { scope: 'g1' }), C05: d(C05, 'Chia tiền', 'C', 'none'), C06: d(C06, 'Chi tiết khoản chi', 'C', 'none', 'dark', { id: 'CT-251108-01' }),
  C07: d(C07, 'Tóm tắt & tối giản công nợ', 'C', 'none', 'dark', { scope: 'g2' }), C08: d(C08, 'Thanh toán VietQR', 'C', 'none', 'dark', { scope: 'g1', from: 'u0', to: 'u3', amount: 250000 }), C09: d(C09, 'Xác nhận nhận tiền', 'C', 'none', 'dark', { settlementId: 'TT-251112-01' }),
  C10: d(C10, 'Nhắc nợ tự động', 'C', 'spend'), C11: d(C11, 'Tạo nhóm', 'C', 'none'), C12: d(C12, 'Thông tin nhóm', 'C', 'none', 'dark', { id: 'g2' }),
  D01: d(D01, 'Danh sách quỹ', 'D', 'fund', 'light'), D02: d(D02, 'Bảng điều khiển quỹ', 'D', 'fund', 'light', { id: 'd2' }), D03: d(D03, 'Tạo quỹ mới', 'D', 'none'), D04: d(D04, 'Thành viên & phân quyền', 'D', 'fund', 'dark', { fundId: 'd2' }),
  D05: d(D05, 'Nộp quỹ', 'D', 'none', 'dark', { fundId: 'd2' }), D06: d(D06, 'Đề xuất chi', 'D', 'none', 'dark', { fundId: 'd2' }), D07: d(D07, 'Phê duyệt khoản chi', 'D', 'none', 'dark', { fundId: 'd2', requestId: 'YC-CLB-003' }),
  D08: d(D08, 'Sổ quỹ công khai', 'D', 'fund', 'light', { fundId: 'd2' }), D09: d(D09, 'Chi tiết giao dịch quỹ', 'D', 'none', 'dark', { fundId: 'd2', txId: 'CLB-0003' }), D10: d(D10, 'Thông tin & quy định', 'D', 'fund', 'dark', { fundId: 'd2' }), D11: d(D11, 'Lịch sử đóng góp', 'D', 'fund', 'dark', { fundId: 'd2' }),
  E01: d(E01, 'Trung tâm thông báo', 'E', 'neutral'), E02: d(E02, 'Chi tiết thông báo', 'E', 'none', 'dark', { id: 'n1' }), E03: d(E03, 'Bạn bè', 'E', 'neutral'), E04: d(E04, 'Lời mời', 'E', 'neutral'),
  F01: d(F01, 'Hồ sơ', 'F', 'neutral', 'light'), F02: d(F02, 'Chỉnh sửa hồ sơ', 'F', 'none'), F03: d(F03, 'Tài khoản', 'F', 'none'), F04: d(F04, 'Bảo mật', 'F', 'none'), F05: d(F05, 'Cài đặt thông báo', 'F', 'none'), F06: d(F06, 'Hỗ trợ & Giới thiệu', 'F', 'none'),
  X01: d(X01, 'Kết nối Excel', 'X', 'fund', 'light', { fundId: 'd2' }), X02: d(X02, 'Nhập Excel: chọn file', 'X', 'none', 'dark', { fundId: 'd2' }), X03: d(X03, 'Xem trước & ghép cột', 'X', 'none'), X04: d(X04, 'Kiểm tra dữ liệu', 'X', 'none'), X05: d(X05, 'Xác nhận nhập', 'X', 'none'), X06: d(X06, 'Nhập thành công', 'X', 'none'),
  X07: d(X07, 'Xuất Excel: cấu hình', 'X', 'none', 'dark', { fundId: 'd2' }), X08: d(X08, 'Xuất Excel: kết quả', 'X', 'none', 'dark', { report: 'cashflow', scope: 'd2', period: 'all' }), X09: d(X09, 'Đồng bộ: chọn file', 'X', 'none', 'dark', { fundId: 'd2' }), X10: d(X10, 'Đồng bộ: đối chiếu', 'X', 'none'), X11: d(X11, 'Xác nhận đồng bộ', 'X', 'none'), X12: d(X12, 'Đồng bộ thành công', 'X', 'none'),
}
export const MODULES: Record<string, string> = { A: 'A · Xác thực', H: 'H · Trang chủ', C: 'C · Chi tiêu nhóm', D: 'D · Quỹ chung', E: 'E · Thông báo & xã hội', F: 'F · Hồ sơ & cài đặt', X: 'X · Kết nối Excel' }
