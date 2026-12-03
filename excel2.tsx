import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, CheckCircle2, ChevronRight, Download, Eye, FolderOpen, Landmark, Lock, PiggyBank, ReceiptText, RefreshCw, ScrollText, ShieldCheck, TriangleAlert, Users } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Checkbox, EmptyState, Field, Footer, KV, Page, SectionTitle, SelectBox, Chips, Stepper, SuccessMark, TextInput, TopBar, cx } from '../components/ui'
import { buildReport, buildXlsx, cancelUpload, customPeriodError, downloadXlsx, PERIODS, reconcile, REPORTS, synStore, type SyncKind, type SyncRow } from '../lib/excel'
import type { ExportParams, PeriodKey, ReportKind } from '../lib/types'
import { fmtDate, nowISO } from '../lib/format'
import { USERS } from '../lib/seed'
import { FileStep } from './excel'
import { Notice, SheetGrid, SummaryTile, XTile, money } from './excel-ui'

// ================================================================= X07 · Cấu hình xuất
const REP_ICON: Record<ReportKind, React.ReactNode> = { cashflow: <ArrowDownToLine size={20} />, dues: <Users size={20} />, budget: <PiggyBank size={20} />, tx: <ScrollText size={20} /> }

export function X07({ p }: { p?: Partial<ExportParams> & { fundId?: string } }) {
  const { s, nav } = useApp()
  const [report, setReport] = useState<ReportKind>(p?.report ?? 'cashflow')
  const [scope, setScope] = useState(p?.scope ?? p?.fundId ?? 'd2')
  const [period, setPeriod] = useState<PeriodKey>(p?.period ?? 'all')
  const [from, setFrom] = useState('2025-11-01')
  const [to, setTo] = useState('2025-11-12')
  const params: ExportParams = { report, scope, period, from: period === 'custom' ? from : undefined, to: period === 'custom' ? to : undefined }
  const err = customPeriodError(params)
  const built = useMemo(() => (err ? null : buildReport(s, params)), [s, report, scope, period, from, to])
  return (
    <Page top={<TopBar title="Xuất ra Excel" />} footer={
      <Footer><Btn size="lg" full disabled={!!err} onClick={() => nav.go('X08', params)} icon={<Download size={18} />}>Xuất file Excel</Btn></Footer>
    }>
      <div className="space-y-5">
        <Card solid className="p-4"><Stepper steps={['Loại báo cáo', 'Quỹ & kỳ', 'Tải file']} current={0} /></Card>
        <div>
          <h3 className="text-[16px] font-semibold text-forest mb-2.5 px-0.5">1. Chọn loại báo cáo</h3>
          <div className="grid grid-cols-2 gap-3">
            {REPORTS.map((r) => (
              <button key={r.key} onClick={() => setReport(r.key)} aria-pressed={report === r.key} className={cx('relative text-left rounded-[20px] p-3.5 border transition active:scale-[0.98]', report === r.key ? 'bg-white border-olive shadow-[0_12px_22px_-14px_rgba(62,79,43,.6)] ring-2 ring-nature/40' : 'bg-white/70 border-line')}>
                <span className={cx('size-10 rounded-[13px] grid place-items-center', report === r.key ? 'bg-olive text-lime' : 'bg-soft text-olive')}>{REP_ICON[r.key]}</span>
                <div className="text-[14px] font-semibold text-forest mt-2.5 leading-tight">{r.label}</div>
                <div className="text-[11.5px] text-muted mt-1 leading-snug">{r.desc}</div>
                {report === r.key && <span className="absolute top-3 right-3 size-5 rounded-full bg-olive text-white grid place-items-center"><Check size={12} strokeWidth={3} /></span>}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-forest mb-2.5 px-0.5">2. Quỹ cần xuất</h3>
          <SelectBox value={scope} onChange={setScope} options={[{ value: 'all', label: `Tất cả quỹ (${s.funds.length})` }, ...s.funds.map((f) => ({ value: f.id, label: f.name }))]} />
        </div>
        <div>
          <h3 className="text-[16px] font-semibold text-forest mb-2.5 px-0.5">3. Khoảng thời gian</h3>
          <Chips value={period} onChange={setPeriod} options={PERIODS} />
          {period === 'custom' && (
            <div className="grid grid-cols-2 gap-3 mt-3">
              <Field label="Từ ngày"><TextInput type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></Field>
              <Field label="Đến ngày"><TextInput type="date" value={to} min={from} max="2025-12-31" onChange={(e) => setTo(e.target.value)} /></Field>
            </div>
          )}
          {err && <div className="mt-2"><Notice tone="bad">{err}</Notice></div>}
        </div>
        {built && (
          <Card solid className="p-4">
            <div className="flex items-center gap-3"><XTile size={42} /><div className="min-w-0 flex-1"><div className="text-[13.5px] font-semibold text-forest">File sẽ gồm {built.sheets.length} trang tính</div><div className="text-[12px] text-muted truncate">{built.sheets.map((x) => x.name).join(' · ')}</div></div></div>
            <div className="grid grid-cols-3 gap-2 mt-3">
              {built.kpis.map((k) => <div key={k.label} className="rounded-[14px] bg-soft p-2.5"><div className="text-[10.5px] text-muted leading-tight">{k.label}</div><div className={cx('num text-[12px] font-semibold mt-1 leading-tight whitespace-nowrap', k.tone === 'ok' && 'text-ok', k.tone === 'bad' && 'text-bad', k.tone === 'warn' && 'text-warn', !k.tone && 'text-forest')}>{k.value}</div></div>)}
            </div>
            <div className="text-[11.5px] text-muted mt-2.5">{built.periodLabel}</div>
          </Card>
        )}
      </div>
    </Page>
  )
}

// ================================================================= X08 · Kết quả xuất
const GEN = ['Đang tổng hợp dữ liệu từ sổ quỹ', 'Đang dựng bảng tính và định dạng', 'Đang đóng gói file .xlsx']
export function X08({ p }: { p?: ExportParams }) {
  const { s, nav, act, showToast } = useApp()
  const params: ExportParams = p ?? { report: 'cashflow', scope: 'd2', period: 'all' }
  const built = useMemo(() => buildReport(s, params), [])
  const size = useMemo(() => buildXlsx(built.sheets).length, [built])
  const [step, setStep] = useState(0)
  const [showPrev, setShowPrev] = useState(true)
  const logged = useRef(false)
  const done = step >= GEN.length
  useEffect(() => {
    if (done) { if (!logged.current) { logged.current = true; act.logExcel({ kind: 'export', file: built.fileName, fundName: built.fundLabel, summary: `${built.title} · ${built.periodLabel.split(' (')[0]} · ${built.sheets.length} trang tính`, params }) } return }
    const t = setTimeout(() => setStep((x) => x + 1), 650)
    return () => clearTimeout(t)
  }, [step])
  const download = () => { downloadXlsx(built.fileName, built.sheets); showToast('Đã tải file xuống thiết bị') }
  const kb = `${Math.max(1, Math.round(size / 1024))} KB`
  return (
    <Page top={<TopBar title="Xuất ra Excel" onBack={() => nav.back()} />} footer={done ? (
      <Footer><Btn size="lg" full icon={<Download size={18} />} onClick={download}>Tải file xuống</Btn><Btn variant="secondary" full onClick={() => nav.popTo('X01')}>Về Kết nối Excel</Btn></Footer>
    ) : undefined}>
      {!done ? (
        <div className="flex flex-col items-center text-center pt-8">
          <div className="relative"><XTile size={84} /><span className="absolute -inset-2.5 rounded-[32px] border-2 border-nature border-t-transparent animate-spin" /></div>
          <h2 className="text-[20px] font-semibold text-forest mt-8">Đang tạo báo cáo…</h2>
          <p className="text-[13px] text-muted mt-1">{built.title} · {built.fundLabel}</p>
          <Card solid className="p-4 mt-6 w-full text-left space-y-3.5">
            {GEN.map((g, i) => (
              <div key={g} className="flex items-center gap-3">
                <span className={cx('size-6 rounded-full grid place-items-center shrink-0', i < step ? 'bg-olive text-white' : i === step ? 'border-2 border-olive border-t-transparent animate-spin' : 'border-2 border-line')}>{i < step && <Check size={13} strokeWidth={3} />}</span>
                <span className={cx('text-[13.5px]', i <= step ? 'text-forest font-medium' : 'text-muted')}>{g}</span>
              </div>
            ))}
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col items-center text-center pt-1"><SuccessMark size={72} /><h2 className="text-[21px] font-semibold text-forest mt-4">Báo cáo đã sẵn sàng</h2><p className="text-[13.5px] text-muted mt-1.5 px-4 leading-relaxed">Tạo thành công lúc {fmtDate(nowISO())}. Bạn có thể mở file bằng Excel, Google Sheets hoặc Numbers.</p></div>
          <Card solid className="p-4">
            <div className="flex items-center gap-3"><XTile size={48} /><div className="min-w-0 flex-1"><div className="text-[13px] font-semibold text-forest break-all leading-snug">{built.fileName}</div><div className="text-[12px] text-muted mt-0.5">{kb} · {built.sheets.length} trang tính · .xlsx</div></div></div>
            <div className="grid grid-cols-3 gap-2 mt-3.5">{built.kpis.map((k) => <div key={k.label} className="rounded-[14px] bg-soft p-2.5"><div className="text-[10.5px] text-muted leading-tight">{k.label}</div><div className={cx('num text-[12px] font-semibold mt-1 leading-tight whitespace-nowrap', k.tone === 'ok' && 'text-ok', k.tone === 'bad' && 'text-bad', k.tone === 'warn' && 'text-warn', !k.tone && 'text-forest')}>{k.value}</div></div>)}</div>
          </Card>
          <Card className="px-4 divide-y divide-line"><KV k="Loại báo cáo" v={built.title} /><KV k="Quỹ" v={built.fundLabel} /><KV k="Kỳ báo cáo" v={built.periodLabel} /></Card>
          <div>
            <button onClick={() => setShowPrev(!showPrev)} className="w-full flex items-center justify-between mb-2.5 px-0.5"><h3 className="text-[16px] font-semibold text-forest flex items-center gap-2"><Eye size={17} className="text-olive" />Xem trước file Excel</h3><span className="text-[12.5px] font-semibold text-olive">{showPrev ? 'Ẩn' : 'Hiện'}</span></button>
            {showPrev && <SheetGrid sheets={built.sheets} limit={13} />}
          </div>
          <Notice tone="info" icon={<ShieldCheck size={17} />}>File lấy dữ liệu từ sổ quỹ hiện tại; khoản chờ xử lý được ghi riêng để bạn đối chiếu. Lịch sử xuất được lưu trong Kết nối Excel.</Notice>
        </div>
      )}
    </Page>
  )
}

// ================================================================= X09 · Đồng bộ: chọn file
export function X09({ p }: { p?: { fundId?: string } }) {
  const { nav, s } = useApp()
  useEffect(() => { if (p?.fundId && synStore.get().phase === 'idle') synStore.set({ fundId: p.fundId }) }, [])
  return <FileStep mode="sync" onNext={() => { cancelUpload(); synStore.set({ choice: {}, result: undefined }); nav.go('X10') }} />
}

// ================================================================= sync helpers
const kindMeta: Record<SyncKind, { label: string; tone: 'ok' | 'warn' | 'brand' | 'neutral' }> = { new: { label: 'Mới', tone: 'brand' }, same: { label: 'Trùng khớp', tone: 'ok' }, diff: { label: 'Khác biệt', tone: 'warn' }, dup: { label: 'Trùng lặp', tone: 'neutral' } }
function useSync() {
  const { s } = useApp()
  const st = synStore.use()
  const fund = s.funds.find((f) => f.id === st.fundId) ?? s.funds[0]
  const rows = useMemo(() => reconcile(st.raw, st.mapping, fund), [st.raw, st.mapping, fund])
  return { st, fund, rows }
}
export function syncOps(rows: SyncRow[], choice: Record<number, { apply?: boolean; propose?: boolean; include?: boolean }>) {
  const adds = rows.filter((r) => r.kind === 'new' && choice[r.p.idx]?.include !== false)
  const updates = rows.filter((r) => r.kind === 'diff' && !r.locked && choice[r.p.idx]?.apply)
  const proposals = rows.filter((r) => r.kind === 'diff' && r.locked && choice[r.p.idx]?.propose)
  const keptDiff = rows.filter((r) => r.kind === 'diff' && !updates.includes(r) && !proposals.includes(r))
  return { adds, updates, proposals, keptDiff, total: adds.length + updates.length + proposals.length }
}
const NoSync = ({ back }: { back: () => void }) => (
  <Page top={<TopBar title="Đồng bộ dữ liệu" onBack={back} />}><EmptyState icon={<FolderOpen size={28} />} title="Chưa có file để đối chiếu" msg="Hãy chọn file Excel ở bước đầu tiên." action="Chọn file" onAction={back} /></Page>
)
const SYNC_STEPS = ['Chọn file', 'Đối chiếu', 'Xác nhận']
const CMP = ['Đang đọc các dòng trong file Excel', 'Đang so khớp với sổ quỹ trên COFIOS', 'Đang đánh dấu thay đổi và dòng trùng lặp']

// ================================================================= X10 · Đối chiếu
export function X10() {
  const { nav, s } = useApp()
  const { st, fund, rows } = useSync()
  const [step, setStep] = useState(0)
  const [tab, setTab] = useState<SyncKind | 'all'>('all')
  const comparing = step < CMP.length
  useEffect(() => { if (!comparing || st.phase !== 'ready') return; const t = setTimeout(() => setStep((x) => x + 1), 600); return () => clearTimeout(t) }, [step, st.phase])
  if (st.phase !== 'ready') return <NoSync back={() => nav.popTo('X09')} />
  if (comparing) return (
    <Page top={<TopBar title="Đối chiếu dữ liệu" onBack={() => nav.back()} />}>
      <div className="flex flex-col items-center text-center pt-8">
        <div className="flex items-center gap-3"><XTile size={64} /><RefreshCw size={24} className="text-olive animate-spin" /><span className="size-16 rounded-[20px] bg-forest text-lime grid place-items-center"><Landmark size={30} /></span></div>
        <h2 className="text-[20px] font-semibold text-forest mt-8">Đang đối chiếu dữ liệu…</h2>
        <p className="text-[13px] text-muted mt-1">{st.file?.name} ↔ {fund.name}</p>
        <Card solid className="p-4 mt-6 w-full text-left space-y-3.5">{CMP.map((g, i) => (
          <div key={g} className="flex items-center gap-3"><span className={cx('size-6 rounded-full grid place-items-center shrink-0', i < step ? 'bg-olive text-white' : i === step ? 'border-2 border-olive border-t-transparent animate-spin' : 'border-2 border-line')}>{i < step && <Check size={13} strokeWidth={3} />}</span><span className={cx('text-[13.5px]', i <= step ? 'text-forest font-medium' : 'text-muted')}>{g}</span></div>
        ))}</Card>
      </div>
    </Page>
  )
  const n = (k: SyncKind) => rows.filter((r) => r.kind === k).length
  const ops = syncOps(rows, st.choice)
  const rank = { diff: 0, new: 1, same: 2, dup: 3 }
  const list = rows.filter((r) => tab === 'all' || r.kind === tab).sort((a, b) => rank[a.kind] - rank[b.kind] || a.p.idx - b.p.idx)
  const setC = (i: number, c: { apply?: boolean; propose?: boolean; include?: boolean }) => synStore.set((x) => ({ choice: { ...x.choice, [i]: { ...x.choice[i], ...c } } }))
  const lockedDiff = rows.filter((r) => r.kind === 'diff' && r.locked).length
  return (
    <Page top={<TopBar title="Đối chiếu dữ liệu" onBack={() => nav.back()} />} footer={
      <Footer>
        <div className="flex items-center justify-between text-[12.5px] px-1"><span className="text-muted">Thay đổi sẽ áp dụng</span><b className="text-forest num">{ops.total}</b></div>
        <Btn size="lg" full disabled={!ops.total} onClick={() => nav.go('X11')} icon={<ArrowRight size={18} />}>Xem lại thay đổi</Btn>
        {!ops.total && <p className="text-[12px] text-muted text-center -mt-1">Chọn ít nhất một thay đổi để tiếp tục</p>}
      </Footer>
    }>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={SYNC_STEPS} current={1} /></Card>
        <div className="flex items-center gap-3 px-1"><XTile size={36} /><div className="min-w-0 flex-1"><div className="text-[13.5px] font-semibold text-forest truncate">{st.file?.name}</div><div className="text-[12px] text-muted truncate">So với {fund.name} · {rows.length} dòng</div></div></div>
        <div className="flex gap-2">
          <SummaryTile label="Mới" value={n('new')} tone="brand" active={tab === 'new'} onClick={() => setTab(tab === 'new' ? 'all' : 'new')} />
          <SummaryTile label="Khác biệt" value={n('diff')} tone="warn" active={tab === 'diff'} onClick={() => setTab(tab === 'diff' ? 'all' : 'diff')} />
          <SummaryTile label="Trùng khớp" value={n('same')} tone="ok" active={tab === 'same'} onClick={() => setTab(tab === 'same' ? 'all' : 'same')} />
          <SummaryTile label="Trùng lặp" value={n('dup')} tone="neutral" active={tab === 'dup'} onClick={() => setTab(tab === 'dup' ? 'all' : 'dup')} />
        </div>
        <Notice tone="info" icon={<ShieldCheck size={17} />}>COFIOS <b>không tự động ghi đè</b>. Dòng khác biệt giữ nguyên dữ liệu trên COFIOS cho tới khi bạn chọn cập nhật.{lockedDiff > 0 && ` ${lockedDiff} dòng thuộc giao dịch đã ghi sổ nên không thể ghi đè.`}</Notice>
        <div className="space-y-3">
          {list.map((r) => {
            const c = st.choice[r.p.idx] ?? {}
            const meta = kindMeta[r.kind]
            return (
              <Card solid key={r.p.idx} className={cx('p-3.5', r.kind === 'diff' && '!border-warn/40', (r.kind === 'same' || r.kind === 'dup') && 'bg-white/70')}>
                <div className="flex items-start gap-3">
                  <Avatar id={r.p.memberId ?? s.meId} size={38} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[13.5px] font-semibold text-forest truncate">{r.p.memberName}</span><Badge tone={meta.tone}>{meta.label}</Badge></div>
                    <div className="text-[12.5px] text-muted truncate">{r.p.dateLabel} · {r.p.desc}</div>
                  </div>
                  <div className={cx('num text-[13.5px] font-semibold shrink-0', r.p.dir === 'in' ? 'text-ok' : 'text-bad')}>{r.p.dir === 'in' ? '+' : '-'}{money(r.p.amount ?? 0)}</div>
                </div>
                {r.kind === 'same' && <div className="mt-2.5 text-[12px] text-ok flex items-center gap-1.5"><CheckCircle2 size={14} />Khớp với {r.match?.label}</div>}
                {r.kind === 'dup' && <div className="mt-2.5 text-[12px] text-muted flex items-center gap-1.5"><TriangleAlert size={14} />Dòng lặp trong file, tự động bỏ qua</div>}
                {r.kind === 'new' && (
                  <button onClick={() => setC(r.p.idx, { include: c.include === false })} className="mt-3 w-full flex items-center gap-2.5 p-2.5 rounded-[12px] bg-soft text-left"><Checkbox on={c.include !== false} /><span className="text-[12.5px] text-forest flex-1">{r.p.dir === 'in' ? 'Thêm vào hàng chờ đối chiếu của thủ quỹ' : 'Thêm vào hàng chờ phê duyệt chi'}</span></button>
                )}
                {r.kind === 'diff' && (
                  <div className="mt-3">
                    <div className="rounded-[14px] border border-line overflow-hidden text-[12.5px]">
                      <div className="grid grid-cols-[84px_1fr_1fr] bg-soft text-[11px] font-semibold text-muted"><span className="px-2.5 py-1.5">Nội dung</span><span className="px-2.5 py-1.5">Trên COFIOS</span><span className="px-2.5 py-1.5">Trong Excel</span></div>
                      {r.diffs.map((d) => (
                        <div key={d.field} className="grid grid-cols-[84px_1fr_1fr] border-t border-line items-stretch"><span className="px-2.5 py-2 text-muted">{d.field}</span><span className="px-2.5 py-2 text-forest break-words">{d.cos}</span><span className="px-2.5 py-2 bg-warn-bg text-warn font-semibold break-words">{d.xl}<span className="block text-[10px] font-medium uppercase tracking-wide">Thay đổi</span></span></div>
                      ))}
                    </div>
                    <div className="text-[11.5px] text-muted mt-1.5">Đối chiếu với {r.match?.label}</div>
                    {r.locked ? (
                      <div className="mt-2.5 space-y-2.5">
                        <div className="flex gap-2.5 p-3 rounded-[14px] bg-soft text-forest text-[12.5px] leading-snug"><Lock size={16} className="shrink-0 mt-0.5 text-olive" />Giao dịch đã ghi sổ và được phê duyệt. COFIOS giữ nguyên, không ghi đè.</div>
                        <button onClick={() => setC(r.p.idx, { propose: !c.propose })} className="w-full flex items-center gap-2.5 p-2.5 rounded-[12px] bg-white border border-line text-left"><Checkbox on={!!c.propose} /><span className="text-[12.5px] text-forest flex-1">Gửi đề xuất đảo bút toán để người phê duyệt xem xét</span></button>
                      </div>
                    ) : (
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <button onClick={() => setC(r.p.idx, { apply: false })} className={cx('h-10 rounded-[12px] text-[12.5px] font-semibold border transition', !c.apply ? 'bg-forest text-lime border-forest' : 'bg-white text-forest border-line')}>Giữ dữ liệu COFIOS</button>
                        <button onClick={() => setC(r.p.idx, { apply: true })} className={cx('h-10 rounded-[12px] text-[12.5px] font-semibold border transition', c.apply ? 'bg-olive text-white border-olive' : 'bg-white text-forest border-line')}>Cập nhật theo Excel</button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
          {!list.length && <EmptyState title="Không có dòng nào" msg="Không có dòng thuộc nhóm này." action="Xem tất cả" onAction={() => setTab('all')} />}
        </div>
      </div>
    </Page>
  )
}

// ================================================================= X11 · Xác nhận đồng bộ
export function X11() {
  const { nav, act, confirm } = useApp()
  const { st, fund, rows } = useSync()
  const [ok, setOk] = useState(false)
  if (st.phase !== 'ready') return <NoSync back={() => nav.popTo('X09')} />
  const ops = syncOps(rows, st.choice)
  const same = rows.filter((r) => r.kind === 'same').length
  const dup = rows.filter((r) => r.kind === 'dup').length
  const addIn = ops.adds.filter((r) => r.p.dir === 'in').length
  const run = () => confirm({ title: 'Xác nhận đồng bộ?', msg: `${ops.total} thay đổi sẽ được áp dụng cho ${fund.name}. Giao dịch đã ghi sổ không bị ghi đè.`, confirmLabel: 'Đồng bộ', onConfirm: () => {
    const summary = `${ops.adds.length} dòng mới · ${ops.updates.length} cập nhật · ${ops.proposals.length} đề xuất điều chỉnh · ${same} trùng khớp`
    act.excelSync(fund.id, st.file!.name, {
      adds: ops.adds.map((r) => ({ memberId: r.p.memberId, dir: r.p.dir!, amount: r.p.amount!, desc: r.p.desc, at: r.p.iso!, row: r.p.idx + 2 })),
      updates: ops.updates.map((r) => ({ src: r.match!.src as 'contrib' | 'request', id: r.match!.id, amount: r.p.amount!, desc: r.p.desc })),
      reversals: ops.proposals.map((r) => ({ txId: r.match!.id, reason: `Đối chiếu Excel (${st.file!.name}) ghi ${r.p.amount!.toLocaleString('vi-VN')}đ, sổ quỹ ghi ${r.match!.amount.toLocaleString('vi-VN')}đ` })),
      summary,
    })
    synStore.set({ result: { added: ops.adds.length, updated: ops.updates.length, proposed: ops.proposals.length, kept: ops.keptDiff.length, same, dup, file: st.file!.name, fundId: fund.id, fundName: fund.name, at: nowISO() } })
    nav.replace('X12')
  } })
  const Group = ({ icon, tone, title, sub, items }: { icon: React.ReactNode; tone: string; title: string; sub: string; items: SyncRow[] }) => items.length ? (
    <Card solid className="p-4">
      <div className="flex items-center gap-3"><span className={cx('size-10 rounded-[14px] grid place-items-center shrink-0', tone)}>{icon}</span><div className="flex-1 min-w-0"><div className="text-[14px] font-semibold text-forest">{title}</div><div className="text-[12px] text-muted leading-snug">{sub}</div></div><span className="num text-[20px] font-semibold text-forest">{items.length}</span></div>
      <div className="mt-3 divide-y divide-line border-t border-line">{items.slice(0, 3).map((r) => <div key={r.p.idx} className="flex items-center justify-between gap-3 py-2 text-[12.5px]"><span className="truncate text-forest">{(r.p.memberId && USERS[r.p.memberId]?.short) || r.p.memberName} · {r.p.desc}</span><span className="num font-semibold text-forest shrink-0">{r.diffs.find((d) => d.field === 'Số tiền') ? `${r.diffs.find((d) => d.field === 'Số tiền')!.cos} → ${r.diffs.find((d) => d.field === 'Số tiền')!.xl}` : money(r.p.amount ?? 0)}</span></div>)}{items.length > 3 && <div className="pt-2 text-[12px] text-muted">và {items.length - 3} dòng khác</div>}</div>
    </Card>
  ) : null
  return (
    <Page top={<TopBar title="Xác nhận đồng bộ" />} footer={<Footer><Btn size="lg" full disabled={!ok || !ops.total} onClick={run} icon={<Check size={18} />}>Xác nhận đồng bộ</Btn></Footer>}>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={SYNC_STEPS} current={2} /></Card>
        <div className="px-1"><div className="text-[13px] text-muted">Đồng bộ file</div><div className="text-[15px] font-semibold text-forest break-all">{st.file?.name}</div><div className="text-[12.5px] text-muted">vào {fund.name}</div></div>
        <Group icon={<ArrowDownToLine size={19} />} tone="bg-lime text-forest" title="Thêm dòng mới" sub={`${addIn} khoản thu chờ đối chiếu · ${ops.adds.length - addIn} khoản chi chờ phê duyệt`} items={ops.adds} />
        <Group icon={<RefreshCw size={19} />} tone="bg-warn-bg text-warn" title="Cập nhật theo Excel" sub="Chỉ áp dụng cho khoản đang chờ xử lý" items={ops.updates} />
        <Group icon={<ReceiptText size={19} />} tone="bg-soft text-olive" title="Đề xuất điều chỉnh" sub="Gửi người phê duyệt, giao dịch gốc vẫn giữ nguyên" items={ops.proposals} />
        <Card className="p-4">
          <div className="text-[13px] font-semibold text-forest mb-2">Không thay đổi</div>
          <div className="space-y-2 text-[12.5px] text-forest">
            <div className="flex items-center gap-2"><Lock size={14} className="text-olive" />Giao dịch đã ghi sổ: luôn giữ nguyên</div>
            <div className="flex items-center gap-2"><Check size={14} className="text-ok" />{same} dòng trùng khớp</div>
            {ops.keptDiff.length > 0 && <div className="flex items-center gap-2"><ShieldCheck size={14} className="text-olive" />{ops.keptDiff.length} dòng khác biệt giữ dữ liệu COFIOS</div>}
            {dup > 0 && <div className="flex items-center gap-2"><TriangleAlert size={14} className="text-muted" />{dup} dòng trùng lặp được bỏ qua</div>}
          </div>
        </Card>
        <button onClick={() => setOk(!ok)} className="w-full flex items-start gap-3 p-4 rounded-[18px] glass text-left"><Checkbox on={ok} /><span className="text-[13px] text-forest leading-snug">Tôi đã xem lại các thay đổi và đồng ý đồng bộ vào {fund.name}.</span></button>
      </div>
    </Page>
  )
}

// ================================================================= X12 · Đồng bộ thành công
export function X12() {
  const { nav } = useApp()
  const st = synStore.use()
  const r = st.result
  if (!r) return <NoSync back={() => nav.popTo('X09')} />
  const items = [['Dòng mới', r.added, 'text-olive'], ['Đã cập nhật', r.updated, 'text-warn'], ['Đề xuất điều chỉnh', r.proposed, 'text-forest'], ['Trùng khớp', r.same, 'text-ok']] as const
  return (
    <Page top={<TopBar title="Đồng bộ dữ liệu" onBack={() => nav.popTo('X01')} />} footer={
      <Footer><Btn size="lg" full onClick={() => nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: r.fundId } }])}>Mở quỹ để xử lý</Btn><Btn variant="secondary" full onClick={() => nav.popTo('X01')}>Về Kết nối Excel</Btn></Footer>
    }>
      <div className="flex flex-col items-center text-center pt-2"><SuccessMark /><h2 className="text-[22px] font-semibold text-forest mt-5">Đồng bộ hoàn tất</h2><p className="text-[14px] text-muted mt-2 px-3 leading-relaxed">Dữ liệu từ Excel đã được đối chiếu với {r.fundName}. Không có giao dịch đã ghi sổ nào bị ghi đè.</p></div>
      <div className="grid grid-cols-2 gap-3 mt-5">{items.map(([k, v, c]) => <Card solid key={k} className="p-4"><div className="text-[12px] text-muted">{k}</div><div className={`num text-[24px] font-semibold mt-0.5 ${c}`}>{v}</div></Card>)}</div>
      <Card className="px-4 mt-4 divide-y divide-line"><KV k="File" v={r.file} /><KV k="Quỹ" v={r.fundName} /><KV k="Giữ dữ liệu COFIOS" v={`${r.kept} dòng khác biệt`} /><KV k="Bỏ qua trùng lặp" v={`${r.dup} dòng`} /><KV k="Thời gian" v={fmtDate(r.at)} /></Card>
      <div className="mt-4"><Notice tone="info" icon={<ChevronRight size={17} />}>Muốn kiểm tra lại? Mở “Đồng bộ dữ liệu” với cùng file: các dòng vừa đồng bộ sẽ hiển thị là “Trùng khớp”.</Notice></div>
    </Page>
  )
}
