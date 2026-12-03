import { useState } from "react";
import { InfoCard, Narr, Ploidy, PloidyGlyph, SimControls, SimFrame, normP, useStepper } from "../components/ui";

export interface Stage {
  id: number; x: number; y: number; label: string; p: string; proc?: string; arrow?: string;
  what: string; why: string; cells: string[];
}
export interface LifeCfg {
  title: string; fig: string; w: number; h: number; note?: string;
  zones?: { x: number; y: number; w: number; h: number; label: string }[];
  stages: Stage[];
}

const arrowColor = (t?: string) => (t?.includes("ميوز") ? "var(--te)" : t?.includes("ميتوز") ? "var(--em)" : t?.includes("إخصاب") ? "var(--am)" : "var(--ink2)");

function Lifecycle({ cfg }: { cfg: LifeCfg }) {
  const st = useStepper(cfg.stages.length, 3200);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const s = cfg.stages[st.i];
  const n = cfg.stages.length;
  return (
    <SimFrame title={cfg.title} fig={cfg.fig} note={cfg.note}>
      <div className="solid p-2" style={{ borderRadius: 14 }}>
        <svg viewBox={`0 0 ${cfg.w} ${cfg.h}`} role="img" aria-label={cfg.title} style={{ width: "100%" }}>
          <defs>
            <marker id={`ah-${cfg.fig}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink2)" /></marker>
          </defs>
          {cfg.zones?.map((z, k) => (
            <g key={k}>
              <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="18" fill="color-mix(in srgb, var(--em) 6%, transparent)" stroke="var(--hair)" strokeDasharray="5 5" />
              <text x={z.x + z.w - 14} y={z.y + 22} textAnchor="end" style={{ fontSize: 13, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>{z.label}</text>
            </g>
          ))}
          {cfg.stages.map((a, k) => {
            const b = cfg.stages[(k + 1) % n];
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            const dx = b.x - a.x, dy = b.y - a.y;
            const len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const bend = Math.abs(dy) > 100 ? 0 : 0;
            const cx = mx + nx * bend, cy = my + ny * bend;
            const ux = dx / len, uy = dy / len;
            const x1 = a.x + ux * 30, y1 = a.y + uy * 30, x2 = b.x - ux * 34, y2 = b.y - uy * 34;
            const active = (st.i + 0) % n === ((k + 1) % n);
            const lab = b.arrow;
            return (
              <g key={"a" + k}>
                <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} fill="none" stroke={active ? arrowColor(lab) : "var(--ink2)"} strokeWidth={active ? 3 : 1.4} markerEnd={`url(#ah-${cfg.fig})`} className={active ? "a-dash" : ""} style={{ transition: "stroke .5s" }} />
                {lab && (
                  <text x={mx + (Math.abs(dx) > Math.abs(dy) ? 0 : 10)} y={my + (Math.abs(dx) > Math.abs(dy) ? -10 : 0)} textAnchor={Math.abs(dx) > Math.abs(dy) ? "middle" : "start"} style={{ fontSize: 11.5, fontFamily: "Zain", fontWeight: 800, fill: arrowColor(lab) }}>{lab}</text>
                )}
              </g>
            );
          })}
          {cfg.stages.map((a, k) => {
            const on = k === st.i;
            const p = normP(a.p);
            return (
              <g key={a.id} role="button" tabIndex={0} aria-label={`${a.label}: ${a.p}`} style={{ cursor: "pointer", outline: "none" }}
                onClick={() => { st.go(k); setInfo({ t: a.label, d: a.what }); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); st.go(k); setInfo({ t: a.label, d: a.what }); } }}>
                <circle cx={a.x} cy={a.y} r="26" fill="var(--bg)" stroke={on ? "var(--am)" : "var(--ink2)"} strokeWidth={on ? 3.5 : 1.5} style={{ transition: "stroke .4s, stroke-width .4s" }} />
                <circle cx={a.x} cy={a.y} r="10" fill={p === "n" ? "none" : "var(--em)"} stroke="var(--em)" strokeWidth="2" />
                {p === "3n" && <circle cx={a.x} cy={a.y} r="15" fill="none" stroke="var(--em)" strokeWidth="1.4" />}
                <text x={a.x} y={a.y - 34} textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink)" }}>{a.label}</text>
                <text x={a.x} y={a.y + 44} textAnchor="middle" style={{ fontSize: 12, fontFamily: "Vazirmatn", fontWeight: 700, fill: "var(--em)" }}>{a.p}</text>
              </g>
            );
          })}
          <circle className="sim-g" r="7" fill="var(--am)" stroke="var(--ink)" strokeWidth="1.2" style={{ transform: `translate(${s.x + 20}px,${s.y - 20}px)`, pointerEvents: "none" }} />
        </svg>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3" aria-live="polite">
        <span className="eyebrow">الخلايا في هذه المرحلة</span>
        <div className="flex flex-wrap gap-2" key={s.id}>
          {s.cells.map((c, k) => (
            <span key={k} className="pop inline-flex items-center justify-center rounded-full" style={{ width: 38, height: 38, border: "1.5px solid var(--em)", color: "var(--em)", animationDelay: `${k * 70}ms` }} title={c}>
              <PloidyGlyph v={normP(c)} size={22} />
            </span>
          ))}
        </div>
      </div>
      <div className="mt-4"><SimControls st={st} label="المرحلة" /></div>
      <Narr what={`${s.label}: ${s.what}`} why={s.why} p={s.p} proc={s.proc} />
      <InfoCard info={info} onClose={() => setInfo(null)} />
    </SimFrame>
  );
}

