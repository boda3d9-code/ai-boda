import { useState } from "react";
import { InfoCard, Narr, SimControls, SimFrame, useStepper } from "../components/ui";

type Ch = [number, number, number, number]; // x, y, rot, opacity
interface Pose { cells: [number, number, number, number][]; env: number; eq: null | "h" | "v"; chi: number; ch: Record<string, Ch> }
const HOMS = ["A1", "A2", "B1", "B2"];
const LEN: Record<string, number> = { A1: 46, A2: 46, B1: 30, B2: 30 };
const one: Pose["cells"] = [[150, 150, 100, 1], [150, 150, 100, 0], [150, 150, 100, 0], [150, 150, 100, 0]];
const two: Pose["cells"] = [[150, 85, 62, 1], [150, 215, 62, 1], [150, 85, 62, 0], [150, 215, 62, 0]];
const four: Pose["cells"] = [[80, 85, 48, 1], [80, 215, 48, 1], [220, 85, 48, 1], [220, 215, 48, 1]];
const SC: Record<string, [number, number, number]> = { A1: [-42, -34, 25], A2: [34, -44, -35], B1: [-26, 34, 70], B2: [44, 28, -55] };
const EQ: Record<string, number> = { A1: -66, A2: -22, B1: 22, B2: 66 };

function mPose(s: number): Pose {
  const ch: Record<string, Ch> = {};
  HOMS.forEach((h) => {
    const [dx, dy, r] = SC[h];
    const e = EQ[h];
    if (s === 0) { ch[h + "a"] = [150 + dx, 150 + dy, r, 0.7]; ch[h + "b"] = [150 + dx, 150 + dy, r, 0]; }
    else if (s === 1) { ch[h + "a"] = [150 + dx, 150 + dy, r + 12, 1]; ch[h + "b"] = [150 + dx, 150 + dy, r - 12, 1]; }
    else if (s === 2) { ch[h + "a"] = [150 + dx * 0.8, 150 + dy * 0.8, r + 12, 1]; ch[h + "b"] = [150 + dx * 0.8, 150 + dy * 0.8, r - 12, 1]; }
    else if (s === 3) { ch[h + "a"] = [150 + e, 150, 12, 1]; ch[h + "b"] = [150 + e, 150, -12, 1]; }
    else if (s === 4) { ch[h + "a"] = [150 + e, 100, 0, 1]; ch[h + "b"] = [150 + e, 200, 0, 1]; }
    else { ch[h + "a"] = [150 + e * 0.55, 85, 0, 1]; ch[h + "b"] = [150 + e * 0.55, 215, 0, 1]; }
  });
  return { cells: s < 5 ? one : two, env: s < 2 ? 1 : 0, eq: s === 3 ? "h" : null, chi: 0, ch };
}

function oPose(s: number): Pose {
  if (s <= 1) return { ...mPose(s) };
  const ch: Record<string, Ch> = {};
  const put = (h: string, x: number, y: number, rot: number, split = false, ax = 0, ay = 0) => {
    if (!split) { ch[h + "a"] = [x, y, rot + 10, 1]; ch[h + "b"] = [x, y, rot - 10, 1]; }
    else { ch[h + "a"] = [x - ax, y - ay, rot, 1]; ch[h + "b"] = [x + ax, y + ay, rot, 1]; }
  };
  let cells = one, eq: Pose["eq"] = null, chi = 0, env = 0;
  if (s === 2) { put("A1", 136, 110, 0); put("A2", 164, 110, 0); put("B1", 136, 188, 0); put("B2", 164, 188, 0); chi = 1; }
  if (s === 3) { put("A1", 98, 150, 0); put("A2", 126, 150, 0); put("B1", 174, 150, 0); put("B2", 202, 150, 0); eq = "h"; }
  if (s === 4) { put("A1", 130, 100, 0); put("B2", 170, 100, 0); put("A2", 130, 200, 0); put("B1", 170, 200, 0); }
  if (s === 5) { cells = two; put("A1", 130, 85, 0); put("B2", 170, 85, 0); put("A2", 130, 215, 0); put("B1", 170, 215, 0); }
  if (s === 6) { cells = two; put("A1", 150, 64, 90); put("B2", 150, 106, 90); put("A2", 150, 194, 90); put("B1", 150, 236, 90); eq = "v"; }
  if (s === 7) { cells = two; put("A1", 150, 64, 0, true, 40, 0); put("B2", 150, 106, 0, true, 40, 0); put("A2", 150, 194, 0, true, 40, 0); put("B1", 150, 236, 0, true, 40, 0); }
  if (s === 8) {
    cells = four;
    const t = (h: string, cx: number, cy: number, dx: number) => { ch[h] = [cx + dx, cy, 0, 1]; };
    t("A1a", 80, 85, -11); t("B2a", 80, 85, 11); t("A1b", 220, 85, -11); t("B2b", 220, 85, 11);
    t("A2a", 80, 215, -11); t("B1a", 80, 215, 11); t("A2b", 220, 215, -11); t("B1b", 220, 215, 11);
    return { cells, env, eq, chi, ch };
  }
  return { cells, env, eq, chi, ch };
}

