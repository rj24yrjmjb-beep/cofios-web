import { useState, type ReactNode } from 'react'
import { AlertCircle, Check, FileSpreadsheet, Upload, X } from 'lucide-react'
import { useApp } from '../store'
import { Badge, Card, ErrorState, cx } from '../components/ui'
import { COLS, FIELDS, fileFromDevice, fmtSize, SAMPLE_FILES, startUpload, type FieldKey, type FileState, type Mapping, type Parsed, type RawRow, type SheetData, type XFile } from '../lib/excel'
import { fmtNum } from '../lib/format'

/** Brand tile used wherever a spreadsheet is represented. */
export const XTile = ({ size = 46, tone = 'olive' }: { size?: number; tone?: 'olive' | 'lime' | 'bad' | 'warn' }) => (
  <span className={cx('grid place-items-center shrink-0 text-white', tone === 'lime' && '!text-forest', tone === 'bad' && '!text-bad', tone === 'warn' && '!text-warn')} style={{ width: size, height: size, borderRadius: size * 0.32, background: tone === 'olive' ? 'linear-gradient(160deg,#6b8f58,#3e4f2b)' : tone === 'lime' ? '#dcffbf' : tone === 'bad' ? '#f8e4e1' : '#f7efd9' }}>
    <FileSpreadsheet size={size * 0.5} strokeWidth={1.8} />
  </span>
)

export const money = (n: number) => `${fmtNum(n)}đ`

// ------------------------------------------------------------ spreadsheet viewers
const fmtCell = (v: string | number | null, f: string) => (v === null || v === '' ? '' : typeof v === 'number' ? (f === 'pct' ? `${Math.round(v * 100)}%` : `${fmtNum(v)}${f === 'money' ? ' đ' : ''}`) : v)
const LET = 'ABCDEFGHIJ'
const gutter = 'sticky left-0 z-[1] bg-[#eaf0e4] text-muted text-center border-r border-b border-line text-[10.5px] font-medium px-1.5'

