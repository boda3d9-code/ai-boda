import { useEffect, useMemo, useRef, useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Rich, shuffle } from "../components/ui";
import { QUESTION_BANK, Question } from "../data/questions";
import { lessons } from "../data/lessons";
import { EssayCard, McqCard, highlight } from "../components/Questions";
import { update, useStore } from "../lib/store";

const pool = (l: number, t: "mcq" | "essay") => QUESTION_BANK.filter((q) => q.lesson === l && q.type === t);
function build(lesson: number) {
  if (lesson > 0) return { mcq: shuffle(pool(lesson, "mcq")).slice(0, 8), essay: shuffle(pool(lesson, "essay")).slice(0, 3), mins: 20 };
  return {
    mcq: [1, 2, 3, 4].flatMap((l) => shuffle(pool(l, "mcq")).slice(0, 4)),
    essay: [1, 2, 3, 4].flatMap((l) => shuffle(pool(l, "essay")).slice(0, 2)),
    mins: 45,
  };
}
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Bar({ label, v, tone = "var(--em)" }: { label: string; v: number; tone?: string }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between fu font-extrabold"><span>{label}</span><span className="fl">{Math.round(v)}%</span></div>
      <div style={{ height: 12, borderRadius: 6, background: "var(--hair)" }}><div style={{ height: 12, borderRadius: 6, background: tone, width: `${Math.max(2, v)}%`, transition: "width .8s cubic-bezier(.2,.8,.2,1)" }} /></div>
    </div>
  );
}

function Stats() {
  const s = useStore();
  const at = s.attempts;
  const avg = (f: (a: (typeof at)[number]) => number) => (at.length ? at.reduce((x, a) => x + f(a), 0) / at.length : 0);
  const weak = Object.entries(s.topics).filter(([, v]) => v.t >= 1).map(([k, v]) => ({ k, v, r: v.c / v.t })).sort((a, b) => a.r - b.r).slice(0, 3);
  const perL = [1, 2, 3, 4].map((l) => {
    const xs = at.filter((a) => a.perLesson[l] !== undefined);
    return xs.length ? xs.reduce((x, a) => x + a.perLesson[l], 0) / xs.length : 0;
  });
  if (!at.length) return <p className="solid p-8 text-center muted" style={{ borderRadius: 18 }}>لا توجد محاولات بعد. أدِّ أول امتحان لتظهر إحصائياتك هنا.</p>;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <section className="glass p-6"><div className="eyebrow">النسبة الإجمالية (المتوسط)</div><div className="fd" style={{ fontSize: "5rem", lineHeight: 1 }}><span className="fl">{Math.round(avg((a) => a.total))}</span>%</div>
        <Bar label="الاختيار من متعدد" v={avg((a) => a.mcq)} /><Bar label="المقالي" v={avg((a) => a.essay)} tone="var(--te)" /></section>
      <section className="glass p-6"><div className="eyebrow">أداء كل درس</div>{perL.map((v, i) => <Bar key={i} label={`الدرس ${i + 1}: ${lessons[i].title}`} v={v} />)}</section>
      <section className="glass p-6"><div className="eyebrow">أضعف 3 موضوعات</div>
        {weak.map((w) => <a key={w.k} href={`#/lab/${w.v.lesson}`} className="solid flex items-center justify-between gap-3 p-3 mt-2" style={{ borderRadius: 14 }}><span className="fu font-extrabold">{w.k}</span><span className="flex items-center gap-2"><span className="fl t-te">{Math.round(w.r * 100)}%</span><span className="chip"><Icon n="link" size={16} />راجع الدرس {w.v.lesson}</span></span></a>)}</section>
      <section className="glass p-6"><div className="eyebrow">سجل المحاولات</div>
        <ul style={{ listStyle: "none", padding: 0 }}>{at.slice().reverse().slice(0, 8).map((a) => (
          <li key={a.id} className="flex justify-between gap-2 py-2" style={{ borderBottom: "1px solid var(--hair)" }}><span className="fu font-extrabold">{a.mode}</span><span className="muted fl text-sm">{a.date}</span><span className="fl">{a.total}%</span></li>
        ))}</ul></section>
    </div>
  );
}