/* ===== بلازموديوم ===== */
export const PLASMO: LifeCfg = {
  title: "دورة حياة بلازموديوم الملاريا", fig: "3-5", w: 640, h: 390,
  note: "الطور اللاجنسي في الإنسان والطور الجنسي في أنثى الأنوفيلس. تفاصيل التسميات تختلف قليلاً بين الطبعات فراجع الكتاب.",
  zones: [
    { x: 8, y: 6, w: 624, h: 176, label: "في الإنسان: الطور اللاجنسي" },
    { x: 8, y: 206, w: 624, h: 176, label: "في أنثى الأنوفيلس: الطور الجنسي" },
  ],
  stages: [
    { id: 1, x: 560, y: 100, label: "جراثيم سبوروزويت", p: "ن", proc: "", arrow: "لدغة تنقلها إلى الدم", what: "تحقن أنثى الأنوفيلس جراثيم سبوروزويت (ن) في دم الإنسان مع لعابها.", why: "اللعاب يحمل الطور المعدي من غدد البعوضة.", cells: ["n"] },
    { id: 2, x: 440, y: 100, label: "خلايا الكبد", p: "ن", proc: "ميتوزي", arrow: "ميتوزي", what: "تغزو الجراثيم خلايا الكبد وتتكاثر ميتوزياً (تكاثر لاجنسي) مكوّنة ميروزويتات.", why: "الانقسام الميتوزي يضاعف العدد دون تغيير العدد الصبغي ن.", cells: ["n", "n", "n", "n"] },
    { id: 3, x: 320, y: 100, label: "كرات دم حمراء", p: "ن", proc: "ميتوزي", arrow: "غزو الدم", what: "تغزو الميروزويتات كرات الدم الحمراء وتتكاثر داخلها لاجنسياً.", why: "تتغذى على الهيموجلوبين وتزداد أعداداً.", cells: ["n", "n", "n"] },
    { id: 4, x: 200, y: 100, label: "انفجار الكرات: حمى", p: "ن", proc: "ميتوزي", arrow: "تكرار الدورة", what: "تنفجر الكرات الحمراء فتتحرر ميروزويتات جديدة وسموم تسبب الحمى والقشعريرة.", why: "تتكرر الدورة فتظهر الحمى على فترات منتظمة.", cells: ["n", "n", "n", "n"] },
    { id: 5, x: 80, y: 100, label: "أمشاج (خلايا جنسية)", p: "ن", proc: "", arrow: "تمايز", what: "تتحول بعض الميروزويتات إلى خلايا جنسية مذكرة ومؤنثة (ن).", why: "هذا الطور لا يكمل نموه إلا داخل البعوضة.", cells: ["n", "n"] },
    { id: 6, x: 80, y: 300, label: "أمشاج في معدة البعوضة", p: "ن", proc: "", arrow: "لدغة أنثى الأنوفيلس", what: "تمتص الأنثى الدم المصاب فتصل الخلايا الجنسية إلى معدتها وتنضج أمشاجاً.", why: "درجة حرارة البعوضة تناسب نضج الأمشاج.", cells: ["n", "n"] },
    { id: 7, x: 200, y: 300, label: "زيجوت", p: "2ن", proc: "إخصاب", arrow: "إخصاب: ن + ن ← 2ن", what: "يندمج المشيج المذكر بالمؤنث فيتكوّن زيجوت (2ن) وهو الطور الوحيد 2ن.", why: "الإخصاب يعيد العدد الصبغي إلى 2ن.", cells: ["2n"] },
    { id: 8, x: 320, y: 300, label: "كيس بويضي", p: "ن", proc: "ميوزي", arrow: "ميوزي: 2ن ← ن", what: "يتكوّن كيس على جدار المعدة ينقسم الزيجوت فيه ميوزياً ثم ميتوزياً مكوّناً آلاف السبوروزويتات.", why: "الميوزي يختزل العدد إلى ن. @@", cells: ["n", "n", "n", "n"] },
    { id: 9, x: 440, y: 300, label: "الغدد اللعابية", p: "ن", proc: "", arrow: "هجرة", what: "تنتقل السبوروزويتات إلى الغدد اللعابية للبعوضة وتصير جاهزة لعدوى جديدة.", why: "من هناك تنتقل عند لدغ إنسان آخر.", cells: ["n", "n", "n"] },
  ],
};