const MMAP = [0, 1, 2, 3, 4, 5, 5, 5, 5];
const MIT = [
  { what: "الطور البيني: خلية 2ن (أربعة كروموسومات في هذا النموذج).", why: "تنمو الخلية وتستعد للانقسام.", p: "2n" },
  { what: "يتضاعف DNA فيصير كل كروموسوم كروماتيدين شقيقين.", why: "لتحصل كل خلية ابنة على نسخة كاملة.", p: "2n" },
  { what: "الطور التمهيدي: تتكثف الكروموسومات ويختفي الغشاء النووي.", why: "ليسهل توزيعها دون تشابك.", p: "2n" },
  { what: "الطور الاستوائي: تصطف الكروموسومات المضاعفة فرادى على خط الاستواء.", why: "لضمان توزيع متساوٍ. لا يحدث اقتران بين المتماثلة.", p: "2n" },
  { what: "الطور الانفصالي: ينفصل الكروماتيدان الشقيقان إلى القطبين.", why: "ليأخذ كل قطب مجموعة كاملة.", p: "2n" },
  { what: "الطور النهائي: تتكون خليتان ابنتان 2ن متطابقتان وراثياً.", why: "الميتوزي يحافظ على العدد الصبغي ويتم بانقسام واحد.", p: "2n" },
];
const MEI = [
  { what: "الطور البيني: خلية 2ن.", why: "استعداد للانقسام الأول.", p: "2n", proc: "ميوزي" },
  { what: "تضاعف DNA: كل كروموسوم كروماتيدان شقيقان.", why: "يتضاعف DNA مرة واحدة فقط رغم وجود انقسامين.", p: "2n", proc: "ميوزي" },
  { what: "الطور التمهيدي الأول: تتزاوج الكروموسومات المتماثلة ويحدث العبور بين كروماتيدات غير شقيقة.", why: "العبور يخلق تبايناً وراثياً. هذا لا يحدث في الميتوزي.", p: "2n", proc: "ميوزي" },
  { what: "الطور الاستوائي الأول: تصطف الأزواج المتماثلة على خط الاستواء.", why: "تتهيأ الأزواج للانفصال.", p: "2n", proc: "ميوزي" },
  { what: "الطور الانفصالي الأول: تنفصل الكروموسومات المتماثلة (لا الكروماتيدات) إلى القطبين.", why: "هنا يختزل العدد من 2ن إلى ن.", p: "n", proc: "ميوزي" },
  { what: "الطور النهائي الأول: خليتان كل منهما ن، وكل كروموسوم لا يزال مضاعفاً.", why: "العدد ن لأن كل خلية فيها مجموعة واحدة.", p: "n", proc: "ميوزي" },
  { what: "الطور الاستوائي الثاني: تصطف الكروموسومات المضاعفة في كل خلية.", why: "الانقسام الثاني يشبه الميتوزي في شكله.", p: "n", proc: "ميوزي" },
  { what: "الطور الانفصالي الثاني: ينفصل الكروماتيدان الشقيقان.", why: "لتصير الكروموسومات مفردة.", p: "n", proc: "ميوزي" },
  { what: "الطور النهائي الثاني: أربع خلايا كل منها ن وليست متطابقة وراثياً.", why: "الميوزي بانقسامين وناتجه أربع خلايا بنصف العدد.", p: "n", proc: "ميوزي" },
];
const INFO: Record<string, { t: string; d: string }> = {
  cell: { t: "الخلية", d: "تحاط بغشاء بلازمي. العدد الصبغي يتغير حسب نوع الانقسام." },
  chromatid: { t: "كروماتيد", d: "نصف الكروموسوم المضاعف. يرتبط كل كروماتيدين شقيقين عند السنترومير، وتبدو الكروموسومات المضاعفة على شكل X." },
  eq: { t: "خط الاستواء", d: "المستوى الذي تصطف عليه الكروموسومات قبل انفصالها." },
  chi: { t: "العبور", d: "تبادل أجزاء بين كروماتيدين غير شقيقين في الطور التمهيدي الأول من الميوزي." },
};

