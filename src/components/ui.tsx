import { ReactNode, useEffect, useRef, useState } from "react";

/* ===== الأيقونات: شبكة 24px، خط 1.5px، نهايات مستديرة ===== */
const P: Record<string, ReactNode> = {
  cell: (<><circle cx="12" cy="12" r="9" /><circle cx="10.5" cy="11" r="3" /><path d="M16 15.5h.01M15.5 8h.01" /></>),
  flower: (<><circle cx="12" cy="12" r="2.2" /><ellipse cx="12" cy="6" rx="2.4" ry="3.2" /><ellipse cx="12" cy="6" rx="2.4" ry="3.2" transform="rotate(72 12 12)" /><ellipse cx="12" cy="6" rx="2.4" ry="3.2" transform="rotate(144 12 12)" /><ellipse cx="12" cy="6" rx="2.4" ry="3.2" transform="rotate(216 12 12)" /><ellipse cx="12" cy="6" rx="2.4" ry="3.2" transform="rotate(288 12 12)" /></>),
  chromosome: (<><path d="M8 3.5l8 17M16 3.5l-8 17" /><circle cx="12" cy="12" r="1.3" /></>),
  egg: (<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></>),
  sperm: (<><ellipse cx="8" cy="8" rx="3.6" ry="2.4" transform="rotate(45 8 8)" /><path d="M10.5 10.5c3.5 3.5 1.5 6.5 5 6.5s3 3.5 5 4" /></>),
  microscope: (<><path d="M9.5 3l3 1-3 9-3-1z" /><path d="M5 21h14M12 21v-2.5M8 12.5a5.5 5.5 0 009.5 3.5" /></>),
  timer: (<><circle cx="12" cy="13.5" r="7.5" /><path d="M12 9.5v4l2.5 2M9.5 2.5h5" /></>),
  moon: <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />,
  sun: (<><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>),
  book: (<><path d="M4 5.5A2.5 2.5 0 016.5 3H20v16H6.5A2.5 2.5 0 004 21.5z" /><path d="M4 21.5V5.5M8 7.5h8" /></>),
  scale: (<><path d="M12 3v18M6 21h12M5 7h14" /><path d="M5 7l-3 7a3.5 3 0 006 0zM19 7l-3 7a3.5 3 0 006 0z" /></>),
  alert: (<><path d="M12 3.5l9.5 16.5h-19z" /><path d="M12 10v4.5M12 17.5h.01" /></>),
  leaf: (<><path d="M20 4C9 4 4 9.5 4 15c0 2 .8 3.5 2 5 6.5 0 14-3 14-16z" /><path d="M4 21c3-5 6.5-8 11-10" /></>),
  game: (<><rect x="3" y="7" width="18" height="11" rx="4" /><path d="M8 10.5v4M6 12.5h4M15.5 11.5h.01M18 13.5h.01" /></>),
  exam: (<><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h3" /></>),
  play: <path d="M7 4.5v15l12-7.5z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  next: <path d="M6 5l9 7-9 7zM18 5v14" />,
  prev: <path d="M18 5l-9 7 9 7zM6 5v14" />,
  reset: <path d="M4 12a8 8 0 108-8H8M8 1.5L4.5 4.5 8 8" />,
  check: <path d="M4.5 12.5l5 5 10-11" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  bulb: (<><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" /></>),
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" /></>),
  home: <path d="M3.5 11L12 3.5l8.5 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6" />,
  drop: <path d="M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z" />,
  flask: (<><path d="M9.5 3h5M10.5 3v6L5 19a1.5 1.5 0 001.3 2h11.4a1.5 1.5 0 001.3-2l-5.5-10V3" /><path d="M8 15h8" /></>),
  layers: <path d="M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5" />,
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5h.01" /></>),
  trophy: (<><path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4a3 3 0 003.5 4M17 6h3a3 3 0 01-3.5 4M12 14v4M8 21h8M9.5 18h5" /></>),
  link: <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />,
  chev: <path d="M15 5l-7 7 7 7" />,
};
export function Icon({ n, size = 24, className = "", sw = 1.5 }: { n: string; size?: number; className?: string; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      {P[n] ?? P.cell}
    </svg>
  );
}

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="14" cy="20" r="10" stroke="var(--em)" strokeWidth="2" />
      <circle cx="27" cy="20" r="10" stroke="var(--te)" strokeWidth="2" />
      <path d="M12 15l5 10M17 15l-5 10" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="30" cy="20" r="3" fill="var(--am)" />
    </svg>
  );
}

/* ===== رمز العدد الصبغي: ن = دائرة مفرغة، 2ن = ممتلئة، 3ن = ممتلئة بحلقة ===== */
export type PV = "n" | "2n" | "3n";
export function normP(v: string): PV {
  const s = v.trim();
  if (s === "3ن" || s === "3n") return "3n";
  if (s === "2ن" || s === "2n") return "2n";
  return "n";
}
export const PLAB: Record<PV, string> = { n: "ن", "2n": "2ن", "3n": "3ن" };
export function PloidyGlyph({ v, size = 14 }: { v: PV; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" style={{ flex: "none" }}>
      <circle cx="8" cy="8" r="4.2" fill={v === "n" ? "none" : "currentColor"} stroke="currentColor" strokeWidth="1.6" />
      {v === "3n" && <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.2" />}
    </svg>
  );
}
export function Ploidy({ v, size = 14, className = "" }: { v: string; size?: number; className?: string }) {
  const p = normP(v);
  return (
    <span className={`ploidy ${className}`} dir="rtl">
      <PloidyGlyph v={p} size={size} />
      <bdi>{PLAB[p]}</bdi>
    </span>
  );
}

/* نص غني: **مصطلح** و @@ (راجع الكتاب) و ن / 2ن / 3ن */
export function Rich({ t }: { t: string }) {
  const parts = t.split(/(\*\*[^*]+\*\*|@@|(?<![\u0600-\u06FF0-9])[23]?ن(?![\u0600-\u06FF]))/g);
  return (
    <>
      {parts.map((s, i) => {
        if (!s) return null;
        if (s.startsWith("**")) return <strong key={i} className="term">{s.slice(2, -2)}</strong>;
        if (s === "@@") return <span key={i} className="tag-review">راجع الكتاب</span>;
        if (/^[23]?ن$/.test(s)) return <Ploidy key={i} v={s} />;
        return <span key={i}>{s}</span>;
      })}
    </>
  );
}
export const TermTag = () => <span className="tag-term">مصطلح الوزارة</span>;

/* ===== ظهور تدريجي ===== */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${on ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

/* تهيئة كسولة: لا نركّب المحاكي إلا عند الاقتراب منه */
export function Lazy({ children, minH = 320 }: { children: ReactNode; minH?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} style={{ minHeight: on ? undefined : minH }}>{on ? children : null}</div>;
}

/* ===== المتحكم الخطوي المشترك ===== */
export function useStepper(n: number, ms = 2400) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    if (i >= n - 1) { setPlaying(false); return; }
    const id = setTimeout(() => setI((x) => Math.min(n - 1, x + 1)), ms / speed);
    return () => clearTimeout(id);
  }, [playing, i, speed, n, ms]);
  useEffect(() => { if (i > n - 1) setI(Math.max(0, n - 1)); }, [n, i]);
  return {
    i, n, playing, speed, setSpeed,
    go: (v: number) => { setPlaying(false); setI(Math.max(0, Math.min(n - 1, v))); },
    play: () => { if (i >= n - 1) setI(0); setPlaying(true); },
    pause: () => setPlaying(false),
    next: () => { setPlaying(false); setI((x) => Math.min(n - 1, x + 1)); },
    prev: () => { setPlaying(false); setI((x) => Math.max(0, x - 1)); },
    reset: () => { setPlaying(false); setI(0); },
  };
}
export type Stepper = ReturnType<typeof useStepper>;