/** A faithful miniature of the generated Excel file, with sheet tabs. */
export function SheetGrid({ sheets, limit = 14 }: { sheets: SheetData[]; limit?: number }) {
  const [tab, setTab] = useState(0)
  const [all, setAll] = useState(false)
  const sh = sheets[Math.min(tab, sheets.length - 1)]
  const px = (w: number) => Math.round(w * 5.6)
  const n = sh.widths.length
  const rows = all ? sh.rows : sh.rows.slice(0, limit)
  return (
    <div>
      <div className="rounded-[14px] border border-line bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="border-collapse text-[11.5px]" style={{ minWidth: sh.widths.reduce((a, w) => a + px(w), 30) }}>
            <thead><tr><th className={cx(gutter, 'w-[30px] h-6')} />{sh.widths.map((w, i) => <th key={i} style={{ width: px(w), minWidth: px(w) }} className="bg-[#eaf0e4] text-muted border-r border-b border-line text-[10.5px] font-medium h-6">{LET[i]}</th>)}</tr></thead>
            <tbody>
              {rows.map((row, ri) => {
                const full = row.t === 'title' || row.t === 'sub' || row.t === 'note'
                return (
                  <tr key={ri} className={cx(row.t === 'header' && 'bg-olive text-white', row.t === 'total' && 'bg-lime/70 font-semibold text-forest', row.t === 'section' && 'bg-soft font-semibold text-forest')}>
                    <td className={cx(gutter, 'h-[26px]')}>{ri + 1}</td>
                    {row.t === 'blank' ? <td colSpan={n} className="border-b border-line/50" /> : full ? (
                      <td colSpan={n} className={cx('px-2 whitespace-nowrap', row.t === 'title' && 'text-[13px] font-semibold text-forest h-8', row.t === 'sub' && 'italic text-muted', row.t === 'note' && 'italic text-muted text-[10.5px]')}>{row.c[0]}</td>
                    ) : row.c.map((v, ci) => {
                      const f = sh.fmts[ci] ?? 'text'
                      const num = typeof v === 'number'
                      return <td key={ci} className={cx('px-2 border-r border-b border-line/70 whitespace-nowrap', row.t === 'header' && 'text-center font-semibold border-white/20', num ? 'text-right num' : f === 'center' && 'text-center', row.t === 'data' && row.warn?.includes(ci) && 'text-bad font-semibold')}>{fmtCell(v, f)}</td>
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center gap-1 px-2 pt-1.5 bg-[#eaf0e4] border-t border-line overflow-x-auto">
          {sheets.map((x, i) => <button key={x.name} onClick={() => { setTab(i); setAll(false) }} className={cx('px-3 h-7 text-[11.5px] font-semibold whitespace-nowrap rounded-t-[8px] transition', i === tab ? 'bg-white text-olive shadow-[0_-1px_0_#a0c485_inset]' : 'text-muted')}>{x.name}</button>)}
        </div>
      </div>
      <div className="text-[11.5px] text-muted text-center mt-1.5">Vuốt ngang để xem hết các cột</div>
      {sh.rows.length > limit && <button onClick={() => setAll(!all)} className="mt-2 w-full text-center text-[12.5px] font-semibold text-olive py-1.5">{all ? 'Thu gọn bảng' : `Xem thêm ${sh.rows.length - limit} dòng`}</button>}
    </div>
  )
}

const SHORT: Record<FieldKey, string> = { member: 'Thành viên', date: 'Ngày', desc: 'Nội dung', income: 'Thu', expense: 'Chi', amount: 'Số tiền' }
const RAW_W = [128, 92, 196, 92, 92, 96]
/** The uploaded sheet: shows the detected column mapping and flags cells with problems. */
export function RawGrid({ headers, raw, mapping, parsed, limit }: { headers: RawRow; raw: RawRow[]; mapping: Mapping; parsed: Parsed[]; limit: number }) {
  const field = (c: string) => (Object.keys(mapping) as FieldKey[]).find((k) => mapping[k] === c)
  return (
    <div className="rounded-[14px] border border-line bg-white overflow-x-auto">
      <table className="border-collapse text-[11.5px]" style={{ minWidth: RAW_W.reduce((a, b) => a + b, 30) }}>
        <thead>
          <tr><th className={cx(gutter, 'w-[30px] h-7')} />{COLS.map((c, i) => { const k = field(c); return <th key={c} style={{ width: RAW_W[i], minWidth: RAW_W[i] }} className={cx('border-r border-b border-line text-[10.5px] font-semibold h-7 px-1', k ? 'bg-lime text-forest' : 'bg-[#eaf0e4] text-muted')}>{c}{k ? ` · ${SHORT[k]}` : ''}</th> })}</tr>
          <tr><th className={cx(gutter, 'h-7')}>1</th>{COLS.map((c) => <th key={c} className="bg-olive text-white text-left px-2 font-semibold border-r border-white/20 whitespace-nowrap h-7">{headers[c]}</th>)}</tr>
        </thead>
        <tbody>
          {raw.slice(0, limit).map((row, i) => {
            const bad = parsed[i]?.cellBad ?? {}
            return (
              <tr key={i} className={cx(parsed[i]?.status === 'error' && 'bg-bad-bg/30')}>
                <td className={cx(gutter, 'h-[30px]')}>{i + 2}</td>
                {COLS.map((c, ci) => <td key={c} className={cx('px-2 border-r border-b border-line/70 whitespace-nowrap max-w-0', ci >= 3 && 'text-right num', bad[c] === 'error' && '!bg-bad-bg text-bad font-semibold', bad[c] === 'warn' && '!bg-warn-bg text-warn font-semibold')}>{row[c] || <span className="text-muted/50">{bad[c] ? '(trống)' : ''}</span>}</td>)}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

// ------------------------------------------------------------ file step shared by Import and Sync
export function FilePickerSheet({ mode, store }: { mode: 'import' | 'sync'; store: { set: (p: Partial<FileState> ) => void } }) {
  const { setSheet, showToast } = useApp()
  const pick = (f: XFile) => { setSheet(null); startUpload(store, f); if (f.kind === 'bad') showToast('Định dạng file không được hỗ trợ', 'bad') }
  const files = SAMPLE_FILES.filter((f) => f.for.includes(mode))
  return (
    <div className="space-y-3">
      <p className="text-[13px] text-muted leading-relaxed">Prototype dùng file mẫu của một CLB sinh viên. Bạn cũng có thể chọn một file bất kỳ từ thiết bị.</p>
      <div className="space-y-2.5">
        {files.map((f) => (
          <button key={f.name} onClick={() => pick(f)} className="w-full text-left flex items-center gap-3 p-3 rounded-[18px] bg-white border border-line active:scale-[0.99] transition">
            <XTile size={42} tone={f.kind === 'bad' ? 'bad' : 'olive'} />
            <span className="flex-1 min-w-0"><span className="block text-[13.5px] font-semibold text-forest truncate">{f.name}</span><span className="block text-[12px] text-muted leading-snug">{fmtSize(f.size)} · {f.desc}</span></span>
          </button>
        ))}
      </div>
      <label className="flex items-center justify-center gap-2 h-12 rounded-[16px] border-2 border-dashed border-nature text-olive font-semibold text-[14px] cursor-pointer">
        <Upload size={18} />Chọn file từ thiết bị
        <input type="file" accept=".xlsx,.xls" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(fileFromDevice(f, mode)) }} />
      </label>
    </div>
  )
}

export function FileCard({ file, phase, progress, onCancel, onChange, rows }: { file: XFile; phase: FileState['phase']; progress: number; onCancel?: () => void; onChange?: () => void; rows?: number }) {
  const ok = phase === 'ready'
  return (
    <Card solid className={cx('p-4', ok && '!border-ok/30', phase === 'badformat' && '!border-bad/30')}>
      <div className="flex items-center gap-3">
        <XTile size={48} tone={phase === 'badformat' ? 'bad' : 'olive'} />
        <div className="flex-1 min-w-0">
          <div className="text-[14.5px] font-semibold text-forest break-all leading-snug">{file.name}</div>
          <div className="text-[12px] text-muted mt-0.5">{fmtSize(file.size)} · .{file.ext}{ok && rows !== undefined ? ` · ${rows} dòng dữ liệu` : ''}</div>
          <div className="mt-1.5">
            {phase === 'uploading' && <Badge tone="warn">Đang tải lên</Badge>}
            {ok && <Badge tone="ok" icon={<Check size={11} />}>Tải thành công</Badge>}
            {phase === 'badformat' && <Badge tone="bad">Sai định dạng</Badge>}
          </div>
        </div>
      </div>
      {phase === 'uploading' && (
        <div className="mt-3.5">
          <div className="h-2 rounded-full bg-soft overflow-hidden"><div className="h-full rounded-full bg-gradient-to-r from-olive to-nature transition-all duration-150" style={{ width: `${progress}%` }} /></div>
          <div className="flex items-center justify-between mt-2 text-[12px] text-muted"><span>Đang tải lên và đọc dữ liệu… {progress}%</span>{onCancel && <button onClick={onCancel} className="font-semibold text-bad flex items-center gap-1"><X size={13} />Hủy</button>}</div>
        </div>
      )}
      {ok && onChange && <button onClick={onChange} className="mt-3 text-[13px] font-semibold text-olive">Chọn file khác</button>}
    </Card>
  )
}

export function BadFormat({ file, onRetry }: { file: XFile; onRetry: () => void }) {
  return <ErrorState title={`COFIOS chưa đọc được file .${file.ext || 'không rõ'}`} msg="Chỉ hỗ trợ file Excel định dạng .xlsx hoặc .xls. Hãy mở file gốc trong Excel và chọn Lưu thành → Excel Workbook." action="Chọn file khác" onAction={onRetry} />
}

export const SummaryTile = ({ label, value, tone, active, onClick }: { label: string; value: ReactNode; tone: 'ok' | 'warn' | 'bad' | 'neutral' | 'brand'; active?: boolean; onClick?: () => void }) => {
  const c = { ok: 'text-ok', warn: 'text-warn', bad: 'text-bad', neutral: 'text-muted', brand: 'text-olive' }[tone]
  return (
    <button onClick={onClick} className={cx('flex-1 min-w-0 rounded-[16px] py-2.5 px-1 text-center transition border', active ? 'bg-white border-olive shadow-[0_8px_16px_-10px_rgba(39,51,33,.5)]' : 'bg-white/70 border-line')}>
      <div className={cx('num text-[20px] font-semibold leading-none', c)}>{value}</div>
      <div className="text-[11px] text-muted mt-1.5 leading-tight">{label}</div>
    </button>
  )
}

export const Notice = ({ tone = 'warn', icon, children }: { tone?: 'warn' | 'ok' | 'bad' | 'info'; icon?: ReactNode; children: ReactNode }) => (
  <div className={cx('flex gap-2.5 p-3.5 rounded-[16px] text-[12.5px] leading-relaxed', tone === 'warn' && 'bg-warn-bg text-warn', tone === 'ok' && 'bg-ok-bg text-ok', tone === 'bad' && 'bg-bad-bg text-bad', tone === 'info' && 'bg-soft text-forest')}>
    <span className="shrink-0 mt-0.5">{icon ?? <AlertCircle size={17} />}</span><div>{children}</div>
  </div>
)

