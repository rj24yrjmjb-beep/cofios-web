import { useEffect, useState } from "react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { Provider, useApp } from "./store";
import { SCREENS, MODULES } from "./screens";
import { BottomNav, Btn, DialogView, Logo, SheetView, ToastView, cx } from "./components/ui";
import { FLOWS, PERSONA_LABEL } from "./flows";
import { Docs, type DocTab } from "./docs";
import { fmtTime, now } from "./lib/format";
import { prepareDemo } from "./lib/excel";

const DEMO_MODE = true;

function StatusBar({ light }: { light: boolean }) {
  const [t, setT] = useState(fmtTime(now().toISOString()));
  useEffect(() => {
    const i = setInterval(() => setT(fmtTime(now().toISOString())), 20000);
    return () => clearInterval(i);
  }, []);
  return (
    <div
      className={cx(
        "absolute top-0 inset-x-0 h-[47px] px-7 flex items-end justify-between pb-1.5 z-[55] pointer-events-none",
        light ? "text-white" : "text-ink",
      )}
    >
      <span className="text-[15px] font-semibold num">{t}</span>
      <span className="absolute left-1/2 -translate-x-1/2 top-2.5 w-[110px] h-[30px] rounded-full bg-black" />
      <span className="flex items-center gap-1.5">
        <Signal size={16} />
        <Wifi size={16} />
        <BatteryFull size={20} />
      </span>
    </div>
  );
}

function Screens({ bare = false }: { bare?: boolean }) {
  const { stack, dir, sheet } = useApp();
  const top = stack[stack.length - 1];
  const def = SCREENS[top.id];
  const navMap = {
    home: "home",
    spend: "spend",
    fund: "fund",
    neutral: null,
    none: undefined,
  } as const;
  const showNav = def.nav !== "none";
  return (
    <>
      {!bare && <StatusBar light={def.tone === "light"} />}
      <div
        className="flex-1 min-h-0 relative"
        style={{ ["--nav" as any]: showNav ? "104px" : "0px" }}
      >
        {stack.map((r, i) => {
          const D = SCREENS[r.id];
          const C = D.C;
          const isTop = i === stack.length - 1;
          return (
            <div
              key={r.k}
              className={cx(
                "absolute inset-0",
                !isTop && "hidden",
                isTop && (dir === "back" ? "anim-back" : "anim-in"),
              )}
              aria-hidden={!isTop}
            >
              <C p={r.p} />
            </div>
          );
        })}
      </div>
      {showNav && <BottomNav active={navMap[def.nav] as any} />}
      {!bare && (
        <div className="pointer-events-none absolute bottom-2 inset-x-0 flex justify-center z-[56]">
          <span className="h-[5px] w-[134px] rounded-full bg-ink/80" />
        </div>
      )}
      <SheetView />
      <DialogView />
      <ToastView />
    </>
  );
}

function Phone() {
  const [h, setH] = useState(typeof window === "undefined" ? 900 : window.innerHeight);
  const [w, setW] = useState(typeof window === "undefined" ? 1200 : window.innerWidth);
  useEffect(() => {
    const f = () => {
      setH(window.innerHeight);
      setW(window.innerWidth);
    };
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, []);
  const mobile = w < 520;
  if (mobile)
    return (
      <div className="fixed inset-0 bg-paper flex flex-col overflow-hidden">
        <Screens bare />
      </div>
    );
  const scale = Math.min(1, (h - 150) / 852);
  return (
    <div style={{ width: 393 * scale + 24, height: 852 * scale + 24 }} className="shrink-0">
      <div
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: 393 + 24,
          height: 852 + 24,
        }}
      >
        <div className="p-3 rounded-[58px] bg-[#1b2314] shadow-[0_40px_80px_-30px_rgba(39,51,33,.7),inset_0_0_0_2px_#3a4a2c]">
          <div className="relative w-[393px] h-[852px] rounded-[46px] overflow-hidden bg-paper flex flex-col isolate">
            <Screens />
          </div>
        </div>
      </div>
    </div>
  );
}