/* ===== الفوجير ===== */
export const FERN: LifeCfg = {
  title: "دورة حياة الفوجير: تعاقب الجيلين", fig: "3-6", w: 640, h: 390,
  note: "النبات الجرثومي (2ن) هو الطور السائد، والنبات المشيجي (ن) صغير وقصير العمر.",
  zones: [
    { x: 8, y: 6, w: 624, h: 176, label: "الجيل الجرثومي 2ن (السائد)" },
    { x: 8, y: 206, w: 624, h: 176, label: "الجيل المشيجي ن" },
  ],
  stages: [
    { id: 1, x: 320, y: 100, label: "نبات جرثومي بالغ", p: "2ن", proc: "", arrow: "نمو ميتوزي", what: "النبات الظاهر: ساق أرضية وجذور وأوراق ريشية. هو الطور السائد.", why: "ينتج جراثيم في أعضاء خاصة على الأوراق.", cells: ["2n"] },
    { id: 2, x: 190, y: 100, label: "حوافظ جرثومية", p: "2ن", proc: "", arrow: "تكوين الحوافظ", what: "على السطح السفلي للأوراق حوافظ جرثومية داخلها خلايا أم للجراثيم (2ن).", why: "كل خلية أم ستنقسم لتكوّن أربع جراثيم.", cells: ["2n", "2n"] },
    { id: 3, x: 110, y: 300, label: "جراثيم", p: "ن", proc: "ميوزي", arrow: "ميوزي: 2ن ← ن", what: "تنقسم الخلايا الأم ميوزياً فتتكوّن جراثيم (ن) تنتشر بالهواء.", why: "الميوزي يختزل العدد، وهنا تبدأ مرحلة الجيل المشيجي.", cells: ["n", "n", "n", "n"] },
    { id: 4, x: 260, y: 300, label: "نبات مشيجي", p: "ن", proc: "ميتوزي", arrow: "إنبات ميتوزي", what: "تنبت الجرثومة في مكان رطب إلى نبات مشيجي صغير قلبي الشكل (ن).", why: "ينمو بالانقسام الميتوزي فيبقى ن.", cells: ["n"] },
    { id: 5, x: 410, y: 300, label: "أمشاج مذكرة ومؤنثة", p: "ن", proc: "ميتوزي", arrow: "ميتوزي", what: "يكوّن النبات المشيجي أمشاجاً (ن) بالانقسام الميتوزي: حيوانات منوية سابحة وبويضات.", why: "الأمشاج تتكوّن ميتوزياً لأن الجسم ن أصلاً. يحتاج الإخصاب إلى وسط مائي.", cells: ["n", "n"] },
    { id: 6, x: 560, y: 100, label: "زيجوت", p: "2ن", proc: "إخصاب", arrow: "إخصاب: ن + ن ← 2ن", what: "يسبح الحيوان المنوي في الماء ويخصب البويضة فيتكوّن زيجوت (2ن).", why: "الإخصاب يعيد العدد الصبغي 2ن.", cells: ["2n"] },
    { id: 7, x: 440, y: 100, label: "نبات جرثومي صغير", p: "2ن", proc: "ميتوزي", arrow: "ميتوزي", what: "ينمو الزيجوت ميتوزياً إلى نبات جرثومي صغير ينمو على النبات المشيجي ثم يستقل.", why: "الانقسام الميتوزي يحافظ على 2ن.", cells: ["2n", "2n"] },
  ],
};

