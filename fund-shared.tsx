import { ArrowDownLeft, ArrowUpRight, Lock, Paperclip, RotateCcw } from 'lucide-react'
import { Badge } from '../components/ui'
import type { FundTx } from '../lib/types'

export const kindLabel: Record<FundTx['kind'], string> = { opening: 'Số dư khởi tạo', contribution: 'Khoản nộp', expense: 'Khoản chi', reversal: 'Giao dịch đảo' }
export const TxIcon = ({ t }: { t: Pick<FundTx, 'dir' | 'kind'> }) => (
  <span className={`size-11 rounded-[15px] grid place-items-center shrink-0 ${t.kind === 'reversal' ? 'bg-warn-bg text-warn' : t.dir === 'in' ? 'bg-ok-bg text-ok' : 'bg-bad-bg text-bad'}`}>
    {t.kind === 'reversal' ? <RotateCcw size={19} /> : t.dir === 'in' ? <ArrowDownLeft size={21} /> : <ArrowUpRight size={21} />}
  </span>
)
export const RecordedBadge = () => <Badge tone="ok" icon={<Lock size={11} />}>Đã ghi sổ</Badge>
export { Paperclip }
