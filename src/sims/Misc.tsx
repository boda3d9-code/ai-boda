import { useState } from "react";
import { InfoCard, Narr, SimControls, SimFrame, useStepper } from "../components/ui";
import { DualTree } from "./CellTree";
import { EMBSAC, OVUM, POLLEN, SPERM } from "./treeData";

export const GametesSim = () => (
  <DualTree title="محاكي تكوين الأمشاج: الحيوانات المنوية والبويضة" fig="4-1" left={{ name: "تكوين الحيوانات المنوية", cfg: SPERM }} right={{ name: "تكوين البويضة", cfg: OVUM }}
    note="الأولية في الاثنين 2ن، وتنتهي الأمشاج بـ ن. من كل خلية منوية أولية أربعة حيوانات منوية، ومن كل بيضية أولية بويضة واحدة." />
);
export const PollenSacSim = () => (
  <DualTree title="تكوين حبوب اللقاح وتكوين الكيس الجنيني" fig="3-7" left={{ name: "تكوين حبة اللقاح", cfg: POLLEN }} right={{ name: "تكوين الكيس الجنيني", cfg: EMBSAC }}
    note="الميوزي مرة واحدة في كل منهما، ثم انقسامات ميتوزية تحافظ على العدد ن." />
);

/* ===== شريط خطوات عام ===== */
export function StripSim({ title, fig, steps, note }: { title: string; fig?: string; steps: { t: string; d: string; why?: string; p?: string; proc?: string }[]; note?: string }) {
  const st = useStepper(steps.length, 2600);
  const s = steps[st.i];
  return (
    <SimFrame title={title} fig={fig} note={note}>
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5" style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {steps.map((x, i) => (
          <li key={i}>
            <button onClick={() => st.go(i)} className={`w-full text-start r14 p-3 transition-all ${i === st.i ? "good" : ""}`} aria-current={i === st.i} style={{ border: "1px solid var(--hair)", borderRadius: 14, opacity: i <= st.i ? 1 : 0.55, minHeight: 64 }}>
              <span className="fl muted text-sm">{i + 1}</span>
              <span className="block fu font-extrabold leading-snug">{x.t}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-4"><SimControls st={st} /></div>
      <Narr what={s.d} why={s.why} p={s.p} proc={s.proc} />
    </SimFrame>
  );
}