/* ===== الإسبيروجيرا: دورة الحياة ===== */
export const SPIRO: LifeCfg = {
  title: "دورة حياة الإسبيروجيرا", fig: "3-3", w: 640, h: 330,
  note: "الزيجوت هو الطور الوحيد 2ن. وعند إنباته ينقسم ميوزياً فتبقى نواة واحدة وتضمر ثلاث.",
  stages: [
    { id: 1, x: 540, y: 120, label: "خيط خضري", p: "ن", proc: "", arrow: "نمو ميتوزي", what: "خيط من خلايا متصلة، كل خلية ن، ويتكاثر خضرياً بالتقطع.", why: "الخلايا الخضرية ن في كل أطوار الحياة عدا الزيجوت.", cells: ["n", "n", "n"] },
    { id: 2, x: 400, y: 60, label: "اقتران", p: "ن", proc: "", arrow: "ظروف غير مناسبة", what: "يقترن خيطان متجاوران (سلمي) أو خليتان متجاورتان في الخيط نفسه (جانبي) بأنابيب اقتران.", why: "الاقتران تكاثر جنسي يحدث غالباً عند نقص الظروف المناسبة.", cells: ["n", "n"] },
    { id: 3, x: 250, y: 60, label: "أمشاج", p: "ن", proc: "", arrow: "تحوّل المحتوى", what: "يتحول محتوى الخلية إلى مشيج (ن) وينتقل أحدها عبر أنبوبة الاقتران إلى الخلية المقابلة.", why: "الخلية المانحة تُفرّغ محتواها إلى المستقبِلة.", cells: ["n", "n"] },
    { id: 4, x: 110, y: 120, label: "زيجوت (جرثومة زيجية)", p: "2ن", proc: "إخصاب", arrow: "إخصاب: ن + ن ← 2ن", what: "يندمج المشيجان مكوّنين الزيجوت (2ن) المحاط بجدار سميك مقاوم.", why: "الجدار السميك يحميه حتى تتحسن الظروف.", cells: ["2n"] },
    { id: 5, x: 320, y: 250, label: "إنبات الزيجوت", p: "ن", proc: "ميوزي", arrow: "ميوزي: 2ن ← ن", what: "ينقسم الزيجوت ميوزياً إلى أربع أنوية (ن): تبقى واحدة وتضمر الثلاث ثم ينمو خيط جديد.", why: "الميوزي يعيد العدد إلى ن. ثم ينمو خيط خضري جديد.", cells: ["n"] },
  ],
};

export const SpiroLife = () => <Lifecycle cfg={SPIRO} />;
export const PlasmoLife = () => <Lifecycle cfg={PLASMO} />;
export const FernLife = () => <Lifecycle cfg={FERN} />;

