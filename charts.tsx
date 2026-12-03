import { compact, fmt } from '../lib/format'

/** Rounds an axis maximum up to a human-friendly value so tick labels read cleanly. */
const niceMax = (v: number) => {
  if (v <= 0) return 1
  const e = Math.pow(10, Math.floor(Math.log10(v)))
  const f = v / e
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 4 ? 4 : f <= 5 ? 5 : 10) * e
}
export interface Bar {
  label: string
  value: number
  hl?: boolean
}
export function BarChart({ data, h = 130 }: { data: Bar[]; h?: number }) {
  const max = niceMax(Math.max(...data.map((d) => d.value), 1))
  const W = 320
  const pad = 22
  const bw = Math.min(30, (W - pad) / data.length - 8)
  const step = (W - pad) / data.length
  return (
    <svg viewBox={`0 0 ${W} ${h + 30}`} className="w-full" role="img" aria-label="Biểu đồ cột chi tiêu nhóm">
      {[0, 0.5, 1].map((g) => (
        <g key={g}>
          <line x1={pad} x2={W} y1={h - g * (h - 18)} y2={h - g * (h - 18)} stroke="#dfe8d8" strokeDasharray="3 4" />
          <text x={0} y={h - g * (h - 18) + 3} fontSize="9" fill="#74816d">{compact(max * g)}</text>
        </g>
      ))}
      {data.map((d, i) => {
        const bh = Math.max(d.value ? 3 : 0, (d.value / max) * (h - 18))
        const x = pad + i * step + (step - bw) / 2
        return (
          <g key={d.label}>
            <rect x={x} y={h - bh} width={bw} height={bh} rx={6} fill={d.hl ? '#3e4f2b' : '#a0c485'} />
            {d.hl && d.value > 0 && <text x={x + bw / 2} y={h - bh - 5} fontSize="9.5" fontWeight="700" fill="#3e4f2b" textAnchor="middle">{compact(d.value)}</text>}
            <text x={x + bw / 2} y={h + 16} fontSize="10" fill={d.hl ? '#3e4f2b' : '#74816d'} fontWeight={d.hl ? 700 : 500} textAnchor="middle">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function Donut({ parts, size = 132 }: { parts: { label: string; value: number; color: string }[]; size?: number }) {
  const total = parts.reduce((a, p) => a + p.value, 0)
  const r = 46
  const c = 2 * Math.PI * r
  let off = 0
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Biểu đồ chi tiêu theo danh mục">
      <circle cx="60" cy="60" r={r} fill="none" stroke="#edf3e7" strokeWidth="16" />
      {total > 0 && parts.map((p) => {
        const len = (p.value / total) * c
        const el = <circle key={p.label} cx="60" cy="60" r={r} fill="none" stroke={p.color} strokeWidth="16" strokeDasharray={`${Math.max(len - 1.5, 0)} ${c}`} strokeDashoffset={-off} transform="rotate(-90 60 60)" />
        off += len
        return el
      })}
      <text x="60" y="56" textAnchor="middle" fontSize="8.5" fill="#74816d">Tổng</text>
      <text x="60" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#3e4f2b">{Math.round(total).toLocaleString('vi-VN')}đ</text>
    </svg>
  )
}

export function LineChart({ labels, series, h = 130 }: { labels: string[]; series: { name: string; color: string; values: number[]; area?: boolean }[]; h?: number }) {
  const W = 320
  const pad = 26
  const max = niceMax(Math.max(...series.flatMap((s) => s.values), 1))
  const n = labels.length
  const x = (i: number) => pad + (n === 1 ? 0 : (i * (W - pad - 8)) / (n - 1))
  const y = (v: number) => h - (v / max) * (h - 16)
  return (
    <svg viewBox={`0 0 ${W} ${h + 28}`} className="w-full" role="img" aria-label="Biểu đồ xu hướng thu chi quỹ">
      {[0, 0.5, 1].map((g) => (
        <g key={g}>
          <line x1={pad} x2={W} y1={h - g * (h - 16)} y2={h - g * (h - 16)} stroke="#dfe8d8" strokeDasharray="3 4" />
          <text x={0} y={h - g * (h - 16) + 3} fontSize="9" fill="#74816d">{compact(max * g)}</text>
        </g>
      ))}
      {series.map((s) => {
        const pts = s.values.map((v, i) => `${x(i)},${y(v)}`)
        return (
          <g key={s.name}>
            {s.area && <polygon points={`${x(0)},${h} ${pts.join(' ')} ${x(n - 1)},${h}`} fill={s.color} opacity="0.14" />}
            <polyline points={pts.join(' ')} fill="none" stroke={s.color} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
            {s.values.map((v, i) => v > 0 && <circle key={i} cx={x(i)} cy={y(v)} r="3" fill="#fff" stroke={s.color} strokeWidth="2" />)}
          </g>
        )
      })}
      {labels.map((l, i) => <text key={l + i} x={x(i)} y={h + 18} fontSize="10" fill="#74816d" textAnchor="middle">{l}</text>)}
    </svg>
  )
}
export const Legend = ({ items }: { items: { label: string; color: string; value?: number }[] }) => (
  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
    {items.map((i) => (
      <span key={i.label} className="flex items-center gap-1.5 text-[12px] text-muted font-medium">
        <i className="size-2.5 rounded-full" style={{ background: i.color }} />
        {i.label}
        {i.value !== undefined && <b className="text-forest num">{fmt(i.value)}</b>}
      </span>
    ))}
  </div>
)
