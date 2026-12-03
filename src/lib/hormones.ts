/* نموذج الهرمونات لدورة الطمث — قيم نسبية من 0 إلى 1 */
export type Scenario = "normal" | "pregnancy" | "pill" | "persist";
export const MAX_DAY = 35;

const g = (x: number, m: number, s: number) => Math.exp(-((x - m) * (x - m)) / (2 * s * s));
const sig = (x: number) => 1 / (1 + Math.exp(-x));
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export interface H { fsh: number; lh: number; e: number; p: number }

function normalAt(c: number): H {
  return {
    fsh: 0.14 + 0.5 * g(c, 4, 3.4) + 0.28 * g(c, 14, 1.3),
    lh: 0.07 + 0.9 * g(c, 14, 1.05),
    e: 0.1 + 0.85 * g(c, 13, 2.6) + 0.32 * g(c, 21, 3.4),
    p: 0.04 + 0.92 * g(c, 21, 3.6) * sig((c - 15) * 1.2),
  };
}
const cyc = (d: number) => ((d - 1) % 28) + 1;

export function hormoneAt(sc: Scenario, d: number): H {
  if (sc === "normal") return normalAt(cyc(d));
  if (sc === "pill") {
    return { fsh: 0.1, lh: 0.07, e: 0.38, p: 0.36 };
  }
  const base = normalAt(Math.min(d, 28));
  const from = sc === "pregnancy" ? 20 : 27;
  const to = sc === "pregnancy" ? 27 : 31;
  const w = smooth(from, to, d);
  if (d <= from) return base;
  const ref = normalAt(sc === "pregnancy" ? 21 : 27);
  return {
    fsh: lerp(base.fsh, 0.08, w),
    lh: lerp(base.lh, 0.06, w),
    e: lerp(ref.e, 0.55 + 0.1 * smooth(25, 35, d), w),
    p: lerp(ref.p, 0.9 + 0.06 * smooth(25, 35, d), w),
  };
}

const THICK: [number, number][] = [[1, 0.45], [2, 0.3], [4, 0.14], [6, 0.12], [13, 0.5], [14, 0.55], [21, 1], [25, 1], [27, 0.7], [28, 0.45]];
function thickN(c: number) {
  for (let i = 0; i < THICK.length - 1; i++) {
    const [a, va] = THICK[i];
    const [b, vb] = THICK[i + 1];
    if (c >= a && c <= b) return lerp(va, vb, (c - a) / (b - a));
  }
  return 0.45;
}
export function thicknessAt(sc: Scenario, d: number) {
  if (sc === "normal") return thickN(cyc(d));
  if (sc === "pill") return 0.3;
  const from = sc === "pregnancy" ? 21 : 27;
  if (d <= from) return thickN(d);
  return lerp(thickN(from), 1, smooth(from, from + 3, d));
}

export type OvStage = "primary" | "graaf" | "ovulation" | "luteum" | "regress" | "suppressed" | "pregnant";
export function ovaryAt(sc: Scenario, d: number): { stage: OvStage; label: string; note: string } {
  const c = cyc(d);
  if (sc === "pill")
    return { stage: "suppressed", label: "حويصلات صغيرة لا تنضج", note: "ارتفاع الإستروجين والبروجستيرون الصناعيين يثبّط إفراز FSH وLH فلا تنمو حويصلة جراف ولا تحدث إباضة." };
  if ((sc === "pregnancy" && d > 24) || (sc === "persist" && d > 28))
    return { stage: "pregnant", label: "جسم أصفر مستمر", note: "يظل الجسم الأصفر نشطاً ويفرز البروجستيرون فتبقى بطانة الرحم سميكة ولا يحدث طمث." };
  if (c <= 5) return { stage: "primary", label: "حويصلات أولية تبدأ النمو", note: "ارتفاع FSH ينبّه نمو عدة حويصلات أولية في المبيض." };
  if (c <= 13) return { stage: "graaf", label: "نمو حويصلة جراف", note: "تفرز الحويصلة النامية الإستروجين وهو يرتفع تدريجياً." };
  if (c === 14) return { stage: "ovulation", label: "إباضة", note: "ذروة LH تُحدث تمزق حويصلة جراف وخروج البويضة (الخلية البيضية الثانوية)." };
  if (c <= 25) return { stage: "luteum", label: "جسم أصفر", note: "تتحول بقايا الحويصلة إلى الجسم الأصفر الذي يفرز البروجستيرون وقدراً من الإستروجين." };
  return { stage: "regress", label: "ضمور الجسم الأصفر", note: "عند عدم حدوث إخصاب يضمر الجسم الأصفر فينخفض البروجستيرون والإستروجين." };
}

export function phaseAt(sc: Scenario, d: number): { name: string; why: string } {
  const c = cyc(d);
  if (sc === "pill") return { name: "دورة مثبَّطة بالأقراص", why: "لا ذروة لـ LH ولا إباضة؛ تبقى المنحنيات شبه مستوية." };
  if (sc === "pregnancy" && d > 24) return { name: "حمل: لا طمث", why: "يحافظ الجسم الأصفر على البروجستيرون فتبقى البطانة سميكة." };
  if (sc === "persist" && d > 28) return { name: "استمرار البروجستيرون بعد اليوم 28", why: "المؤشر على حمل: لا ينخفض البروجستيرون فلا تنسلخ البطانة." };
  if (c <= 5) return { name: "مرحلة الطمث", why: "انخفاض البروجستيرون والإستروجين أنهى بقاء البطانة فانسلخت مع الدم." };
  if (c <= 13) return { name: "مرحلة نمو الحويصلة (قبل الإباضة)", why: "الإستروجين يعيد بناء بطانة الرحم ويزيد سُمكها." };
  if (c === 14) return { name: "الإباضة", why: "ارتفاع الإستروجين يحفّز إفراز ذروة LH." };
  if (c <= 25) return { name: "المرحلة الأصفرية (بعد الإباضة)", why: "البروجستيرون يهيّئ البطانة لاستقبال الجنين: غنية بالأوعية والغدد." };
  return { name: "نهاية الدورة", why: "ضمور الجسم الأصفر يمهّد لانسلاخ البطانة." };
}