/* ===== الاقتران السلمي والجانبي ===== */
interface P { id: string; x: number; y: number; rx: number; ry: number; p: string; op: number; thick?: boolean }
function geom(mode: "ladder" | "lateral", s: number) {
  const prot: P[] = [];
  const cells: { x: number; y: number }[] = [];
  const tubes: { x: number; y: number; w: number; h: number }[] = [];
  if (mode === "ladder") {
    for (let k = 0; k < 5; k++) {
      const cx = 52 + k * 58;
      cells.push({ x: cx, y: 60 }, { x: cx, y: 210 });
      const conj = k >= 1 && k <= 3;
      const shrink = conj && s >= 2;
      if (conj && s >= 1) tubes.push({ x: cx - 7, y: 82, w: 14, h: 106 });
      const topY = !conj ? 60 : s <= 2 ? 60 : s === 3 ? 135 : 210;
      prot.push({ id: "t" + k, x: cx, y: topY, rx: shrink ? 14 : 22, ry: shrink ? 12 : 16, p: "n", op: conj && s >= 4 ? 0 : 1 });
      prot.push({ id: "b" + k, x: cx, y: 210, rx: s >= 4 && conj ? 18 : shrink ? 14 : 22, ry: s >= 4 && conj ? 18 : shrink ? 12 : 16, p: s >= 4 && conj ? "2n" : "n", op: 1, thick: s >= 4 && conj });
    }
    return { prot, cells, tubes, cw: 56, ch: 44 };
  }
  for (let k = 0; k < 6; k++) {
    const cx = 40 + k * 56;
    cells.push({ x: cx, y: 130 });
    const donor = k === 0 || k === 2, recv = k === 1 || k === 3;
    const shrink = (donor || recv) && s >= 2;
    if (donor && s >= 1) tubes.push({ x: cx + 22, y: 123, w: 12, h: 14 });
    const dx = donor ? (s <= 2 ? 0 : s === 3 ? 28 : 56) : 0;
    prot.push({ id: "p" + k, x: cx + dx, y: 130, rx: shrink ? 13 : 21, ry: shrink ? 12 : 16, p: recv && s >= 4 ? "2n" : "n", op: donor && s >= 4 ? 0 : 1, thick: recv && s >= 4 });
  }
  return { prot, cells, tubes, cw: 54, ch: 46 };
}
const SC_TXT: Record<"ladder" | "lateral", { what: string; why: string; p: string; proc?: string }[]> = {
  ladder: [
    { what: "خيطان متجاوران من الإسبيروجيرا، كل خلية ن.", why: "الاقتران السلمي يحتاج خيطين متوازيين.", p: "n" },
    { what: "تظهر أنابيب اقتران بين الخلايا المتقابلة فتبدو كدرجات سلم.", why: "الأنابيب ممر لانتقال المشيج.", p: "n" },
    { what: "تنكمش محتويات الخلايا المتقابلة وتتحول إلى أمشاج (ن).", why: "تصير الخلايا مشيجية بالتحوّل لا بالانقسام.", p: "n" },
    { what: "تنتقل أمشاج الخيط المذكر عبر الأنابيب إلى خلايا الخيط المؤنث.", why: "الحركة من خيط إلى خيط آخر.", p: "n" },
    { what: "يندمج المشيجان فتتكوّن الجرثومة الزيجية (2ن) داخل خلايا الخيط المؤنث.", why: "إخصاب: ن + ن ← 2ن. هذا الطور الوحيد 2ن.", p: "2n", proc: "إخصاب" },
  ],
  lateral: [
    { what: "خيط واحد من خلايا ن.", why: "في الجانبي يحدث الاقتران داخل الخيط نفسه.", p: "n" },
    { what: "يتكوّن ثقب في الجدار العرضي بين كل خليتين متجاورتين.", why: "الثقب ممر بين خليتين متجاورتين.", p: "n" },
    { what: "تنكمش محتويات الخليتين وتصبح أمشاجاً (ن).", why: "تتهيأ للاندماج.", p: "n" },
    { what: "ينتقل مشيج الخلية المانحة عبر الثقب نحو الخلية المجاورة.", why: "الانتقال بين خليتين متجاورتين على الخيط نفسه.", p: "n" },
    { what: "يندمج المشيجان في الخلية المستقبِلة فيتكوّن زيجوت (2ن).", why: "إخصاب: ن + ن ← 2ن. يظهر الزيجوت في أحد الخليتين المجاورتين.", p: "2n", proc: "إخصاب" },
  ],
};
const SC_INFO: Record<string, { t: string; d: string }> = {
  tube: { t: "أنبوبة الاقتران", d: "ممر يتكوّن بين خليتين لانتقال المشيج من إحداهما إلى الأخرى." },
  prot: { t: "محتوى الخلية (المشيج)", d: "تنكمش محتويات الخلية وتتحول إلى مشيج ن." },
  cell: { t: "خلية الخيط", d: "خلية أسطوانية ن ذات جدار خلوي سليلوزي وصانعة خضراء حلزونية." },
  zyg: { t: "الجرثومة الزيجية", d: "الطور 2ن الوحيد، لها جدار سميك مقاوم للظروف السيئة." },
};

