import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Check, ChevronRight, Download, FileDown, FileUp, FolderOpen, History, Lock, Pencil, RefreshCw, ShieldCheck, Sparkles, TriangleAlert, Undo2, Upload, Wand2 } from 'lucide-react'
import { useApp } from '../store'
import { Avatar, Badge, Btn, Card, Checkbox, EmptyState, Field, Footer, Hero, HeroBar, KV, Page, SectionTitle, SelectBox, Stepper, SuccessMark, TextInput, TopBar, cx } from '../components/ui'
import { autoMap, buildReport, cancelUpload, COLS, downloadXlsx, FIELDS, impStore, isIncluded, mappingProblems, parseRows, suggestAmount, synStore, templateSheets, type ColKey, type FieldKey, type Parsed, type RawRow } from '../lib/excel'
import { ago, fmtDate, nowISO } from '../lib/format'
import { BadFormat, FileCard, FilePickerSheet, Notice, RawGrid, SummaryTile, XTile, money } from './excel-ui'

const kindIcon = { import: <FileUp size={20} />, export: <FileDown size={20} />, sync: <RefreshCw size={20} /> }
const kindLabel = { import: 'Nhập Excel', export: 'Xuất Excel', sync: 'Đồng bộ' }
const IMP_STEPS = ['Chọn file', 'Xem trước', 'Kiểm tra', 'Xác nhận']