function Panel({ pose, color, title, onPick }: { pose: Pose; color: string; title: string; onPick: (k: string) => void }) {
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={title} style={{ width: "100%" }}>
      {pose.cells.map((c, k) => (
        <circle key={k} className="sim-g" onClick={() => onPick("cell")} cx={0} cy={0}
          style={{ transform: `translate(${c[0]}px,${c[1]}px)`, r: c[2], opacity: c[3], fill: `color-mix(in srgb, ${color} 8%, var(--bg))`, stroke: color, strokeWidth: 2, cursor: "pointer", transition: "transform .9s cubic-bezier(.2,.8,.2,1), r .9s cubic-bezier(.2,.8,.2,1), opacity .6s" }} />
      ))}
      <circle cx="150" cy="150" r="40" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="4 4" style={{ opacity: pose.env * 0.8, transition: "opacity .6s" }} />
      {pose.eq && (
        <line onClick={() => onPick("eq")} x1={pose.eq === "h" ? 20 : 150} x2={pose.eq === "h" ? 280 : 150} y1={pose.eq === "h" ? 150 : 25} y2={pose.eq === "h" ? 150 : 275} stroke="var(--ink2)" strokeWidth="1.2" strokeDasharray="5 4" style={{ cursor: "pointer" }} />
      )}
      {[[150, 110], [150, 188]].map((c, k) => (
        <circle key={k} onClick={() => onPick("chi")} cx={c[0]} cy={c[1]} r="5" fill="var(--am)" stroke="var(--ink)" strokeWidth="1" style={{ opacity: pose.chi, transition: "opacity .6s", cursor: "pointer" }} />
      ))}
      {Object.entries(pose.ch).map(([id, [x, y, rot, op]]) => {
        const h = id.slice(0, 2);
        const L = LEN[h];
        const pat = h === "A2" || h === "B2";
        return (
          <g key={id} className="sim-g" onClick={() => onPick("chromatid")} style={{ transform: `translate(${x}px,${y}px) rotate(${rot}deg)`, opacity: op, cursor: "pointer" }}>
            <rect x={-3.6} y={-L / 2} width={7.2} height={L} rx={3.6} fill={pat ? "var(--bg)" : color} stroke={color} strokeWidth="1.8" />
          </g>
        );
      })}
    </svg>
  );
}

export function MitosisMeiosis() {
  const st = useStepper(9, 2800);
  const [info, setInfo] = useState<{ t: string; d: string } | null>(null);
  const mi = MMAP[st.i];
  const m = MIT[mi];
  const e = MEI[st.i];
  const pick = (k: string) => setInfo(INFO[k]);
  const done = st.i > 5;
  return (
    <SimFrame title="ميتوزي مقابل ميوزي: شاشتان متزامنتان" fig="3-1" note="الخلية في النموذج 2ن = 4 كروموسومات: زوجان متماثلان (طويل وقصير). الكروموسوم المصمت من الأم والمفرغ من الأب.">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0">
          <h4 className="fu text-xl font-black text-center mb-2 t-em">الانقسام الميتوزي</h4>
          <div className="solid p-2" style={{ borderRadius: 14 }}><Panel pose={mPose(mi)} color="var(--em)" title="انقسام ميتوزي" onPick={pick} /></div>
          <Narr what={done ? "اكتمل الميتوزي بانقسام واحد: خليتان 2ن. بينما يستمر الميوزي إلى انقسام ثانٍ." : m.what} why={done ? "الميتوزي لا يختزل العدد الصبغي." : m.why} p="2n" proc="ميتوزي" />
        </div>
        <div className="min-w-0">
          <h4 className="fu text-xl font-black text-center mb-2 t-te">الانقسام الميوزي</h4>
          <div className="solid p-2" style={{ borderRadius: 14 }}><Panel pose={oPose(st.i)} color="var(--te)" title="انقسام ميوزي" onPick={pick} /></div>
          <Narr what={e.what} why={e.why} p={e.p} proc="ميوزي" />
        </div>
      </div>
      <div className="mt-4"><SimControls st={st} /></div>
      <InfoCard info={info} onClose={() => setInfo(null)} />
    </SimFrame>
  );
}