export function SpiroConjugation() {
  const [mode, setMode] = useState<"ladder" | "lateral">("ladder");
  const st = useStepper(5, 2600);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const g = geom(mode, st.i);
  const tx = SC_TXT[mode][st.i];
  return (
    <SimFrame title="الاقتران في الإسبيروجيرا: السلمي والجانبي" fig="3-2" note="الفرق في كلمة: السلمي = بين خيطين، والجانبي = داخل الخيط الواحد بين خليتين متجاورتين.">
      <div className="mb-3 flex gap-2" role="group" aria-label="نوع الاقتران">
        <button className="chip" aria-pressed={mode === "ladder"} onClick={() => { setMode("ladder"); st.reset(); }}>الاقتران السلمي</button>
        <button className="chip" aria-pressed={mode === "lateral"} onClick={() => { setMode("lateral"); st.reset(); }}>الاقتران الجانبي</button>
      </div>
      <div className="solid p-2 mx-auto" style={{ borderRadius: 14, maxWidth: 560 }}>
        <svg viewBox={`0 0 ${mode === "ladder" ? 340 : 350} ${mode === "ladder" ? 270 : 240}`} style={{ width: "100%" }} role="img" aria-label="رسم الاقتران">
          {g.cells.map((c, k) => (
            <rect key={k} x={c.x - g.cw / 2} y={c.y - g.ch / 2} width={g.cw} height={g.ch} rx="6" fill="color-mix(in srgb, var(--em) 8%, var(--bg))" stroke="var(--em)" strokeWidth="1.6" onClick={() => setInfo(SC_INFO.cell)} style={{ cursor: "pointer" }} />
          ))}
          {g.tubes.map((t, k) => (
            <rect key={"t" + k} className="fade-up" x={t.x} y={t.y} width={t.w} height={t.h} fill="color-mix(in srgb, var(--am) 25%, var(--bg))" stroke="var(--am)" strokeWidth="1.6" onClick={() => setInfo(SC_INFO.tube)} style={{ cursor: "pointer" }} />
          ))}
          {g.prot.map((p) => (
            <g key={p.id} className="sim-g" style={{ transform: `translate(${p.x}px,${p.y}px)`, opacity: p.op, cursor: "pointer" }} onClick={() => setInfo(p.thick ? SC_INFO.zyg : SC_INFO.prot)}>
              <ellipse rx={p.rx} ry={p.ry} fill="color-mix(in srgb, var(--em) 18%, var(--bg))" stroke="var(--em)" strokeWidth={p.thick ? 4.5 : 1.8} />
              <circle r="5" fill={p.p === "n" ? "none" : "var(--em)"} stroke="var(--em)" strokeWidth="1.6" />
            </g>
          ))}
          {mode === "ladder" ? (
            <>
              <text x="170" y="16" textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>الخيط المذكر</text>
              <text x="170" y="262" textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>الخيط المؤنث</text>
            </>
          ) : (
            <text x="175" y="60" textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>خيط واحد: خلية مانحة ← خلية مستقبِلة</text>
          )}
        </svg>
      </div>
      <div className="mt-4"><SimControls st={st} /></div>
      <Narr what={tx.what} why={tx.why} p={tx.p} proc={tx.proc} />
      <InfoCard info={info} onClose={() => setInfo(null)} />
      <p className="mt-2 muted text-sm">رمز العدد الصبغي: <Ploidy v="n" /> دائرة مفرغة، <Ploidy v="2n" /> دائرة ممتلئة.</p>
    </SimFrame>
  );
}