function Launcher() {
  const { act, s, stack, nav } = useApp();
  const top = stack[stack.length - 1];
  const jump = (id: string) => {
    const def = SCREENS[id];
    if (def.module === "A") return nav.reset(id, def.demo);
    if (id === "C05")
      act.saveDraft({
        scope: "g1",
        title: "Ăn tối cuối tuần",
        amount: 450000,
        payerId: "u0",
        category: "Ăn uống",
        date: "2025-11-12",
        memberIds: ["u0", "u1", "u2"],
        note: "",
      });
    if (def.module === "X") prepareDemo(id);
    const root =
      def.module === "C" ? "C01" : def.module === "D" ? "D01" : def.module === "X" ? "X01" : "H01";
    nav.setStack(id === root ? [{ id }] : [{ id: root }, { id, p: def.demo }]);
  };
  const mods = Object.entries(MODULES).map(([m, label]) => ({
    m,
    label,
    ids: Object.keys(SCREENS).filter((k) => SCREENS[k].module === m),
  }));
  return (
    <>
      <aside className="w-full lg:w-[290px] shrink-0 space-y-4">
        <div className="rounded-[24px] bg-white/70 border border-white p-4 shadow-sm">
          <div className="text-[14px] font-semibold text-forest">Điểm bắt đầu</div>
          <p className="text-[12px] text-muted mt-1 mb-3 leading-snug">
            Mỗi điểm bắt đầu khởi tạo lại dữ liệu mẫu. Vai trò quỹ được xác định ở đây, không có nút
            đổi vai trò trong ứng dụng.
          </p>
          <div className="space-y-3">
            {FLOWS.map((f) => (
              <div key={f.n} className="rounded-[16px] bg-soft/70 p-3">
                <div className="text-[13px] font-semibold text-forest">
                  {f.n}. {f.name}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {f.starts.map((st) => (
                    <button
                      key={st.label}
                      onClick={() => act.startPersona(st.persona, st.session, st.screen)}
                      className="min-h-8 py-1.5 px-3 rounded-full bg-olive text-white text-[12px] font-semibold leading-tight text-left hover:bg-forest transition"
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[20px] bg-forest text-lime px-4 py-3 text-[12.5px]">
          Vai trò hiện tại trong quỹ: <b>{PERSONA_LABEL[s.persona]}</b>
          <div className="text-lime/70 mt-0.5">
            Màn hình: {top.id} · {SCREENS[top.id].title}
          </div>
        </div>
      </aside>
      <aside className="w-full lg:w-[290px] shrink-0">
        <div className="rounded-[24px] bg-white/70 border border-white p-4 shadow-sm lg:max-h-[calc(100vh-150px)] overflow-y-auto">
          <div className="text-[14px] font-semibold text-forest">
            {Object.keys(SCREENS).length} màn hình
          </div>
          <p className="text-[12px] text-muted mt-1 mb-3">
            Chỉ dành cho bản trình diễn: nhảy nhanh tới từng màn hình.
          </p>
          {mods.map((g) => (
            <div key={g.m} className="mb-3">
              <div className="text-[12px] font-semibold text-forest mb-1.5">{g.label}</div>
              <div className="flex flex-wrap gap-1.5">
                {g.ids.map((id) => (
                  <button
                    key={id}
                    title={SCREENS[id].title}
                    onClick={() => jump(id)}
                    className={cx(
                      "h-8 px-2.5 rounded-[10px] text-[12px] font-semibold border transition",
                      top.id === id
                        ? "bg-forest text-lime border-forest"
                        : "bg-white text-forest border-line hover:border-nature",
                    )}
                  >
                    {id}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

const TABS: { v: DocTab | "proto"; l: string }[] = [
  { v: "proto", l: "Prototype" },
  { v: "cover", l: "Giới thiệu" },
  { v: "ds", l: "Design system" },
  { v: "ia", l: "Kiến trúc thông tin" },
  { v: "lib", l: "Thành phần" },
  { v: "flows", l: "Luồng" },
];

function Shell() {
  const [tab, setTab] = useState<DocTab | "proto">("proto");
  const { act, s, dataStatus, refreshData, nav } = useApp();
  const w = typeof window === "undefined" ? 1200 : window.innerWidth;
  if (!DEMO_MODE) {
    if (s.session && dataStatus === "error") {
      return (
        <div className="fixed inset-0 bg-[#e8f0e2] grid place-items-center px-5">
          <div className="w-full max-w-[440px] rounded-[28px] bg-white/80 border border-white p-6 text-center shadow-xl">
            <div className="flex justify-center">
              <Logo size={64} />
            </div>
            <h1 className="text-[21px] font-semibold text-forest mt-5">
              Backend chưa được kích hoạt
            </h1>
            <p className="text-[14px] text-muted leading-relaxed mt-2">
              COFIOS chưa kết nối được API dữ liệu. Hãy chạy migration và deploy Edge Function theo
              tệp <b>BACKEND_SETUP.md</b>, sau đó thử lại.
            </p>
            <Btn full size="lg" className="mt-6" onClick={() => void refreshData()}>
              Thử kết nối lại
            </Btn>
            <Btn
              full
              variant="secondary"
              className="mt-2"
              onClick={() => {
                act.logout();
                nav.reset("A02");
              }}
            >
              Đăng xuất
            </Btn>
          </div>
        </div>
      );
    }
    return (
      <div className="fixed inset-0 bg-[#e8f0e2] flex justify-center overflow-hidden">
        <div className="relative w-full max-w-[760px] h-full bg-paper flex flex-col overflow-hidden shadow-[0_0_60px_-30px_rgba(39,51,33,.45)]">
          <Screens bare />
        </div>
      </div>
    );
  }
  if (w < 520) return <Phone />;
  return (
    <div
      className="min-h-full"
      style={{
        background:
          "radial-gradient(70% 50% at 20% 0%, #dcffbf80 0%, transparent 70%), radial-gradient(60% 50% at 100% 100%, #a0c48555 0%, transparent 70%), #eef4e8",
      }}
    >
      <header className="sticky top-0 z-40 bg-paper/80 backdrop-blur-xl border-b border-line">
        <div className="max-w-[1280px] mx-auto px-5 h-[64px] flex items-center gap-5 overflow-x-auto">
          <div className="flex items-center gap-2.5 shrink-0">
            <Logo size={30} />
            <span className="font-logo text-[24px] tracking-[0.14em] text-forest">COFIOS</span>
            <span className="text-[12px] text-muted hidden xl:inline">
              Split with Ease, Share with Peace.
            </span>
          </div>
          <nav className="flex gap-1.5 ml-2">
            {TABS.map((t) => (
              <button
                key={t.v}
                onClick={() => setTab(t.v)}
                className={cx(
                  "h-9 px-3.5 rounded-full text-[13px] font-semibold whitespace-nowrap transition",
                  tab === t.v ? "bg-forest text-lime" : "text-forest hover:bg-soft",
                )}
              >
                {t.l}
              </button>
            ))}
          </nav>
        </div>
      </header>
      {tab === "proto" ? (
        <main className="max-w-[1280px] mx-auto px-5 py-6 flex flex-col lg:flex-row gap-6 items-center lg:items-start lg:justify-center">
          <Launcher />
          <div className="order-first lg:order-none lg:sticky lg:top-[88px]">
            <Phone />
          </div>
        </main>
      ) : (
        <Docs
          tab={tab}
          onRun={(p, sess, scr) => {
            act.startPersona(p, sess, scr);
            setTab("proto");
          }}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Provider>
      <Shell />
    </Provider>
  );
}