export const TISSUE = [
  { t: "الإكسبلانت", d: "تؤخذ قطعة صغيرة من نبات سليم تسمى الإكسبلانت (جزء من ورقة أو ساق).", why: "كل خلية فيها قادرة على الانقسام وتكوين نبات كامل." },
  { t: "وسط غذائي معقم", d: "تُعقَّم القطعة وتوضع في وسط غذائي معقم به سكر ومعادن وهرمونات.", why: "التعقيم يمنع الميكروبات، والهرمونات توجّه النمو." },
  { t: "تكوين الكالس", d: "تنقسم الخلايا ميتوزياً فتتكوّن كتلة خلايا غير متمايزة تسمى الكالس.", why: "الميتوزي يحافظ على 2ن ويعطي نسخاً مطابقة.", p: "2n", proc: "ميتوزي" },
  { t: "تكوين الجذور والسيقان", d: "يُغيَّر تركيز الهرمونات فيتمايز الكالس إلى جذور وسيقان.", why: "نسبة الهرمونات تتحكم في التمايز." },
  { t: "النقل إلى التربة", d: "تُنقل النباتات الصغيرة بعد تأقلمها إلى التربة.", why: "لتكمل نموها كنباتات طبيعية مطابقة للأم." },
];
export const IVF = [
  { t: "تنشيط المبيضين", d: "تُعطى الأم هرمونات تنشّط نضج عدة بويضات.", why: "لزيادة فرص النجاح." },
  { t: "سحب البويضات", d: "تُسحب البويضات الناضجة من المبيضين.", why: "للإخصاب خارج الجسم." },
  { t: "الإخصاب في طبق مخبري", d: "تُخصَّب البويضات بالحيوانات المنوية في طبق، فيتكوّن زيجوت (2ن).", why: "هنا يحدث الإخصاب خارج الجسم.", p: "2n", proc: "إخصاب" },
  { t: "نمو الأجنة المبكرة", d: "تنقسم الزيجوتات ميتوزياً إلى أجنة مبكرة.", why: "لاختيار الأجنة السليمة.", p: "2n", proc: "ميتوزي" },
  { t: "نقل الأجنة إلى الرحم", d: "تُنقل جنين أو أكثر إلى رحم الأم لتنغرس.", why: "ليكمل الحمل بشكل طبيعي." },
];
export const NUCLEAR = [
  { t: "نواة جسمية", d: "تؤخذ نواة من خلية جسمية (2ن) للفرد المراد استنساخه.", why: "تحمل كل صفاته الوراثية.", p: "2n" },
  { t: "بويضة منزوعة النواة", d: "تؤخذ بويضة وتُزال نواتها.", why: "لتحلّ النواة الجسمية محلها." },
  { t: "زرع النواة", d: "تُحقن النواة الجسمية في البويضة المنزوعة النواة.", why: "لا يحدث إخصاب ولا أمشاج.", p: "2n" },
  { t: "تنشيط الانقسام", d: "تُنشَّط البويضة لتنقسم ميتوزياً مكوّنة جنيناً مبكراً.", why: "الانقسام الميتوزي يحافظ على 2ن.", p: "2n", proc: "ميتوزي" },
  { t: "النقل إلى رحم بديلة", d: "يُنقل الجنين إلى رحم أم بديلة فيولد فرد مطابق وراثياً لمانح النواة.", why: "لأن المادة الوراثية من النواة الجسمية." },
];

