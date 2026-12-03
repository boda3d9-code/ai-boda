import { ReactNode, useEffect, useState } from "react";
import { Icon, Rich } from "./ui";
import type { Question } from "../data/questions";
import { HormoneChart } from "../sims/Menstrual";

export function highlight(text: string, kws: string[]): ReactNode {
  if (!kws.length) return <Rich t={text} />;
  const esc = kws.slice().sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${esc.join("|")})`, "g"));
  return (
    <>
      {parts.map((p, i) => (kws.includes(p) ? <mark key={i} className="kw">{p}</mark> : <span key={i}><Rich t={p} /></span>))}
    </>
  );
}

export function McqCard({ q, idx, picked, onPick, reveal }: { q: Question; idx: number; picked: number | null; onPick: (i: number) => void; reveal: boolean }) {
  return (
    <article className="solid p-5 my-4" style={{ borderRadius: 18 }} aria-label={`سؤال ${idx}`}>
      <div className="flex items-center gap-2 mb-2"><span className="specimen fl">Q{idx}</span><span className="eyebrow">{q.topic}</span></div>
      <p className="fu text-xl font-extrabold leading-relaxed"><Rich t={q.stem} /></p>
      {q.figure && <div className="solid p-2 mt-3" style={{ borderRadius: 14, maxWidth: 560 }}><HormoneChart scenario={q.figure.scenario} compact /></div>}
      <div className="mt-3 grid gap-2" role="radiogroup" aria-label="الاختيارات">
        {q.options.map((o, i) => {
          const sel = picked === i;
          const cls = reveal && i === q.correct ? "good" : reveal && sel ? "warn" : sel ? "btn-on" : "";
          return (
            <div key={i}>
              <button role="radio" aria-checked={sel} disabled={picked !== null && !reveal ? false : false} onClick={() => onPick(i)} className={`btn w-full justify-start text-start ${cls}`} style={{ height: "auto", minHeight: 48, padding: "10px 16px", fontFamily: "Vazirmatn", fontWeight: 500, fontSize: 16, lineHeight: 1.7 }}>
                <span className="fu font-black">{["أ", "ب", "ج", "د"][i]}.</span> <span><Rich t={o} /></span>
              </button>
              {reveal && (picked !== null || true) && (i === q.correct || sel) && (
                <p className="fade-up mt-1 ms-3 text-[15px]" style={{ color: i === q.correct ? "var(--em)" : "var(--te)" }}>
                  <Icon n={i === q.correct ? "check" : "x"} size={16} className="inline me-1" /><Rich t={i === q.correct ? q.explainWhy : q.explainWhyNot[i]} />
                </p>
              )}
            </div>
          );
        })}
      </div>
      {reveal && picked !== q.correct && (
        <details className="mt-2"><summary className="fu font-extrabold">لماذا كل اختيار آخر خطأ؟</summary>
          <ul className="mt-1 pe-5 list-disc">
            {q.options.map((_, i) => i !== q.correct && <li key={i}><b className="fu">{["أ", "ب", "ج", "د"][i]}:</b> <Rich t={q.explainWhyNot[i]} /></li>)}
          </ul>
        </details>
      )}
    </article>
  );
}

export function EssayCard({ q, idx, onScore }: { q: Question; idx: number; onScore?: (id: string, score: number) => void }) {
  const [text, setText] = useState("");
  const [shown, setShown] = useState(false);
  const [ticks, setTicks] = useState<boolean[]>(() => q.modelAnswer.map(() => false));
  const score = ticks.filter(Boolean).length;
  useEffect(() => { onScore?.(q.id, score); }, [score]);
  return (
    <article className="solid p-5 my-4" style={{ borderRadius: 18 }} aria-label={`سؤال مقالي ${idx}`}>
      <div className="flex items-center gap-2 mb-2"><span className="specimen fl">E{idx}</span><span className="eyebrow">{q.topic} · {q.marks} درجات</span></div>
      <p className="fu text-xl font-extrabold leading-relaxed">{q.stem}</p>
      <label className="sr-only" htmlFor={`ans-${q.id}`}>إجابتك</label>
      <textarea id={`ans-${q.id}`} className="mt-3" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب إجابتك: المصطلح ← السبب العلمي ← النتيجة" />
      {!shown && <button className="btn btn-p mt-3" onClick={() => setShown(true)}><Icon n="check" size={20} /> قيّم إجابتي</button>}
      {shown && (
        <div className="fade-up mt-4">
          <h4 className="fu font-black text-lg mb-2">الإجابة النموذجية (لكل نقطة درجة)</h4>
          <ol className="grid gap-2" style={{ listStyle: "none", padding: 0 }}>
            {q.modelAnswer.map((m, i) => (
              <li key={i}>
                <label className={`flex items-start gap-3 r14 p-3 cursor-pointer ${ticks[i] ? "good" : ""}`} style={{ border: "1px solid var(--hair)", borderRadius: 14, minHeight: 48 }}>
                  <input type="checkbox" checked={ticks[i]} onChange={() => setTicks(ticks.map((t, k) => (k === i ? !t : t)))} style={{ width: 22, height: 22, accentColor: "var(--em)", marginTop: 4 }} />
                  <span><span className="fl muted me-2">{i + 1}.</span>{highlight(m, q.keywords)} <span className="muted fu text-sm">(درجة)</span></span>
                </label>
              </li>
            ))}
          </ol>
          <p className="mt-3"><span className="eyebrow">الكلمات المفتاحية الإلزامية: </span>{q.keywords.map((k) => <mark key={k} className="kw me-1">{k}</mark>)}</p>
          <p className="mt-2 fu font-black text-lg">درجتك الذاتية: <span className="fl">{score}/{q.marks}</span></p>
          <p className="muted text-sm">أشّر على النقاط التي كتبتها فعلاً في إجابتك فتُحسب درجتك.</p>
        </div>
      )}
    </article>
  );
}