// ================================================================= X01 · Trung tâm Excel
export function X01({ p }: { p?: { fundId?: string } }) {
  const { s, nav, setSheet, showToast } = useApp()
  const fundId = p?.fundId ?? 'd2'
  const go = (id: string) => { if (id === 'X02') impStore.reset({ fundId }); nav.go(id, { fundId }) }
  const actions = [
    { id: 'X02', icon: <Upload size={22} />, title: 'Nhập từ Excel', desc: 'Đưa sổ thu – chi có sẵn vào COFIOS, kiểm tra lỗi trước khi nhập.', steps: 'Chọn file · Xem trước · Xác nhận', tag: 'Phổ biến' },
    { id: 'X07', icon: <Download size={22} />, title: 'Xuất ra Excel', desc: 'Tạo báo cáo thu – chi, công nợ, ngân sách hay giao dịch để nộp cho CLB.', steps: 'Chọn báo cáo · Chọn kỳ · Tải file' },
    { id: 'X09', icon: <RefreshCw size={22} />, title: 'Đồng bộ dữ liệu', desc: 'Đối chiếu file Excel của thủ quỹ với dữ liệu đang có trên COFIOS.', steps: 'Chọn file · Đối chiếu · Xác nhận' },
  ]
  const open = (l: (typeof s.excelLog)[number]) => setSheet({ title: l.file.length > 28 ? 'Chi tiết thao tác' : l.file, body: (
    <div className="space-y-4">
      <div className="flex items-center gap-3"><XTile size={46} /><div className="min-w-0"><div className="text-[14px] font-semibold text-forest break-all">{l.file}</div><div className="text-[12px] text-muted">{kindLabel[l.kind]} · {l.fundName}</div></div></div>
      <Card className="px-4 divide-y divide-line"><KV k="Thời gian" v={`${fmtDate(l.at)} · ${ago(l.at)}`} /><KV k="Thực hiện bởi" v={s.me.name} /><KV k="Kết quả" v={l.summary} /></Card>
      {l.kind === 'export' && l.params && <Btn full icon={<Download size={17} />} onClick={() => { const b = buildReport(s, l.params!); downloadXlsx(b.fileName, b.sheets); showToast('Đã tạo lại file từ dữ liệu hiện tại và tải xuống') }}>Tải lại file</Btn>}
      {l.kind === 'export' && <p className="text-[12px] text-muted">File được dựng lại từ dữ liệu hiện tại của quỹ.</p>}
    </div>
  ) })
  return (
    <Page pad={false} top={
      <Hero>
        <HeroBar title="Kết nối Excel" sub="Nhập · Xuất · Đồng bộ" />
        <div className="mt-5 flex items-center gap-2.5 text-lime">
          <span className="size-12 rounded-[16px] glass-dark grid place-items-center"><XTile size={30} tone="lime" /></span>
          <ArrowRight size={18} className="text-lime/60" />
          <span className="h-12 px-4 rounded-[16px] glass-dark grid place-items-center text-[14px] font-semibold tracking-[0.14em] font-logo">COFIOS</span>
          <ArrowRight size={18} className="text-lime/60" />
          <span className="size-12 rounded-[16px] glass-dark grid place-items-center"><XTile size={30} tone="lime" /></span>
        </div>
        <div className="mt-4 text-[22px] font-semibold text-lime leading-tight tracking-[-0.01em]">Không cần bỏ Excel.</div>
        <p className="text-[13px] text-white/75 mt-1.5 leading-relaxed">COFIOS giúp dữ liệu Excel của CLB minh bạch, có hệ thống và luôn đối chiếu được.</p>
      </Hero>
    }>
      <div className="px-5 pt-5 pb-[calc(2rem+var(--nav,0px))]">
        <SectionTitle>Bạn muốn làm gì?</SectionTitle>
        <div className="space-y-3">
          {actions.map((a) => (
            <Card key={a.id} solid onClick={() => go(a.id)} className="p-4">
              <div className="flex items-start gap-3.5">
                <span className="size-12 rounded-[16px] bg-olive text-lime grid place-items-center shrink-0 shadow-[0_10px_18px_-10px_rgba(62,79,43,.9)]">{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><span className="text-[16px] font-semibold text-forest">{a.title}</span>{a.tag && <Badge tone="brand">{a.tag}</Badge>}</div>
                  <p className="text-[13px] text-muted leading-snug mt-0.5">{a.desc}</p>
                  <div className="text-[11.5px] font-semibold text-olive mt-2">{a.steps}</div>
                </div>
                <ChevronRight size={18} className="text-muted mt-3 shrink-0" />
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-4 mt-4 flex items-center gap-3">
          <XTile size={42} tone="lime" />
          <div className="flex-1 min-w-0"><div className="text-[14px] font-semibold text-forest">File Excel mẫu</div><div className="text-[12px] text-muted leading-snug">Điền theo mẫu để COFIOS tự nhận đúng cột</div></div>
          <Btn size="sm" variant="secondary" icon={<Download size={15} />} onClick={() => { downloadXlsx('COFIOS_File-mau-nhap-thu-chi.xlsx', templateSheets()); showToast('Đã tải file mẫu COFIOS_File-mau-nhap-thu-chi.xlsx') }}>Tải mẫu</Btn>
        </Card>

        <SectionTitle>COFIOS bảo vệ dữ liệu của bạn</SectionTitle>
        <Card solid className="px-4 divide-y divide-line">
          {[[<Lock size={17} />, 'Giao dịch đã ghi sổ không bị ghi đè', 'Chỉ có thể điều chỉnh bằng giao dịch đảo, có người phê duyệt.'], [<ShieldCheck size={17} />, 'Dữ liệu nhập luôn chờ đối chiếu', 'Khoản thu chờ thủ quỹ, khoản chi chờ người phê duyệt.'], [<History size={17} />, 'Mọi thao tác được lưu lịch sử', 'Biết ai nhập, xuất hoặc đồng bộ file nào, lúc nào.']].map(([i, t, d]) => (
            <div key={t as string} className="flex items-start gap-3 py-3.5"><span className="size-9 rounded-[12px] bg-soft text-olive grid place-items-center shrink-0">{i}</span><div><div className="text-[13.5px] font-semibold text-forest">{t}</div><div className="text-[12px] text-muted leading-snug">{d}</div></div></div>
          ))}
        </Card>

        <SectionTitle>Hoạt động Excel gần đây</SectionTitle>
        <Card solid className="px-4 divide-y divide-line">
          {s.excelLog.slice(0, 5).map((l) => (
            <button key={l.id} onClick={() => open(l)} className="w-full flex items-start gap-3 py-3.5 text-left">
              <span className="size-10 rounded-[14px] bg-soft text-olive grid place-items-center shrink-0">{kindIcon[l.kind]}</span>
              <div className="flex-1 min-w-0"><div className="flex items-center gap-1.5"><span className="text-[13.5px] font-semibold text-forest">{kindLabel[l.kind]}</span><span className="text-[11.5px] text-muted">· {ago(l.at)}</span></div><div className="text-[12px] text-forest/80 truncate">{l.file}</div><div className="text-[11.5px] text-muted leading-snug mt-0.5">{l.summary}</div></div>
              <ChevronRight size={16} className="text-muted mt-2.5 shrink-0" />
            </button>
          ))}
          {!s.excelLog.length && <EmptyState icon={<FolderOpen size={28} />} title="Chưa có hoạt động" msg="Các lần nhập, xuất và đồng bộ sẽ xuất hiện ở đây." />}
        </Card>
      </div>
    </Page>
  )
}

// ================================================================= shared file-selection step
export function FileStep({ mode, onNext }: { mode: 'import' | 'sync'; onNext: () => void }) {
  const { s, nav, setSheet, showToast } = useApp()
  const store = mode === 'import' ? impStore : synStore
  const st = store.use()
  const fund = s.funds.find((f) => f.id === st.fundId) ?? s.funds[0]
  const busy = st.phase === 'uploading'
  const choose = () => setSheet({ title: 'Chọn file Excel', body: <FilePickerSheet mode={mode} store={store} /> })
  const isImp = mode === 'import'
  return (
    <Page top={<TopBar title={isImp ? 'Nhập từ Excel' : 'Đồng bộ dữ liệu'} onBack={() => { cancelUpload(); nav.back() }} />} footer={
      <Footer><Btn size="lg" full disabled={st.phase !== 'ready'} onClick={onNext} icon={isImp ? <ArrowRight size={18} /> : <RefreshCw size={18} />}>{isImp ? 'Xem trước dữ liệu' : 'Bắt đầu đối chiếu'}</Btn></Footer>
    }>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={isImp ? IMP_STEPS : ['Chọn file', 'Đối chiếu', 'Xác nhận']} current={0} /></Card>
        <Field label={isImp ? 'Nhập dữ liệu vào quỹ' : 'Đồng bộ với quỹ'} hint={st.phase !== 'idle' ? 'Hãy chọn quỹ trước khi tải file.' : undefined}>
          <div className={cx(st.phase !== 'idle' && 'opacity-60 pointer-events-none')}><SelectBox value={st.fundId} onChange={(v) => store.set({ fundId: v })} options={s.funds.map((f) => ({ value: f.id, label: f.name }))} /></div>
        </Field>

        {st.phase === 'idle' && (
          <div className="rounded-[26px] border-2 border-dashed border-nature bg-white/60 p-6 flex flex-col items-center text-center">
            <XTile size={72} />
            <div className="text-[16px] font-semibold text-forest mt-4">Chưa có file nào được chọn</div>
            <p className="text-[13px] text-muted mt-1 leading-relaxed">{isImp ? 'Kéo thả hoặc chọn file Excel chứa sổ thu – chi của CLB.' : 'Chọn file Excel của thủ quỹ để đối chiếu với sổ quỹ trên COFIOS.'}</p>
            <div className="flex gap-1.5 mt-3"><Badge tone="brand">.xlsx</Badge><Badge tone="brand">.xls</Badge><Badge>Tối đa 10 MB</Badge></div>
            <Btn size="lg" className="mt-5" icon={<Upload size={18} />} onClick={choose}>Tải file Excel lên</Btn>
          </div>
        )}
        {st.file && st.phase !== 'idle' && st.phase !== 'badformat' && <FileCard file={st.file} phase={st.phase} progress={st.progress} rows={st.raw.length} onCancel={() => { cancelUpload(); store.set({ phase: 'idle', file: undefined, progress: 0 }) }} onChange={busy ? undefined : choose} />}
        {st.file && st.phase === 'badformat' && <><FileCard file={st.file} phase="badformat" progress={0} /><BadFormat file={st.file} onRetry={choose} /></>}
        {st.phase === 'ready' && <Notice tone="ok" icon={<Check size={17} />}>{isImp ? `Đã đọc ${st.raw.length} dòng, 6 cột từ trang tính đầu tiên. Bước tiếp theo: xem trước và ghép cột.` : `Đã đọc ${st.raw.length} dòng. COFIOS sẽ so với sổ của ${fund.name} nhưng chưa thay đổi gì cho tới khi bạn xác nhận.`}</Notice>}

        {!isImp && (
          <Card className="p-4">
            <div className="text-[13px] font-semibold text-forest mb-2.5">Quy tắc đồng bộ an toàn</div>
            {[[<Lock size={15} />, 'Giao dịch đã ghi sổ không bao giờ bị ghi đè'], [<TriangleAlert size={15} />, 'Dữ liệu khác biệt chỉ đổi khi bạn chọn rõ ràng'], [<Check size={15} />, 'Dòng trùng lặp tự động bỏ qua']].map(([i, t]) => <div key={t as string} className="flex items-center gap-2.5 py-1.5 text-[12.5px] text-forest"><span className="text-olive">{i}</span>{t}</div>)}
          </Card>
        )}
        {isImp && st.phase === 'idle' && (
          <button onClick={() => { const b = templateSheets(); downloadXlsx('COFIOS_File-mau-nhap-thu-chi.xlsx', b); showToast('Đã tải file mẫu xuống thiết bị') }} className="w-full flex items-center gap-3 p-3.5 rounded-[18px] glass text-left">
            <span className="size-10 rounded-[14px] bg-lime text-forest grid place-items-center"><Sparkles size={18} /></span>
            <span className="flex-1"><span className="block text-[13.5px] font-semibold text-forest">Chưa có file? Tải file mẫu Excel</span><span className="block text-[12px] text-muted">Điền sẵn 3 dòng ví dụ và hướng dẫn từng cột</span></span>
            <Download size={18} className="text-olive" />
          </button>
        )}
      </div>
    </Page>
  )
}
const NoFile = ({ back }: { back: () => void }) => (
  <Page top={<TopBar title="Nhập từ Excel" onBack={back} />}><EmptyState icon={<FolderOpen size={28} />} title="Chưa có file Excel" msg="Hãy chọn file ở bước đầu tiên để tiếp tục." action="Chọn file" onAction={back} /></Page>
)
const useImp = () => {
  const { s } = useApp()
  const st = impStore.use()
  const fund = s.funds.find((f) => f.id === st.fundId) ?? s.funds[0]
  const parsed = useMemo(() => parseRows(st.raw, st.mapping, fund), [st.raw, st.mapping, fund])
  const included = parsed.filter((x) => isIncluded(x, st.override[x.idx]))
  return { st, fund, parsed, included }
}

// ================================================================= X02 · Chọn file
export function X02({ p }: { p?: { fundId?: string } }) {
  const { nav } = useApp()
  useEffect(() => { if (p?.fundId && impStore.get().phase === 'idle') impStore.set({ fundId: p.fundId }) }, [])
  return <FileStep mode="import" onNext={() => nav.go('X03')} />
}

// ================================================================= X03 · Xem trước & ghép cột
export function X03() {
  const { nav } = useApp()
  const { st, parsed } = useImp()
  const [all, setAll] = useState(false)
  if (st.phase !== 'ready') return <NoFile back={() => nav.back()} />
  const m = st.mapping
  const problems = mappingProblems(m)
  const mapped = FIELDS.filter((f) => m[f.key]).length
  const sug = suggestAmount(st.headers, m)
  const setMap = (k: FieldKey, v: ColKey | '') => impStore.set((x) => ({ mapping: { ...x.mapping, [k]: v } }))
  const opts = [{ value: '', label: '— Chưa ghép —' }, ...COLS.map((c) => ({ value: c, label: `Cột ${c} · ${st.headers[c]}` }))]
  return (
    <Page top={<TopBar title="Xem trước & ghép cột" />} footer={<Footer><Btn size="lg" full disabled={problems.length > 0} onClick={() => nav.go('X04')} icon={<ArrowRight size={18} />}>Kiểm tra dữ liệu</Btn></Footer>}>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={IMP_STEPS} current={1} /></Card>
        <div className="flex items-center gap-3 px-1"><XTile size={36} /><div className="min-w-0 flex-1"><div className="text-[13.5px] font-semibold text-forest truncate">{st.file?.name}</div><div className="text-[12px] text-muted">Trang tính 1 · {st.raw.length} dòng · 6 cột</div></div></div>

        <div>
          <div className="flex items-center justify-between mb-2 px-0.5"><h3 className="text-[16px] font-semibold text-forest">Dữ liệu trong file</h3><span className="text-[12px] text-muted">Vuốt ngang để xem hết</span></div>
          <RawGrid headers={st.headers} raw={st.raw} mapping={m} parsed={parsed} limit={all ? st.raw.length : 6} />
          {st.raw.length > 6 && <button onClick={() => setAll(!all)} className="w-full text-center text-[12.5px] font-semibold text-olive py-2">{all ? 'Thu gọn' : `Xem tất cả ${st.raw.length} dòng`}</button>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2 px-0.5"><h3 className="text-[16px] font-semibold text-forest">Ghép cột dữ liệu</h3><Badge tone={problems.length ? 'warn' : 'ok'}>{mapped}/6 đã ghép</Badge></div>
          <Notice tone="info" icon={<Wand2 size={17} />}>COFIOS tự nhận diện cột theo tiêu đề. Bạn có thể đổi lại nếu cột nào ghép chưa đúng.</Notice>
          <Card solid className="p-4 mt-3 space-y-4">
            {FIELDS.map((f) => (
              <div key={f.key}>
                <div className="flex items-center justify-between mb-1.5"><span className="text-[13px] font-semibold text-forest">{f.label}{f.required && <span className="text-bad"> *</span>}</span><span className={cx('text-[11.5px] font-semibold flex items-center gap-1', m[f.key] ? 'text-ok' : f.required ? 'text-bad' : 'text-muted')}>{m[f.key] ? <><Check size={13} />Đã ghép</> : f.required ? 'Cần ghép' : 'Tùy chọn'}</span></div>
                <SelectBox value={m[f.key]} onChange={(v) => setMap(f.key, v as ColKey | '')} options={opts} />
                <div className="text-[11.5px] text-muted mt-1">{f.hint}</div>
              </div>
            ))}
          </Card>
          {sug && <button onClick={() => setMap('amount', sug)} className="mt-3 w-full flex items-center gap-2.5 p-3 rounded-[16px] bg-lime/60 text-forest text-left"><Sparkles size={17} className="text-olive shrink-0" /><span className="text-[12.5px] flex-1 leading-snug">Gợi ý: cột <b>{sug} · {st.headers[sug]}</b> có thể là “Số tiền”. Ghép để COFIOS đối chiếu chéo với thu/chi.</span><span className="text-[12.5px] font-semibold text-olive">Dùng</span></button>}
          <button onClick={() => impStore.set({ mapping: autoMap(st.headers) })} className="mt-2 w-full text-center text-[12.5px] font-semibold text-olive py-2">Ghép lại tự động</button>
          {problems.length > 0 && <div className="mt-1"><Notice tone="bad">{problems.map((x) => <div key={x}>{x}</div>)}</Notice></div>}
        </div>
      </div>
    </Page>
  )
}

// ================================================================= X04 · Kiểm tra dữ liệu
const tone = (x: Parsed['status']) => (x === 'error' ? 'bad' : x === 'warn' ? 'warn' : x === 'dup' ? 'neutral' : 'ok')
const label = (x: Parsed['status']) => ({ ok: 'Hợp lệ', warn: 'Cảnh báo', error: 'Lỗi', dup: 'Trùng lặp' })[x]

function EditRow({ idx }: { idx: number }) {
  const { s, setSheet, showToast } = useApp()
  const st = impStore.get()
  const fund = s.funds.find((f) => f.id === st.fundId) ?? s.funds[0]
  const [row, setRow] = useState<RawRow>({ ...st.raw[idx] })
  const live = parseRows([row], st.mapping, fund)[0]
  const keys: FieldKey[] = ['member', 'date', 'desc', 'income', 'expense']
  const save = () => { impStore.set((x) => ({ raw: x.raw.map((r, i) => (i === idx ? row : r)) })); setSheet(null); showToast(live.status === 'error' ? 'Đã lưu, dòng này vẫn còn lỗi' : `Đã sửa dòng ${idx + 2}`, live.status === 'error' ? 'bad' : 'ok') }
  return (
    <div className="space-y-3.5">
      {keys.filter((k) => st.mapping[k]).map((k) => {
        const col = st.mapping[k] as ColKey
        const err = live.issues.find((i) => i.field === k && i.level === 'error')
        return <Field key={k} label={FIELDS.find((f) => f.key === k)!.label} error={err?.msg}><TextInput value={row[col]} error={!!err} onChange={(e) => setRow({ ...row, [col]: e.target.value })} placeholder={k === 'date' ? 'dd/mm/yyyy' : ''} /></Field>
      })}
      {live.status === 'ok' && <Notice tone="ok" icon={<Check size={17} />}>Dòng hợp lệ, sẵn sàng nhập.</Notice>}
      {live.status !== 'ok' && live.status !== 'error' && <Notice tone="warn">{live.issues.map((i) => <div key={i.msg}>{i.msg}</div>)}</Notice>}
      <Btn full size="lg" onClick={save}>Lưu thay đổi</Btn>
      <p className="text-[12px] text-muted text-center">Chỉnh sửa này chỉ áp dụng trong COFIOS, file Excel gốc trên máy bạn không bị thay đổi.</p>
    </div>
  )
}

export function X04() {
  const { nav, setSheet, confirm } = useApp()
  const { st, parsed, included } = useImp()
  const [f, setF] = useState<'all' | Parsed['status']>('all')
  if (st.phase !== 'ready') return <NoFile back={() => nav.popTo('X02')} />
  const cnt = (k: Parsed['status']) => parsed.filter((x) => x.status === k).length
  const rank = { error: 0, warn: 1, dup: 2, ok: 3 }
  const list = parsed.filter((x) => f === 'all' || x.status === f).sort((a, b) => rank[a.status] - rank[b.status] || a.idx - b.idx)
  const setOv = (i: number, v?: 'skip' | 'include') => impStore.set((x) => { const o = { ...x.override }; if (v) o[i] = v; else delete o[i]; return { override: o } })
  const errors = cnt('error')
  const next = () => errors > 0 ? confirm({ title: `Bỏ qua ${errors} dòng lỗi?`, msg: 'Các dòng còn lỗi sẽ không được nhập. Bạn có thể quay lại sửa từng dòng để nhập đầy đủ hơn.', confirmLabel: 'Bỏ qua & tiếp tục', cancelLabel: 'Quay lại sửa', onConfirm: () => nav.go('X05') }) : nav.go('X05')
  return (
    <Page top={<TopBar title="Kiểm tra dữ liệu" />} footer={
      <Footer>
        <div className="flex items-center justify-between text-[12.5px] px-1"><span className="text-muted">Sẽ nhập <b className="text-forest num">{included.length}</b>/{parsed.length} dòng</span>{errors > 0 && <span className="text-bad font-semibold">{errors} dòng lỗi chưa sửa</span>}</div>
        <Btn size="lg" full disabled={!included.length} onClick={next} icon={<ArrowRight size={18} />}>Tiếp tục xác nhận</Btn>
      </Footer>
    }>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={IMP_STEPS} current={2} /></Card>
        <div className="flex gap-2">
          <SummaryTile label="Hợp lệ" value={cnt('ok')} tone="ok" active={f === 'ok'} onClick={() => setF(f === 'ok' ? 'all' : 'ok')} />
          <SummaryTile label="Cảnh báo" value={cnt('warn')} tone="warn" active={f === 'warn'} onClick={() => setF(f === 'warn' ? 'all' : 'warn')} />
          <SummaryTile label="Lỗi" value={errors} tone="bad" active={f === 'error'} onClick={() => setF(f === 'error' ? 'all' : 'error')} />
          <SummaryTile label="Trùng lặp" value={cnt('dup')} tone="neutral" active={f === 'dup'} onClick={() => setF(f === 'dup' ? 'all' : 'dup')} />
        </div>
        {errors > 0 ? <Notice tone="bad" icon={<TriangleAlert size={17} />}>Có {errors} dòng thiếu hoặc sai định dạng. Hãy sửa trực tiếp hoặc bỏ qua, COFIOS sẽ không nhập các dòng này.</Notice> : <Notice tone="ok" icon={<Check size={17} />}>Không còn lỗi. Bạn có thể tiếp tục xác nhận.</Notice>}
        <div className="space-y-3">
          {list.map((x) => {
            const inc = isIncluded(x, st.override[x.idx])
            return (
              <Card solid key={x.idx} className={cx('p-3.5', x.status === 'error' && '!border-bad/30', x.status === 'warn' && '!border-warn/30', !inc && 'opacity-80')}>
                <div className="flex items-start gap-3">
                  <span className="size-9 rounded-[12px] bg-soft text-muted grid place-items-center text-[11.5px] font-semibold num shrink-0">{x.idx + 2}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[14px] font-semibold text-forest truncate">{x.memberName || <i className="text-bad not-italic">Chưa có tên</i>}</span><Badge tone={tone(x.status)}>{label(x.status)}</Badge></div>
                    <div className="text-[12.5px] text-muted truncate">{x.dateLabel || '—'} · {x.desc || 'Chưa có nội dung'}</div>
                  </div>
                  <div className={cx('num font-semibold text-[14px] shrink-0', x.dir === 'in' ? 'text-ok' : x.dir === 'out' ? 'text-bad' : 'text-muted')}>{x.amount ? `${x.dir === 'in' ? '+' : '-'}${money(x.amount)}` : '—'}</div>
                </div>
                {x.issues.length > 0 && <div className="mt-2.5 space-y-1">{x.issues.map((i) => <div key={i.msg} className={cx('text-[12px] flex gap-1.5 leading-snug', i.level === 'error' ? 'text-bad' : i.level === 'warn' ? 'text-warn' : 'text-muted')}><TriangleAlert size={13} className="shrink-0 mt-0.5" />{i.msg}</div>)}</div>}
                {x.status === 'ok' ? (
                  <div className="mt-1.5 flex justify-end">{inc ? <button onClick={() => setOv(x.idx, 'skip')} className="text-[12px] font-semibold text-muted">Bỏ qua dòng này</button> : <button onClick={() => setOv(x.idx)} className="text-[12px] font-semibold text-olive flex items-center gap-1"><Undo2 size={13} />Đã bỏ qua · Nhập lại</button>}</div>
                ) : <div className="flex gap-2 mt-3">
                  {x.status === 'error' && <><Btn size="sm" icon={<Pencil size={14} />} onClick={() => setSheet({ title: `Sửa dòng ${x.idx + 2}`, body: <EditRow idx={x.idx} /> })}>Sửa dòng này</Btn></>}
                  {x.status === 'warn' && <><Btn size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setSheet({ title: `Sửa dòng ${x.idx + 2}`, body: <EditRow idx={x.idx} /> })}>Sửa</Btn>{inc ? <Btn size="sm" variant="ghost" onClick={() => setOv(x.idx, 'skip')}>Bỏ qua dòng</Btn> : <Btn size="sm" variant="lime" icon={<Undo2 size={14} />} onClick={() => setOv(x.idx)}>Nhập lại</Btn>}</>}
                  {x.status === 'dup' && (x.dupOf?.locked ? <span className="text-[12px] text-muted flex items-center gap-1.5"><Lock size={13} />Đã ghi sổ, không nhập lại</span> : inc ? <Btn size="sm" variant="ghost" onClick={() => setOv(x.idx, 'skip')}>Bỏ qua dòng</Btn> : <Btn size="sm" variant="secondary" onClick={() => setOv(x.idx, 'include')}>Vẫn nhập dòng này</Btn>)}
                </div>}
              </Card>
            )
          })}
          {!list.length && <EmptyState title="Không có dòng nào" msg="Không có dòng thuộc nhóm này." action="Xem tất cả" onAction={() => setF('all')} />}
        </div>
      </div>
    </Page>
  )
}

// ================================================================= X05 · Xác nhận nhập
export function X05() {
  const { nav, act, confirm, showToast, s } = useApp()
  const { st, fund, parsed, included } = useImp()
  const [ok, setOk] = useState(false)
  if (st.phase !== 'ready') return <NoFile back={() => nav.popTo('X02')} />
  const ins = included.filter((x) => x.dir === 'in')
  const outs = included.filter((x) => x.dir === 'out')
  const sum = (a: Parsed[]) => a.reduce((t, x) => t + (x.amount ?? 0), 0)
  const skipped = parsed.length - included.length
  const run = () => confirm({ title: `Nhập ${included.length} dòng vào ${fund.name}?`, msg: 'Dữ liệu được đưa vào hàng chờ đối chiếu. Số dư chính thức của quỹ chưa thay đổi cho tới khi thủ quỹ và người phê duyệt xác nhận.', confirmLabel: 'Xác nhận nhập', onConfirm: async () => {
    try {
      const r = await act.excelImport(fund.id, st.file!.name, included.map((x) => ({ memberId: x.memberId, dir: x.dir!, amount: x.amount!, desc: x.desc, at: x.iso!, row: x.idx + 2 })))
      impStore.set({ result: { total: parsed.length, included: included.length, skipped, contribs: r.contribs, requests: r.requests, sumIn: sum(ins), sumOut: sum(outs), file: st.file!.name, fundId: fund.id, fundName: fund.name, at: nowISO() } })
      nav.replace('X06')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Không thể nhập dữ liệu.', 'bad')
    }
  } })
  return (
    <Page top={<TopBar title="Xác nhận nhập" />} footer={<Footer><Btn size="lg" full disabled={!ok || !included.length} onClick={run} icon={<Check size={18} />}>Xác nhận nhập {included.length} dòng</Btn></Footer>}>
      <div className="space-y-4">
        <Card solid className="p-4"><Stepper steps={IMP_STEPS} current={3} /></Card>
        <Card solid className="p-5">
          <div className="flex items-center gap-3"><XTile size={44} /><div className="min-w-0"><div className="text-[14px] font-semibold text-forest truncate">{st.file?.name}</div><div className="text-[12px] text-muted">Nhập vào {fund.name}</div></div></div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-[16px] bg-ok-bg p-3"><div className="text-[11.5px] text-ok flex items-center gap-1"><ArrowDownToLine size={13} />{ins.length} khoản thu</div><div className="num text-[18px] font-semibold text-ok mt-0.5">+{money(sum(ins))}</div></div>
            <div className="rounded-[16px] bg-bad-bg p-3"><div className="text-[11.5px] text-bad flex items-center gap-1"><ArrowUpRight size={13} />{outs.length} khoản chi</div><div className="num text-[18px] font-semibold text-bad mt-0.5">-{money(sum(outs))}</div></div>
          </div>
          {skipped > 0 && <div className="mt-3 text-[12.5px] text-muted flex items-center gap-1.5"><TriangleAlert size={14} className="text-warn" />Bỏ qua {skipped} dòng (lỗi {parsed.filter((x) => x.status === 'error').length}, trùng lặp hoặc do bạn chọn)</div>}
        </Card>

        <div>
          <h3 className="text-[16px] font-semibold text-forest mb-2.5 px-0.5">Điều gì xảy ra sau khi nhập?</h3>
          <Card solid className="px-4 divide-y divide-line">
            <div className="flex gap-3 py-3.5"><span className="size-9 rounded-[12px] bg-ok-bg text-ok grid place-items-center shrink-0"><ArrowDownToLine size={17} /></span><div><div className="text-[13.5px] font-semibold text-forest">{ins.length} khoản thu → chờ thủ quỹ đối chiếu</div><div className="text-[12px] text-muted leading-snug">Thủ quỹ so khớp sao kê rồi mới ghi vào sổ quỹ.</div></div></div>
            <div className="flex gap-3 py-3.5"><span className="size-9 rounded-[12px] bg-warn-bg text-warn grid place-items-center shrink-0"><ArrowUpRight size={17} /></span><div><div className="text-[13.5px] font-semibold text-forest">{outs.length} khoản chi → chờ người phê duyệt</div><div className="text-[12px] text-muted leading-snug">Cần bổ sung hóa đơn khi phê duyệt. Chưa trừ số dư.</div></div></div>
            <div className="flex gap-3 py-3.5"><span className="size-9 rounded-[12px] bg-soft text-olive grid place-items-center shrink-0"><Lock size={17} /></span><div><div className="text-[13.5px] font-semibold text-forest">Số dư chính thức không đổi</div><div className="text-[12px] text-muted leading-snug">Sổ quỹ hiện có không bị ghi đè hay chỉnh sửa.</div></div></div>
          </Card>
        </div>

        <div>
          <h3 className="text-[16px] font-semibold text-forest mb-2.5 px-0.5">Xem nhanh dữ liệu sẽ nhập</h3>
          <Card solid className="px-4 divide-y divide-line">
            {included.slice(0, 4).map((x) => (
              <div key={x.idx} className="flex items-center gap-3 py-3"><Avatar id={x.memberId ?? s.meId} size={34} /><div className="flex-1 min-w-0"><div className="text-[13px] font-semibold text-forest truncate">{x.desc}</div><div className="text-[11.5px] text-muted">{x.memberName} · {x.dateLabel}</div></div><div className={cx('num text-[13px] font-semibold', x.dir === 'in' ? 'text-ok' : 'text-bad')}>{x.dir === 'in' ? '+' : '-'}{money(x.amount!)}</div></div>
            ))}
            {included.length > 4 && <div className="py-3 text-[12.5px] text-muted text-center">và {included.length - 4} dòng khác</div>}
          </Card>
        </div>

        <button onClick={() => setOk(!ok)} className="w-full flex items-start gap-3 p-4 rounded-[18px] glass text-left"><Checkbox on={ok} /><span className="text-[13px] text-forest leading-snug">Tôi đã kiểm tra dữ liệu và đồng ý nhập {included.length} dòng này vào {fund.name}.</span></button>
      </div>
    </Page>
  )
}

// ================================================================= X06 · Nhập thành công
export function X06() {
  const { nav } = useApp()
  const st = impStore.use()
  const r = st.result
  if (!r) return <NoFile back={() => nav.popTo('X01')} />
  return (
    <Page top={<TopBar title="Nhập từ Excel" onBack={() => nav.popTo('X01')} />} footer={
      <Footer><Btn size="lg" full onClick={() => nav.setStack([{ id: 'D01' }, { id: 'D02', p: { id: r.fundId } }])}>Mở quỹ để xử lý</Btn><Btn variant="secondary" full onClick={() => { impStore.reset({ fundId: r.fundId }); nav.replace('X02', { fundId: r.fundId }) }}>Nhập file khác</Btn></Footer>
    }>
      <div className="flex flex-col items-center text-center pt-2">
        <SuccessMark />
        <h2 className="text-[22px] font-semibold text-forest mt-5">Nhập dữ liệu thành công</h2>
        <p className="text-[14px] text-muted mt-2 px-3 leading-relaxed">{r.included} dòng từ file Excel đã vào {r.fundName}. Các khoản này đang chờ đối chiếu, số dư chính thức chưa thay đổi.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-5">
        <Card solid className="p-4"><div className="text-[12px] text-muted">Khoản thu chờ đối chiếu</div><div className="num text-[22px] font-semibold text-ok mt-0.5">{r.contribs}</div><div className="num text-[12px] text-muted">+{money(r.sumIn)}</div></Card>
        <Card solid className="p-4"><div className="text-[12px] text-muted">Khoản chi chờ phê duyệt</div><div className="num text-[22px] font-semibold text-warn mt-0.5">{r.requests}</div><div className="num text-[12px] text-muted">-{money(r.sumOut)}</div></Card>
      </div>
      <Card className="px-4 mt-4 divide-y divide-line"><KV k="File" v={r.file} /><KV k="Quỹ" v={r.fundName} /><KV k="Đã nhập" v={`${r.included}/${r.total} dòng`} strong /><KV k="Bỏ qua" v={`${r.skipped} dòng`} /><KV k="Thời gian" v={fmtDate(r.at)} /><KV k="Trạng thái" v={<Badge tone="warn">Chờ đối chiếu / phê duyệt</Badge>} /></Card>
      <div className="mt-4"><Notice tone="info" icon={<ShieldCheck size={17} />}>Thông báo đã gửi tới thủ quỹ và người phê duyệt. Bạn có thể theo dõi trong mục “Đang chờ xử lý” của quỹ.</Notice></div>
    </Page>
  )
}
