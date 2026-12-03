import { useMemo, useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Narr, Ploidy, Reveal, Rich, SimControls, shuffle, useStepper } from "../components/ui";
import { Trap, traps } from "../data/traps";
import { update, useStore } from "../lib/store";

const STEPS = ["أ · خمّن", "ب · اكتشف", "ج · افهم", "د · ثبّت"];

function Guess({ t, onNext }: { t: Trap; onNext: () => void }) {
  const items = useMemo(() => shuffle(t.items.map((x, i) => ({ txt: x[0], side: x[1], i }))), [t.id]);
  const [ans, setAns] = useState<Record<number, 0 | 1>>({});
  const [checked, setChecked] = useState(false);
  const score = items.filter((x) => ans[x.i] === x.side).length;
  return (
    <div>
      <p className="prose-ar muted">وزّع العبارات على العمودين بالنقر، ثم اضغط «تحقق».</p>
      <div className="grid gap-2 mt-3">
        {items.map((x) => {
          const a = ans[x.i];
          const cls = checked ? (a === x.side ? "good" : "warn") : "";
          return (
            <div key={x.i} className={`solid p-3 flex flex-wrap items-center gap-3 ${cls}`} style={{ borderRadius: 14 }}>
              <span className="flex-1 min-w-[180px]">{x.txt}</span>
              {[t.A, t.B].map((n, s) => (
                <button key={s} className="chip" aria-pressed={a === s} disabled={checked} onClick={() => setAns({ ...ans, [x.i]: s as 0 | 1 })}>{n}</button>
              ))}
              {checked && a !== x.side && <span className="t-te fu font-extrabold text-sm">الصحيح: {x.side === 0 ? t.A : t.B}</span>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        {!checked ? <button className="btn btn-p" disabled={Object.keys(ans).length < items.length} onClick={() => setChecked(true)}><Icon n="check" size={20} /> تحقق</button> : (
          <>
            <span className="fu font-black text-xl">نتيجتك: <span className="fl">{score}/{items.length}</span></span>
            <button className="btn btn-p" onClick={onNext}>اكتشف الفرق بالحركة</button>
          </>
        )}
      </div>
    </div>
  );
}

function Discover({ t, onNext }: { t: Trap; onNext: () => void }) {
  const st = useStepper(3, 2200);
  return (
    <div>
      <p className="prose-ar muted">شاهد المسارين متزامنين، وراقب العدد الصبغي في كل خطوة.</p>
      <div className="grid gap-4 md:grid-cols-2 mt-3">
        {[t.A, t.B].map((name, side) => (
          <div key={side} className="solid p-4" style={{ borderRadius: 18 }}>
            <h4 className="fu text-xl font-black mb-2" style={{ color: side ? "var(--te)" : "var(--em)" }}>{name}</h4>
            <ol className="grid gap-2" style={{ listStyle: "none", padding: 0 }}>
              {t.flow[side].map((b, i) => (
                <li key={i} className="flex items-center justify-between gap-2 p-3 r14 transition-all" style={{ border: `1px solid ${i === st.i ? (side ? "var(--te)" : "var(--em)") : "var(--hair)"}`, borderRadius: 14, opacity: i <= st.i ? 1 : 0.3, transform: i <= st.i ? "none" : "translateY(6px)", transition: "all .6s cubic-bezier(.2,.8,.2,1)" }}>
                  <span><span className="fl muted me-2">{i + 1}</span>{b[0]}</span>
                  {b[1] ? <Ploidy v={b[1]} size={16} /> : null}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <div className="mt-4"><SimControls st={st} /></div>
      <Narr what={`الخطوة ${st.i + 1}: ${t.flow[0][st.i][0]} | ${t.flow[1][st.i][0]}`} why="قارن بين العمودين: متى يتغير العدد الصبغي أو نوع العملية؟" />
      <button className="btn btn-p mt-4" onClick={onNext}>لماذا يختلط عليك؟</button>
    </div>
  );
}

function Understand({ t, onNext }: { t: Trap; onNext: () => void }) {
  return (
    <div className="grid gap-4">
      <div className="solid p-5" style={{ borderRadius: 18 }}><div className="eyebrow">لماذا يختلط عليك؟</div><p className="mt-1 text-lg">{t.why}</p></div>
      <div className="solid p-5" style={{ borderRadius: 18, borderColor: "var(--am)" }}><div className="eyebrow">الفرق في جملة واحدة</div><p className="mt-1 fu text-2xl font-black"><Rich t={t.oneLine} /></p></div>
      <div className="solid p-5 flex items-center gap-3" style={{ borderRadius: 18, borderColor: "var(--em)" }}><Icon n="bulb" size={28} className="t-am" /><div><div className="eyebrow">قاعدة تذكّر</div><p className="fu text-xl font-black">{t.rule}</p></div></div>
      <button className="btn btn-p justify-self-start" onClick={onNext}>ثبّت بثلاثة أسئلة</button>
    </div>
  );
}

function Lock({ t, onDone }: { t: Trap; onDone: () => void }) {
  const qs = useMemo(() => shuffle(t.items).slice(0, 3), [t.id]);
  const [a, setA] = useState<(number | null)[]>([null, null, null]);
  const done = a.every((x) => x !== null);
  const sc = a.filter((x, i) => x === qs[i][1]).length;
  return (
    <div className="grid gap-3">
      {qs.map((q, i) => (
        <div key={i} className="solid p-4" style={{ borderRadius: 14 }}>
          <p className="fu font-extrabold text-lg">{i + 1}. العبارة: «{q[0]}» تخص:</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {[t.A, t.B].map((n, s) => (
              <button key={s} className={`chip ${a[i] !== null ? (s === q[1] ? "good" : a[i] === s ? "warn" : "") : ""}`} disabled={a[i] !== null} onClick={() => setA(a.map((x, k) => (k === i ? s : x)))}>{n}</button>
            ))}
          </div>
          {a[i] !== null && <p className="fade-up mt-2 text-[15px] muted">{a[i] === q[1] ? "إجابة صحيحة. " : "راجع القاعدة: "}<b>{t.rule}</b></p>}
        </div>
      ))}
      {done && (
        <div className="fade-up glass p-5 flex flex-wrap items-center gap-3">
          <span className="fu font-black text-xl">نتيجتك: <span className="fl">{sc}/3</span></span>
          <button className="btn btn-p" onClick={onDone}><Icon n="check" size={20} /> أتقنت هذا الفخ</button>
        </div>
      )}
    </div>
  );
}

function TrapView({ t }: { t: Trap }) {
  const [step, setStep] = useState(0);
  const s = useStore();
  return (
    <section className="glass p-5 md:p-8" aria-label={t.title}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="eyebrow">الدرس {t.lesson}</div><h2 className="fd text-3xl md:text-4xl">{t.title}</h2></div>
        {s.traps[t.id] && <span className="chip on"><Icon n="check" size={18} /> مُتقَن</span>}
      </div>
      <ol className="flex flex-wrap gap-2 my-4" style={{ listStyle: "none", padding: 0 }} aria-label="خطوات الفخ">
        {STEPS.map((n, i) => <li key={i}><button className="chip" aria-pressed={step === i} onClick={() => setStep(i)}>{n}</button></li>)}
      </ol>
      <div key={t.id + step} className="fade-up">
        {step === 0 && <Guess t={t} onNext={() => setStep(1)} />}
        {step === 1 && <Discover t={t} onNext={() => setStep(2)} />}
        {step === 2 && <Understand t={t} onNext={() => setStep(3)} />}
        {step === 3 && <Lock t={t} onDone={() => { update((st) => ({ traps: { ...st.traps, [t.id]: true } })); location.hash = "#/traps"; }} />}
      </div>
      <a href="#/traps" className="btn mt-6">العودة إلى كل الفخاخ</a>
    </section>
  );
}

export default function Traps({ id }: { id: string }) {
  const s = useStore();
  const [lesson, setLesson] = useState(0);
  const t = traps.find((x) => x.id === id);
  const done = Object.values(s.traps).filter(Boolean).length;
  return (
    <>
      <PageHead eyebrow="البوابة الثالثة" title="مختبر نقاط اللخبطة والفخاخ" lead={`${traps.length} فخاً من متشابهات الفصل. لكل فخ أربع خطوات: خمّن، اكتشف، افهم، ثبّت.`} />
      <div className="wrap">
        {t ? <TrapView t={t} /> : (
          <>
            <div className="glass p-4 mb-5 flex flex-wrap items-center gap-2">
              <span className="fu font-extrabold">أتقنت <span className="fl">{done}/{traps.length}</span></span>
              <span className="mx-2 muted">|</span>
              <button className="chip" aria-pressed={!lesson} onClick={() => setLesson(0)}>الكل</button>
              {[1, 2, 3, 4].map((n) => <button key={n} className="chip" aria-pressed={lesson === n} onClick={() => setLesson(n)}>الدرس {n}</button>)}
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {traps.filter((x) => !lesson || x.lesson === lesson).map((x, i) => (
                <Reveal key={x.id} delay={(i % 3) * 60}>
                  <a href={`#/traps/${x.id}`} className="solid tilt block p-5 h-full" style={{ borderColor: s.traps[x.id] ? "var(--em)" : undefined }}>
                    <div className="flex justify-between"><span className="eyebrow">الدرس {x.lesson}</span>{s.traps[x.id] ? <Icon n="check" size={20} className="t-em" /> : <Icon n="alert" size={20} className="t-te" />}</div>
                    <h3 className="fu text-xl font-black mt-2">{x.title}</h3>
                    <p className="muted mt-1 text-[15px]">{x.oneLine}</p>
                  </a>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