/* ===== الجهاز التناسلي ===== */
const REPRO: Record<string, { t: string; d: string }> = {
  ovary: { t: "المبيض", d: "ينتج البويضات والإستروجين والبروجستيرون." },
  oviduct: { t: "قناة البيض", d: "تستقبل البويضة بعد الإباضة، وفيها يحدث الإخصاب." },
  uterus: { t: "الرحم", d: "عضو عضلي تنغرس فيه الكيسة الأريمية وينمو فيه الجنين، وتبطّنه بطانة الرحم." },
  vagina: { t: "المهبل", d: "قناة تستقبل الحيوانات المنوية وتمر منها الولادة." },
  testis: { t: "الخصية", d: "تنتج الحيوانات المنوية في الأنابيب المنوية وهرمون التستوستيرون، وتوجد في كيس الصفن." },
  epid: { t: "البربخ", d: "قناة ملتفة تخزن الحيوانات المنوية وتنضجها." },
  vas: { t: "الوعاء الناقل", d: "ينقل الحيوانات المنوية من البربخ إلى الإحليل." },
  gland: { t: "الغدد الملحقة", d: "الحويصلة المنوية والبروستاتا تفرزان السائل المنوي المغذي." },
  urethra: { t: "الإحليل", d: "قناة مشتركة تنقل المني والبول إلى الخارج." },
};
export function ReproSystems() {
  const [sex, setSex] = useState<"f" | "m">("f");
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const click = (k: string) => () => setInfo(REPRO[k]);
  const hot = (k: string) => ({ onClick: click(k), onKeyDown: (e: any) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), click(k)()), tabIndex: 0, role: "button", "aria-label": REPRO[k].t, style: { cursor: "pointer", outline: "none" } as any });
  const fill = "color-mix(in srgb, var(--em) 12%, var(--bg))";
  const lab = { fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink)" } as any;
  return (
    <SimFrame title="الجهازان التناسليان: انقر على الأجزاء" fig="4-0">
      <div className="flex gap-2 mb-3" role="group" aria-label="اختيار الجهاز">
        <button className="chip" aria-pressed={sex === "f"} onClick={() => { setSex("f"); setInfo(null); }}>الجهاز الأنثوي</button>
        <button className="chip" aria-pressed={sex === "m"} onClick={() => { setSex("m"); setInfo(null); }}>الجهاز الذكري</button>
      </div>
      <div className="solid p-2 mx-auto" style={{ maxWidth: 420, borderRadius: 14 }}>
        {sex === "f" ? (
          <svg viewBox="0 0 300 300" role="img" aria-label="رسم تخطيطي للجهاز التناسلي الأنثوي">
            <g {...hot("vagina")}><rect x="138" y="178" width="24" height="86" rx="10" fill={fill} stroke="var(--em)" strokeWidth="2" /><text x="176" y="230" style={lab}>المهبل</text></g>
            <g {...hot("uterus")}><path d="M100 80Q150 50 200 80L172 176Q150 192 128 176Z" fill="color-mix(in srgb, var(--te) 18%, var(--bg))" stroke="var(--te)" strokeWidth="2.4" /><text x="150" y="130" textAnchor="middle" style={lab}>الرحم</text></g>
            {[-1, 1].map((s) => (
              <g key={s}>
                <g {...hot("oviduct")}><path d={`M${150 + s * 46} 88Q${150 + s * 90} 50 ${150 + s * 112} 86`} fill="none" stroke="var(--em)" strokeWidth="5" strokeLinecap="round" /></g>
                <g {...hot("ovary")}><ellipse cx={150 + s * 112} cy="106" rx="22" ry="16" fill="color-mix(in srgb, var(--am) 30%, var(--bg))" stroke="var(--am)" strokeWidth="2.4" /></g>
              </g>
            ))}
            <text x="262" y="142" textAnchor="middle" style={lab}>مبيض</text><text x="38" y="142" textAnchor="middle" style={lab}>مبيض</text>
            <text x="150" y="34" textAnchor="middle" style={lab}>قناتا البيض</text>
          </svg>
        ) : (
          <svg viewBox="0 0 300 300" role="img" aria-label="رسم تخطيطي للجهاز التناسلي الذكري">
            <circle cx="150" cy="50" r="26" fill="none" stroke="var(--ink2)" strokeWidth="1.8" strokeDasharray="4 4" /><text x="150" y="54" textAnchor="middle" style={{ ...lab, fill: "var(--ink2)" }}>المثانة</text>
            <g {...hot("gland")}><ellipse cx="150" cy="108" rx="22" ry="14" fill="color-mix(in srgb, var(--am) 30%, var(--bg))" stroke="var(--am)" strokeWidth="2.4" /><ellipse cx="190" cy="92" rx="12" ry="18" fill="color-mix(in srgb, var(--am) 30%, var(--bg))" stroke="var(--am)" strokeWidth="2.4" /></g>
            <g {...hot("urethra")}><rect x="143" y="120" width="14" height="142" rx="7" fill={fill} stroke="var(--em)" strokeWidth="2" /></g>
            {[-1, 1].map((s) => (
              <g key={s}>
                <g {...hot("vas")}><path d={`M${150 + s * 52} 222Q${150 + s * 80} 150 ${150 + s * 14} 100`} fill="none" stroke="var(--em)" strokeWidth="4" strokeLinecap="round" /></g>
                <g {...hot("testis")}><ellipse cx={150 + s * 52} cy="238" rx="26" ry="32" fill="color-mix(in srgb, var(--te) 18%, var(--bg))" stroke="var(--te)" strokeWidth="2.4" /></g>
                <g {...hot("epid")}><path d={`M${150 + s * 70} 214Q${150 + s * 80} 242 ${150 + s * 64} 262`} fill="none" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" /></g>
              </g>
            ))}
            <text x="60" y="244" textAnchor="middle" style={lab}>خصية</text>
            <text x="212" y="64" style={lab}>حويصلة منوية</text><text x="176" y="130" style={lab}>بروستاتا</text>
          </svg>
        )}
      </div>
      <InfoCard info={info} onClose={() => setInfo(null)} />
    </SimFrame>
  );
}

