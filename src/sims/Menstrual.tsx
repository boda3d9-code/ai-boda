import { useState } from "react";
import { Icon, Narr, SimControls, SimFrame, useStepper } from "../components/ui";
import { H, MAX_DAY, ovaryAt, phaseAt, Scenario, hormoneAt, thicknessAt } from "../lib/hormones";

const CURVES: { k: keyof H; name: string; color: string; dash?: string; latin?: boolean }[] = [
  { k: "fsh", name: "FSH", color: "var(--em)", latin: true },
  { k: "lh", name: "LH", color: "var(--am)", latin: true },
  { k: "e", name: "الإستروجين", color: "var(--te)" },
  { k: "p", name: "البروجستيرون", color: "var(--ink)", dash: "7 5" },
];
const X0 = 40, X1 = 548, Y0 = 268, Y1 = 28;
const sx = (d: number) => X0 + ((d - 1) / (MAX_DAY - 1)) * (X1 - X0);
const sy = (v: number) => Y0 - v * (Y0 - Y1);

export function HormoneChart({ scenario, day, only, compact = false }: { scenario: Scenario; day?: number; only?: (keyof H)[]; compact?: boolean }) {
  const pts = (k: keyof H) => {
    let s = "";
    for (let d = 1; d <= MAX_DAY; d += 0.5) s += `${d === 1 ? "M" : "L"}${sx(d).toFixed(1)} ${sy(hormoneAt(scenario, d)[k]).toFixed(1)} `;
    return s;
  };
  const list = CURVES.filter((c) => !only || only.includes(c.k));
  return (
    <svg viewBox="0 0 580 310" role="img" aria-label="رسم بياني لمستويات الهرمونات خلال أيام الدورة" style={{ width: "100%" }}>
      {scenario === "normal" && [[1, 5, "طمث"], [5.5, 13.5, "نمو الحويصلة"], [14.5, 28, "جسم أصفر"]].map(([a, b, t], k) => (
        <g key={k}>
          <rect x={sx(a as number)} y={Y1 - 10} width={sx(b as number) - sx(a as number)} height={Y0 - Y1 + 10} fill={k === 1 ? "color-mix(in srgb, var(--em) 6%, transparent)" : "color-mix(in srgb, var(--am) 8%, transparent)"} />
          {!compact && <text x={(sx(a as number) + sx(b as number)) / 2} y={Y1 - 14} textAnchor="middle" style={{ fontSize: 10.5, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>{t as string}</text>}
        </g>
      ))}
      <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="var(--ink2)" strokeWidth="1.2" />
      <line x1={X0} y1={Y0} x2={X0} y2={Y1 - 6} stroke="var(--ink2)" strokeWidth="1.2" />
      {[1, 7, 14, 21, 28, 35].map((d) => (
        <g key={d}>
          <line x1={sx(d)} x2={sx(d)} y1={Y0} y2={Y0 + 5} stroke="var(--ink2)" />
          <text x={sx(d)} y={Y0 + 20} textAnchor="middle" className="fl" style={{ fontSize: 12, fill: "var(--ink2)" }}>{d}</text>
        </g>
      ))}
      <text x={(X0 + X1) / 2} y={Y0 + 38} textAnchor="middle" style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>أيام الدورة</text>
      <text x={14} y={(Y0 + Y1) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(Y0 + Y1) / 2})`} style={{ fontSize: 12, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink2)" }}>التركيز النسبي</text>
      <line x1={sx(28)} x2={sx(28)} y1={Y1 - 6} y2={Y0} stroke="var(--ink2)" strokeDasharray="2 4" />
      {list.map((c) => (
        <path key={c.k} d={pts(c.k)} fill="none" stroke={c.color} strokeWidth="3" strokeDasharray={c.dash} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {day !== undefined && (
        <g>
          <line x1={sx(day)} x2={sx(day)} y1={Y1 - 6} y2={Y0} stroke="var(--ink)" strokeWidth="1.5" />
          {list.map((c) => (
            <circle key={c.k} cx={sx(day)} cy={sy(hormoneAt(scenario, day)[c.k])} r="5.5" fill={c.color} stroke="var(--bg)" strokeWidth="2" />
          ))}
        </g>
      )}
      {!compact && list.map((c, k) => (
        <g key={"lg" + c.k} transform={`translate(${X1 - 4 - k * 0},${0})`}>
          <text x={X1 - k * 104 - 36} y="12" textAnchor="end" className={c.latin ? "fl" : ""} style={{ fontSize: 12.5, fontWeight: 800, fontFamily: c.latin ? undefined : "Zain", fill: c.color }}>{c.name}</text>
          <line x1={X1 - k * 104 - 30} x2={X1 - k * 104 - 8} y1="8" y2="8" stroke={c.color} strokeWidth="3" strokeDasharray={c.dash} />
        </g>
      ))}
    </svg>
  );
}

function Ovary({ sc, day }: { sc: Scenario; day: number }) {
  const o = ovaryAt(sc, day);
  const c = ((day - 1) % 28) + 1;
  const gr = 10 + Math.min(1, Math.max(0, (c - 5) / 8)) * 26;
  return (
    <svg viewBox="0 0 220 190" role="img" aria-label={`المبيض: ${o.label}`} style={{ width: "100%" }}>
      <ellipse cx="110" cy="96" rx="96" ry="72" fill="color-mix(in srgb, var(--em) 8%, var(--bg))" stroke="var(--ink2)" strokeWidth="1.8" />
      {[[56, 62], [150, 140], [168, 70], [70, 140]].map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r="5" fill="none" stroke="var(--ink2)" strokeWidth="1.4" opacity={o.stage === "primary" || o.stage === "suppressed" ? 1 : 0.35} />
      ))}
      {o.stage === "primary" && [[110, 70, 9], [90, 106, 8], [132, 112, 7]].map(([x, y, r], k) => (<circle key={k} cx={x} cy={y} r={r} className="pop" fill="var(--bg)" stroke="var(--em)" strokeWidth="2" />))}
      {o.stage === "graaf" && (
        <g className="sim-g" style={{ transform: "translate(104px,92px)" }}>
          <circle r={gr} fill="var(--bg)" stroke="var(--em)" strokeWidth="2.5" style={{ transition: "r .5s" }} />
          <circle cx={gr * 0.35} cy={-gr * 0.1} r="5" fill="none" stroke="var(--te)" strokeWidth="2" />
        </g>
      )}
      {o.stage === "ovulation" && (
        <g>
          <circle cx="150" cy="60" r="34" fill="var(--bg)" stroke="var(--em)" strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="196" cy="30" r="8" className="pop" fill="none" stroke="var(--te)" strokeWidth="2.5" />
          <path d="M165 50l22-14" stroke="var(--te)" strokeWidth="2" markerEnd="" />
        </g>
      )}
      {(o.stage === "luteum" || o.stage === "pregnant") && (
        <circle cx="106" cy="94" r={o.stage === "pregnant" ? 28 : 12 + Math.min(1, (c - 15) / 6) * 16} fill="var(--am)" stroke="var(--ink)" strokeWidth="1.5" style={{ transition: "r .5s" }} />
      )}
      {o.stage === "regress" && <circle cx="106" cy="94" r="12" fill="color-mix(in srgb, var(--am) 35%, var(--bg))" stroke="var(--ink2)" strokeWidth="1.5" strokeDasharray="4 3" />}
      {o.stage === "suppressed" && [[110, 92], [86, 112]].map(([x, y], k) => (<circle key={k} cx={x} cy={y} r="8" fill="var(--bg)" stroke="var(--ink2)" strokeWidth="1.8" />))}
      <text x="110" y="184" textAnchor="middle" style={{ fontSize: 13, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink)" }}>{o.label}</text>
    </svg>
  );
}

function Uterus({ sc, day }: { sc: Scenario; day: number }) {
  const t = thicknessAt(sc, day);
  const c = ((day - 1) % 28) + 1;
  const bleeding = (sc === "normal" && (c <= 5 || c >= 28)) ;
  const lumen = 40 - 32 * t;
  return (
    <svg viewBox="0 0 220 190" role="img" aria-label={`بطانة الرحم بسُمك ${Math.round(t * 100)}%`} style={{ width: "100%" }}>
      <rect x="50" y="14" width="120" height="140" rx="26" fill="color-mix(in srgb, var(--te) 10%, var(--bg))" stroke="var(--ink2)" strokeWidth="1.8" />
      <rect x="62" y="26" width="96" height="116" rx="16" className="sim-g" fill="color-mix(in srgb, var(--am) 38%, var(--bg))" stroke="var(--am)" strokeWidth="1.5" />
      <rect x={110 - lumen} y="26" width={lumen * 2} height="116" rx="12" fill="var(--bg)" style={{ transition: "all .4s" }} />
      {[0, 1, 2, 3, 4].map((k) => (
        <circle key={k} cx={86 + k * 12} cy={160 + (k % 2) * 8} r="4" fill="var(--te)" style={{ opacity: bleeding ? 1 : 0, transition: "opacity .6s" }} />
      ))}
      <text x="110" y="184" textAnchor="middle" style={{ fontSize: 13, fontFamily: "Zain", fontWeight: 800, fill: "var(--ink)" }}>بطانة الرحم: <tspan className="fl">{Math.round(t * 100)}%</tspan></text>
    </svg>
  );
}

const WHATIF: { k: Scenario; label: string; text: string }[] = [
  { k: "normal", label: "دورة طبيعية", text: "تتعاقب أربع مراحل: طمث، فنمو حويصلة جراف بتأثير FSH والإستروجين، ثم إباضة بذروة LH، ثم جسم أصفر يفرز البروجستيرون، وإن لم يحدث إخصاب يضمر ويبدأ طمث جديد." },
  { k: "pregnancy", label: "ماذا لو حدث حمل؟", text: "عند الإخصاب والانغراس تفرز الأغشية الجنينية (ثم المشيمة) هرمون يحافظ على الجسم الأصفر @@. يستمر البروجستيرون مرتفعاً فتبقى البطانة سميكة، ويثبَّط FSH وLH، ولا يحدث طمث." },
  { k: "pill", label: "أقراص منع الحمل", text: "الأقراص تحتوي على إستروجين وبروجستيرون صناعيين، وارتفاعهما يثبّط الغدة النخامية فينخفض FSH وLH. لا تنضج الحويصلة ولا تحدث إباضة، فلا ذروة لـ LH ولا جسم أصفر." },
  { k: "persist", label: "استمرار البروجستيرون بعد اليوم 28", text: "بقاء البروجستيرون مرتفعاً بعد اليوم 28 دليل على أن الجسم الأصفر لم يضمر، وهذا يحدث عند الحمل. لذلك لا تنسلخ البطانة ولا يعود FSH للارتفاع في موعده." },
];

export function MenstrualSim() {
  const st = useStepper(MAX_DAY, 450);
  const [sc, setSc] = useState<Scenario>("normal");
  const day = st.i + 1;
  const h = hormoneAt(sc, day);
  const ph = phaseAt(sc, day);
  const ov = ovaryAt(sc, day);
  const wi = WHATIF.find((w) => w.k === sc)!;
  return (
    <SimFrame title="محاكي دورة الطمث: اسحب من اليوم 1 إلى 35" fig="4-3" note="الدورة الطبيعية 28 يوماً، وتتكرر بعده دورة جديدة. المنحنيات رسم نسبي للتوضيح لا قياس رقمي.">
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          <div className="solid p-3" style={{ borderRadius: 14 }}><HormoneChart scenario={sc} day={day} /></div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[["FSH", h.fsh, "var(--em)"], ["LH", h.lh, "var(--am)"], ["الإستروجين", h.e, "var(--te)"], ["البروجستيرون", h.p, "var(--ink)"]].map(([n, v, c]) => (
              <div key={n as string} className="solid p-2" style={{ borderRadius: 14 }}>
                <div className="fu font-extrabold text-sm" style={{ color: c as string }}>{n as string}</div>
                <div style={{ height: 8, borderRadius: 4, background: "var(--hair)" }}><div style={{ height: 8, borderRadius: 4, width: `${(v as number) * 100}%`, background: c as string, transition: "width .3s" }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 content-start">
          <div className="solid p-2" style={{ borderRadius: 14 }}><Ovary sc={sc} day={day} /></div>
          <div className="solid p-2" style={{ borderRadius: 14 }}><Uterus sc={sc} day={day} /></div>
          <div className="col-span-2 solid p-3" style={{ borderRadius: 14 }}>
            <div className="eyebrow">اليوم <span className="fl">{day}</span></div>
            <div className="fu text-xl font-black">{ph.name}</div>
          </div>
        </div>
      </div>
      <div className="mt-4"><SimControls st={st} label="اليوم" /></div>
      <Narr what={`${ov.label}. ${ov.note}`} why={ph.why} />
      <div className="mt-5">
        <div className="eyebrow mb-2">ماذا لو؟</div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="سيناريوهات ماذا لو">
          {WHATIF.map((w) => (
            <button key={w.k} className="chip" aria-pressed={sc === w.k} onClick={() => { setSc(w.k); if (w.k !== "normal" && st.i < 20) st.go(20); }}>{w.label}</button>
          ))}
        </div>
        <p className="mt-3 solid p-4 fade-up" key={sc} style={{ borderRadius: 14 }}><Icon n="bulb" size={20} className="t-am inline me-2" />{wi.text.split("@@")[0]}{wi.text.includes("@@") && <span className="tag-review">راجع الكتاب</span>}{wi.text.split("@@")[1]}</p>
      </div>
    </SimFrame>
  );
}