export function SimControls({ st, label = "الخطوة" }: { st: Stepper; label?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="أزرار التحكم في المحاكاة">
      <button className="btn btn-p" onClick={() => (st.playing ? st.pause() : st.play())} aria-label={st.playing ? "إيقاف مؤقت" : "تشغيل"}>
        <Icon n={st.playing ? "pause" : "play"} size={20} />
        <span className="hidden sm:inline">{st.playing ? "إيقاف" : "تشغيل"}</span>
      </button>
      <button className="btn" onClick={st.prev} disabled={st.i === 0} aria-label="خطوة للخلف"><Icon n="next" size={20} /></button>
      <button className="btn" onClick={st.next} disabled={st.i >= st.n - 1} aria-label="خطوة للأمام"><Icon n="prev" size={20} /></button>
      <button className="btn" onClick={st.reset} aria-label="إعادة"><Icon n="reset" size={20} /></button>
      <div className="flex items-center gap-1" role="group" aria-label="السرعة">
        {[0.5, 1, 2].map((s) => (
          <button key={s} className="chip fl" aria-pressed={st.speed === s} onClick={() => st.setSpeed(s)} style={{ padding: "0 10px" }}>×{s}</button>
        ))}
      </div>
      <div className="flex-1 min-w-[160px] flex items-center gap-2">
        <input type="range" min={0} max={st.n - 1} value={st.i} onChange={(e) => st.go(+e.target.value)} aria-label={`${label} (شريط زمني)`} />
        <span className="fl muted text-sm whitespace-nowrap">{st.i + 1}/{st.n}</span>
      </div>
    </div>
  );
}