function Club() {
  const essays = QUESTION_BANK.filter((q) => q.type === "essay");
  const [sel, setSel] = useState(essays[0].id);
  const q = essays.find((e) => e.id === sel)!;
  const samples = [
    { q: "علّل: لا تنسلخ بطانة الرحم أثناء الحمل.", weak: "لأن البطانة تكون قوية أثناء الحمل.", full: "لأن الجسم الأصفر يستمر في إفراز البروجستيرون، فتظل بطانة الرحم سميكة وغنية بالأوعية، فلا تنسلخ ولا يحدث طمث.", kw: ["الجسم الأصفر", "البروجستيرون", "بطانة الرحم"] },
    { q: "ما الفرق بين الميتوزي والميوزي؟", weak: "الميتوزي ينتج خلايا والميوزي ينتج خلايا مختلفة.", full: "الميتوزي انقسام واحد ينتج خليتين 2ن متطابقتين، والميوزي انقسامان ينتجان أربع خلايا ن مختلفة وراثياً.", kw: ["انقسام واحد", "2ن", "انقسامان", "أربع خلايا", "ن"] },
    { q: "فسّر: ذكر النحل ن.", weak: "لأنه ذكر.", full: "لأنه ينشأ من بيضة غير مخصبة بالتوالد البكري، فيحمل مجموعة واحدة من الكروموسومات (ن).", kw: ["بيضة غير مخصبة", "توالد بكري"] },
  ];
  return (
    <div className="grid gap-6">
      <section className="glass p-6 md:p-8">
        <div className="eyebrow">كيف تنال الدرجة كاملة؟</div>
        <ol className="grid gap-3 md:grid-cols-3 mt-3" style={{ listStyle: "none", padding: 0 }}>
          {[["1", "المصطلح", "ابدأ بالمصطلح العلمي الدقيق: «الجسم الأصفر»، «ميوزي»."], ["2", "السبب العلمي", "اشرح لماذا: العلاقة بين السبب والنتيجة بجملة قصيرة."], ["3", "النتيجة", "اختم بما يحدث فعلاً، مع العدد الصبغي إن وُجد."]].map(([n, t, d]) => (
            <li key={n} className="solid p-4" style={{ borderRadius: 14 }}><span className="specimen fl">{n}</span><div className="fu text-xl font-black mt-2">{t}</div><p className="text-[15px] muted">{d}</p></li>
          ))}
        </ol>
        <p className="marginalia mt-4">المصحّح يمنح درجة لكل كلمة مفتاحية صحيحة، فلا تُطِل في الإنشاء.</p>
      </section>
      <section className="glass p-6 md:p-8">
        <div className="eyebrow">أخطاء الطلاب الشائعة أمام المصحّح</div>
        <ul className="grid gap-2 mt-3 md:grid-cols-2" style={{ listStyle: "none", padding: 0 }}>
          {["الإجابة بـ «لأنه كذلك» دون سبب علمي.", "كتابة الميتوزي بدل الميوزي أو العكس.", "نسيان العدد الصبغي (ن / 2ن / 3ن) في المقارنات.", "الخلط بين التلقيح والإخصاب.", "ذكر النتيجة دون المصطلح العلمي.", "الإطالة في الشرح وإهمال الكلمات المفتاحية.", "رسم الأسهم دون كتابة نوع الانقسام عليها.", "عدم تحديد الدرس أو الطور (جرثومي أم مشيجي)."].map((m) => <li key={m} className="solid p-3 flex gap-2" style={{ borderRadius: 14 }}><Icon n="alert" size={20} className="t-te shrink-0" />{m}</li>)}
        </ul>
      </section>
      <section>
        <div className="eyebrow mb-2">إجابة ضعيفة مقابل إجابة كاملة</div>
        <div className="grid gap-4">
          {samples.map((s) => (
            <div key={s.q} className="glass p-5"><p className="fu text-xl font-black">{s.q}</p>
              <div className="grid md:grid-cols-2 gap-3 mt-3">
                <div className="solid p-4 warn" style={{ borderRadius: 14 }}><b className="fu t-te">ضعيفة (درجة واحدة أو أقل)</b><p className="mt-1">{s.weak}</p></div>
                <div className="solid p-4 good" style={{ borderRadius: 14 }}><b className="fu t-em">كاملة</b><p className="mt-1">{highlight(s.full, s.kw)}</p></div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="glass p-6 md:p-8">
        <div className="eyebrow">تدريب مخصص على المقالي</div>
        <label className="flex flex-wrap items-center gap-2 mt-2 fu font-extrabold">اختر سؤالاً:
          <select value={sel} onChange={(e) => setSel(e.target.value)} style={{ maxWidth: "100%" }}>{essays.map((e) => <option key={e.id} value={e.id}>الدرس {e.lesson}: {e.stem.slice(0, 48)}</option>)}</select>
        </label>
        <EssayCard key={q.id} q={q} idx={1} />
      </section>
    </div>
  );
}

function Run({ lesson, practice, onExit }: { lesson: number; practice: boolean; onExit: () => void }) {
  const exam = useMemo(() => build(lesson), [lesson]);
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [es, setEs] = useState<Record<string, number>>({});
  const [left, setLeft] = useState(exam.mins * 60);
  const [done, setDone] = useState(false);
  const t0 = useRef(Date.now());
  const submitRef = useRef<() => void>(() => {});
  const mcqCorrect = exam.mcq.filter((q) => picks[q.id] === q.correct).length;
  const mcqPct = (mcqCorrect / exam.mcq.length) * 100;
  const eMax = exam.essay.reduce((a, q) => a + q.marks, 0);
  const eGot = exam.essay.reduce((a, q) => a + Math.min(q.marks, es[q.id] ?? 0), 0);
  const essayPct = (eGot / eMax) * 100;
  const total = Math.round(mcqPct * 0.5 + essayPct * 0.5);
  const lessonsIn = lesson > 0 ? [lesson] : [1, 2, 3, 4];
  const perLesson: Record<number, number> = {};
  lessonsIn.forEach((l) => {
    const m = exam.mcq.filter((q) => q.lesson === l), e = exam.essay.filter((q) => q.lesson === l);
    const mp = (m.filter((q) => picks[q.id] === q.correct).length / m.length) * 100;
    const ep = (e.reduce((a, q) => a + Math.min(q.marks, es[q.id] ?? 0), 0) / e.reduce((a, q) => a + q.marks, 0)) * 100;
    perLesson[l] = Math.round(mp * 0.5 + ep * 0.5);
  });
  const submit = () => {
    if (done) return;
    setDone(true);
    update((s) => {
      const topics = { ...s.topics };
      exam.mcq.forEach((q) => { const o = topics[q.topic] ?? { c: 0, t: 0, lesson: q.lesson }; topics[q.topic] = { ...o, c: o.c + (picks[q.id] === q.correct ? 1 : 0), t: o.t + 1 }; });
      exam.essay.forEach((q) => { const o = topics[q.topic] ?? { c: 0, t: 0, lesson: q.lesson }; topics[q.topic] = { ...o, c: o.c + Math.min(q.marks, es[q.id] ?? 0) / q.marks, t: o.t + 1 }; });
      return { topics, attempts: [...s.attempts, { id: Date.now(), date: new Date().toLocaleDateString("en-GB"), mode: lesson ? `الدرس ${lesson}` : "شامل", lesson, mcq: Math.round(mcqPct), essay: Math.round(essayPct), total, perLesson, secs: Math.round((Date.now() - t0.current) / 1000) }] };
    });
  };
  submitRef.current = submit;
  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [done]);
  useEffect(() => { if (left === 0 && !done) submitRef.current(); }, [left, done]);
  const reveal = practice || done;
  const warn = !done && left <= 300;
  return (
    <div>
      <div className="glass sticky top-20 z-30 p-3 flex flex-wrap items-center gap-3 mb-4" style={{ borderRadius: 18 }}>
        <span className={`fl text-2xl font-bold flex items-center gap-2 ${warn ? "t-te" : ""}`}><Icon n="timer" size={24} />{fmt(left)}</span>
        {warn && <span className="fu font-extrabold t-te fade-up">{left <= 60 ? "دقيقة واحدة فقط! سيُسلَّم الامتحان تلقائياً." : "متبقٍ 5 دقائق أو أقل."}</span>}
        <span className="muted text-sm">اختيار 50% + مقالي 50%</span>
        <div className="ms-auto flex gap-2">{!done ? <button className="btn btn-p" onClick={submit}><Icon n="check" size={20} /> تسليم</button> : <button className="btn" onClick={onExit}>امتحان جديد</button>}</div>
      </div>
      {done && (
        <section className="glass p-6 md:p-8 mb-6 fade-up" aria-live="polite">
          <div className="eyebrow">النتيجة النهائية</div>
          <div className="fd" style={{ fontSize: "6rem", lineHeight: 1 }}><span className="fl">{total}</span>%</div>
          <div className="grid md:grid-cols-2 gap-x-8 mt-4">
            <div><Bar label={`الاختيار (${mcqCorrect}/${exam.mcq.length})`} v={mcqPct} /><Bar label={`المقالي (${eGot}/${eMax})`} v={essayPct} tone="var(--te)" /></div>
            <div>{lessonsIn.map((l) => <Bar key={l} label={`الدرس ${l}`} v={perLesson[l]} />)}</div>
          </div>
          <p className="marginalia">درجة المقالي تُحسب مما أشّرت عليه في قوائم التقييم الذاتي. يمكنك تعديلها الآن وتتحدث النتيجة أمامك.</p>
        </section>
      )}
      <h2 className="fd text-3xl mt-6">القسم الأول: اختيار من متعدد (50%)</h2>
      {exam.mcq.map((q, i) => <McqCard key={q.id} q={q} idx={i + 1} picked={picks[q.id] ?? null} reveal={reveal && picks[q.id] !== undefined || done} onPick={(k) => !done && picks[q.id] === undefined && setPicks({ ...picks, [q.id]: k })} />)}
      <h2 className="fd text-3xl mt-10">القسم الثاني: مقالي (50%)</h2>
      <p className="muted">اكتب إجابتك ثم اضغط «قيّم إجابتي» وأشّر على النقاط التي كتبتها لتُحسب درجتك.</p>
      {exam.essay.map((q, i) => <EssayCard key={q.id} q={q} idx={i + 1} onScore={(id, sc) => setEs((p) => (p[id] === sc ? p : { ...p, [id]: sc }))} />)}
      {!done && <button className="btn btn-p mt-4" onClick={submit}><Icon n="check" size={20} /> تسليم الامتحان</button>}
    </div>
  );
}

export default function Exam() {
  const [tab, setTab] = useState<"exam" | "club" | "stats">("exam");
  const [cfg, setCfg] = useState<{ lesson: number; practice: boolean } | null>(null);
  const [lesson, setLesson] = useState(0);
  const [practice, setPractice] = useState(true);
  return (
    <>
      <PageHead eyebrow="البوابة السادسة" title="معمل امتحانات 2027" lead="نصف الدرجة اختيار من متعدد ونصفها مقالي، بمؤقت حقيقي وتسليم تلقائي. ثم إحصائيات تكشف أضعف موضوعاتك." />
      <div className="wrap">
        <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="أقسام المعمل">
          {([["exam", "الامتحان", "exam"], ["club", "نادي تدريب المقالي", "book"], ["stats", "إحصائياتي", "trophy"]] as const).map(([k, n, ic]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={`chip ${tab === k ? "on" : ""}`} onClick={() => setTab(k)}><Icon n={ic} size={20} />{n}</button>
          ))}
        </div>
        {tab === "club" && <Club />}
        {tab === "stats" && <Stats />}
        {tab === "exam" && (cfg ? <Run key={cfg.lesson + "-" + cfg.practice + QUESTION_BANK.length} lesson={cfg.lesson} practice={cfg.practice} onExit={() => setCfg(null)} /> : (
          <section className="glass p-6 md:p-8 grid gap-5">
            <div><div className="eyebrow mb-2">نمط الامتحان</div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="نمط الامتحان">
                {[0, 1, 2, 3, 4].map((l) => <button key={l} className="chip" aria-pressed={lesson === l} onClick={() => setLesson(l)}>{l ? `درس ${l}: ${lessons[l - 1].title}` : "شامل على الفصل"}</button>)}
              </div></div>
            <p className="prose-ar">{lesson ? "8 أسئلة اختيار و3 مقالية خلال 20 دقيقة." : "16 سؤال اختيار و8 مقالية خلال 45 دقيقة، بنفس وزن 50% / 50%."}</p>
            <label className="flex items-center gap-2 fu font-extrabold min-h-[44px]"><input type="checkbox" checked={practice} onChange={(e) => setPractice(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--em)" }} />وضع التدريب: يظهر شرح كل اختيار بعد الإجابة مباشرة</label>
            <button className="btn btn-p justify-self-start" onClick={() => setCfg({ lesson, practice })}><Icon n="play" size={20} /> ابدأ الامتحان</button>
            <p className="muted text-sm">بنك الأسئلة: <span className="fl">{QUESTION_BANK.filter((q: Question) => q.type === "mcq").length}</span> اختياراً و<span className="fl">{QUESTION_BANK.filter((q: Question) => q.type === "essay").length}</span> مقالياً. <Rich t="" /></p>
          </section>
        ))}
      </div>
      <Footer />
    </>
  );
}
