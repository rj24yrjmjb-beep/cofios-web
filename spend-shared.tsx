import { BookOpen, Car, Film, Home, Package, ShoppingBag, Utensils, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from '../components/ui'
import { expenseStatus, type PayStatus } from '../lib/calc'
import type { State } from '../lib/types'
import { fmt } from '../lib/format'

export const CAT_ICON: Record<string, LucideIcon> = { 'Ăn uống': Utensils, 'Di chuyển': Car, 'Nhà ở & hóa đơn': Home, 'Mua sắm': ShoppingBag, 'Giải trí': Film, 'Học tập & dự án': BookOpen, Khác: Package }
export const CatTile = ({ cat }: { cat: string }) => {
  const I = CAT_ICON[cat] ?? Package
  return <span className="size-11 rounded-[14px] bg-[#e6ede0] text-olive grid place-items-center shrink-0"><I size={20} strokeWidth={1.8} /></span>
}
export const scopeRoute = (scope: string) => (scope.startsWith('f:') ? { id: 'C02', p: { friend: scope.slice(2) } } : { id: 'C03', p: { id: scope } })
export const DebtBadge = ({ net }: { net: number }) => (net < 0 ? <span className="text-[12px] font-medium text-bad">Bạn nợ</span> : net > 0 ? <span className="text-[12px] font-medium text-ok">Được nhận</span> : <span className="text-[12px] font-medium text-muted">Đã thanh toán</span>)
export const PayBadge = ({ st }: { st: PayStatus }) =>
  st === 'open' ? <span className="text-[12px] font-medium text-warn">Chưa thanh toán</span> : st === 'partial' ? <span className="text-[12px] font-medium text-warn">Thanh toán một phần</span> : st === 'settled' ? <span className="text-[12px] font-medium text-ok">Đã thanh toán</span> : <span className="text-[12px] font-medium text-muted">Không liên quan</span>
export const methodLabel = { equal: 'Chia đều', amount: 'Chia theo số tiền', percent: 'Chia theo tỷ lệ' }
export const NetText = ({ net, big }: { net: number; big?: boolean }): ReactNode => (
  <span className={`num font-semibold ${big ? 'text-[30px]' : 'text-[15px]'} ${net < 0 ? 'text-bad' : net > 0 ? 'text-ok' : 'text-muted'}`}>{net === 0 ? fmt(0) : (net > 0 ? '+' : '-') + fmt(Math.abs(net))}</span>
)
export const statusOf = (s: State, scope: string) => expenseStatus(s, scope)