export type Proc = "ميتوزي" | "ميوزي" | "إخصاب" | string;
export function ProcBadge({ proc }: { proc?: Proc }) {
  if (!proc) return null;
  const cls = proc.includes("ميتوز") ? "bg-em-soft t-em" : proc.includes("ميوز") ? "bg-te-soft t-te" : proc.includes("إخصاب") ? "bg-am-soft" : "";
  return <span className={`fu rounded-full px-3 py-1 text-base font-extrabold ${cls}`} style={{ border: "1px solid var(--hair)" }}>{proc}</span>;
}

export function Narr({ what, why, p, proc }: { what: string; why?: string; p?: string; proc?: Proc }) {
  return (
    <div className="solid r14 p-4 mt-4" aria-live="polite" style={{ borderRadius: 14 }}>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="eyebrow">العدد الصبغي الآن</span>
        {p ? <span className="rounded-full px-3 py-1 fu font-extrabold text-lg" style={{ border: "1px solid var(--hair)" }}><Ploidy v={p} size={16} /></span> : <span className="muted">—</span>}
        <span className="eyebrow ms-2">العملية</span>
        {proc ? <ProcBadge proc={proc} /> : <span className="muted">—</span>}
      </div>
      <p className="fade-up" key={what}><span className="fu font-extrabold t-em">ماذا يحدث الآن؟ </span><Rich t={what} /></p>
      {why && <p className="fade-up mt-1" key={why}><span className="fu font-extrabold t-te">لماذا؟ </span><Rich t={why} /></p>}
    </div>
  );
}

export function SimFrame({ title, fig, children, note }: { title: string; fig?: string; children: ReactNode; note?: string }) {
  return (
    <section className="glass sim my-8" aria-label={title}>
      <header className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <h3 className="fu text-2xl font-black">{title}</h3>
        {fig && <span className="fig-no">FIG. {fig}</span>}
      </header>
      {children}
      {note && <p className="marginalia mt-4">{note}</p>}
    </section>
  );
}

export function InfoCard({ info, onClose }: { info: { t: string; d: string } | null; onClose: () => void }) {
  if (!info) return <p className="muted text-sm mt-3">انقر على أي جزء في الرسم لتظهر بطاقة مصطلحه ووظيفته.</p>;
  return (
    <div className="solid r14 p-4 mt-3 pop flex items-start gap-3" style={{ borderRadius: 14, borderColor: "var(--am)" }} role="status">
      <div className="flex-1">
        <div className="fu font-black text-xl"><span className="term">{info.t}</span><TermTag /></div>
        <p className="mt-1"><Rich t={info.d} /></p>
      </div>
      <button className="btn" onClick={onClose} aria-label="إغلاق البطاقة"><Icon n="x" size={18} /></button>
    </div>
  );
}

export function ProgressRing({ value, size = 44 }: { value: number; size?: number }) {
  const r = size / 2 - 4;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`نسبة الإنجاز ${Math.round(value * 100)}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--hair)" strokeWidth="3.5" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--em)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset .6s" }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="fl" style={{ fontSize: size * 0.28, fontWeight: 700, fill: "var(--ink)" }}>{Math.round(value * 100)}</text>
    </svg>
  );
}

/* ثلاثة أسئلة: أداة اختيار مفردة سريعة */
export function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