/* ===== رسومات الأطلس المصغرة ===== */
export function OrgArt({ kind }: { kind: string }) {
  const s = { stroke: "var(--em)", strokeWidth: 2.4, fill: "color-mix(in srgb, var(--em) 14%, var(--bg))" } as any;
  return (
    <svg viewBox="0 0 160 90" style={{ width: "100%", height: 90 }} aria-hidden="true">
      {kind === "fission" && <><circle className="a-splitL" cx="80" cy="45" r="22" {...s} /><circle className="a-splitR" cx="80" cy="45" r="22" {...s} /></>}
      {kind === "budding" && <><circle cx="68" cy="52" r="26" {...s} /><circle className="a-bud" cx="96" cy="34" r="12" stroke="var(--te)" strokeWidth="2.4" fill="color-mix(in srgb, var(--te) 14%, var(--bg))" /></>}
      {kind === "spores" && <><line x1="80" y1="86" x2="80" y2="42" stroke="var(--ink2)" strokeWidth="3" /><circle cx="80" cy="34" r="16" {...s} />{[0, 1, 2].map((k) => <circle key={k} className="a-spore" style={{ animationDelay: `${k * 0.9}s` }} cx={66 + k * 14} cy="26" r="4" fill="var(--am)" />)}</>}
      {kind === "partheno" && <><circle className="a-breathe" cx="50" cy="45" r="20" fill="none" stroke="var(--te)" strokeWidth="2.6" /><circle className="a-breathe" cx="112" cy="45" r="20" fill="var(--em)" stroke="var(--em)" strokeWidth="2.6" /></>}
      {kind === "conj" && <><rect x="30" y="14" width="100" height="22" rx="6" {...s} /><rect x="30" y="54" width="100" height="22" rx="6" {...s} /><rect x="76" y="36" width="8" height="18" fill="var(--am)" /><circle className="a-travel" cx="50" cy="25" r="6" fill="none" stroke="var(--te)" strokeWidth="2" /></>}
      {kind === "plasmo" && <><ellipse cx="80" cy="45" rx="56" ry="28" fill="none" stroke="var(--ink2)" className="a-dash" strokeWidth="2" /><circle className="a-breathe" cx="80" cy="45" r="12" fill="var(--em)" /><circle cx="136" cy="45" r="7" fill="var(--te)" /><circle cx="24" cy="45" r="7" fill="var(--am)" /></>}
      {kind === "fern" && <><path d="M80 84Q76 44 100 10" fill="none" stroke="var(--em)" strokeWidth="3" />{[18, 34, 50, 64].map((y, k) => <path key={k} className="a-breathe" d={`M${88 - k * 2} ${y + 6}l-22 -6M${90 - k * 2} ${y}l22 -8`} stroke="var(--em)" strokeWidth="2.6" strokeLinecap="round" />)}</>}
      {kind === "flower" && <><circle cx="80" cy="45" r="8" fill="var(--am)" />{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} className="a-breathe" cx="80" cy="22" rx="9" ry="15" transform={`rotate(${r} 80 45)`} fill="color-mix(in srgb, var(--te) 30%, var(--bg))" stroke="var(--te)" strokeWidth="2" />)}</>}
      {kind === "human" && <><circle cx="108" cy="45" r="22" fill="none" stroke="var(--te)" strokeWidth="2.6" /><g className="a-travel"><ellipse cx="30" cy="45" rx="7" ry="5" fill="var(--ink)" /><path d="M23 45q-8 -6 -16 0" stroke="var(--ink)" strokeWidth="2" fill="none" /></g></>}
    </svg>
  );
}
