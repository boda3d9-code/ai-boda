import { ReactNode } from "react";
import { Icon, Logo, ProgressRing } from "./ui";
import { toggleTheme, useStore } from "../lib/store";
import { traps } from "../data/traps";

export const GATES = [
  { to: "lab", name: "مختبر الدروس", short: "الدروس", icon: "microscope" },
  { to: "compare", name: "موسوعة المقارنات", short: "المقارنات", icon: "scale" },
  { to: "traps", name: "الفخاخ ونقاط اللخبطة", short: "الفخاخ", icon: "alert" },
  { to: "atlas", name: "أطلس الكائنات", short: "الأطلس", icon: "leaf" },
  { to: "games", name: "ساحة الألعاب", short: "الألعاب", icon: "game" },
  { to: "exam", name: "معمل الامتحانات", short: "الامتحان", icon: "exam" },
];

export function useProgress() {
  const s = useStore();
  const l = Object.values(s.lessons).filter(Boolean).length / 4;
  const t = Object.values(s.traps).filter(Boolean).length / traps.length;
  const g = Object.keys(s.games).length / 5;
  const e = Math.min(1, s.attempts.length / 2);
  return { value: l * 0.4 + t * 0.2 + g * 0.2 + e * 0.2, l, t, g, e };
}

export function Nav({ page }: { page: string }) {
  const s = useStore();
  const pr = useProgress();
  return (
    <>
      <header className="glass fixed top-2 inset-x-2 md:inset-x-4 z-40 flex items-center gap-3 px-3 py-2" style={{ borderRadius: 20 }}>
        <a href="#/" className="flex items-center gap-2 min-h-[44px]" aria-label="الصفحة الرئيسية">
          <Logo />
          <span className="fd text-lg leading-none hidden sm:block">التكاثر<br /><span className="fu text-xs font-extrabold muted">أحياء ٣ ثانوي · 2027</span></span>
        </a>
        <nav className="hidden lg:flex items-center gap-1 mx-auto" aria-label="البوابات الست">
          {GATES.map((g) => (
            <a key={g.to} href={`#/${g.to}`} className={`chip ${page === g.to ? "on" : ""}`} aria-current={page === g.to ? "page" : undefined} style={{ border: page === g.to ? undefined : "1px solid transparent" }}>
              <Icon n={g.icon} size={20} />{g.name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 ms-auto lg:ms-0">
          <ProgressRing value={pr.value} />
          <button className="btn" onClick={toggleTheme} aria-label={s.theme === "dark" ? "التبديل إلى الوضع الفاتح" : "التبديل إلى وضع المجهر الليلي"} aria-pressed={s.theme === "dark"}>
            <Icon n={s.theme === "dark" ? "sun" : "moon"} size={22} />
          </button>
        </div>
      </header>
      <nav className="glass fixed bottom-2 inset-x-2 z-40 grid grid-cols-6 lg:hidden px-1 py-1" style={{ borderRadius: 20 }} aria-label="البوابات الست">
        {GATES.map((g) => (
          <a key={g.to} href={`#/${g.to}`} aria-current={page === g.to ? "page" : undefined} className="flex flex-col items-center justify-center gap-0 min-h-[52px] rounded-xl" style={{ background: page === g.to ? "color-mix(in srgb, var(--em) 16%, transparent)" : undefined, color: page === g.to ? "var(--em)" : "var(--ink2)" }}>
            <Icon n={g.icon} size={22} />
            <span className="fu font-extrabold" style={{ fontSize: 11, lineHeight: 1.3 }}>{g.short}</span>
          </a>
        ))}
      </nav>
    </>
  );
}

export function Footer() {
  return (
    <footer className="wrap mt-24 mb-28 lg:mb-8 relative z-10">
      <div className="glass p-6 md:p-8 grid gap-4 md:grid-cols-[1.4fr_1fr] items-center">
        <div>
          <div className="flex items-center gap-3"><Logo size={40} /><span className="fd text-2xl">التكاثر في الكائنات الحية</span></div>
          <p className="muted mt-2 text-[15px]">مرجع تفاعلي لأحياء الصف الثالث الثانوي (دفعة 2027). المحتوى يتبع كتاب الوزارة، وما يحتاج تأكيداً موسوم بـ «راجع الكتاب».</p>
          <a href="#/review" className="chip mt-3 inline-flex"><Icon n="link" size={18} /> نقاط تحتاج مراجعة بالكتاب</a>
        </div>
        <div className="md:text-end">
          <p className="fu font-black text-lg leading-loose">
            مطور الموقع : عبدالرحمن خليفة <span className="muted mx-1">|</span> رقم تواصل : <bdi dir="ltr" className="fl">+201012599587</bdi>
          </p>
        </div>
      </div>
    </footer>
  );
}

export function PageHead({ eyebrow, title, lead, no }: { eyebrow: string; title: string; lead?: string; no?: string }) {
  return (
    <header className="relative pt-28 pb-8 wrap">
      {no && <div className="hero-no absolute -top-2 start-2 md:start-8 text-[9rem] md:text-[16rem] fd" aria-hidden="true">{no}</div>}
      <div className="relative">
        <div className="eyebrow mb-2">{eyebrow}</div>
        <h1 className="fd" style={{ fontSize: "clamp(2.2rem, 6vw, 4.6rem)" }}>{title}</h1>
        {lead && <p className="prose-ar muted mt-3 text-lg">{lead}</p>}
      </div>
    </header>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return <main className="relative z-10 min-h-[70vh]">{children}</main>;
}
