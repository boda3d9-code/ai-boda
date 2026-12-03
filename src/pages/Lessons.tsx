import { ReactNode, useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Lazy, Reveal, Rich } from "../components/ui";
import { lessons } from "../data/lessons";
import { traps } from "../data/traps";
import { QUESTION_BANK } from "../data/questions";
import { EssayCard, McqCard } from "../components/Questions";
import { update, useStore } from "../lib/store";
import { MitosisMeiosis } from "../sims/MitosisMeiosis";
import { MiniSim } from "../sims/CellTree";
import { BUDDING, FISSION, FISSION2, PARTHENO, REGEN, SPORES } from "../sims/treeData";
import { PlasmoLife, FernLife, SpiroConjugation, SpiroLife } from "../sims/Lifecycles";
import { FlowerLab } from "../sims/FlowerLab";
import { EmbryoLab } from "../sims/EmbryoLab";
import { MenstrualSim } from "../sims/Menstrual";
import { GametesSim, IVF, NUCLEAR, PollenSacSim, ReproSystems, StripSim, TISSUE } from "../sims/Misc";

const SIMS: Record<string, () => ReactNode> = {
  mitmei: () => <MitosisMeiosis />,
  fission: () => <MiniSim title="الانشطار الثنائي في الظروف المناسبة" fig="1-1" cfg={FISSION} />,
  fission2: () => <MiniSim title="الانشطار في الظروف غير المناسبة: حويصلة ثم انشطار متعدد" fig="1-2" cfg={FISSION2} />,
  budding: () => <MiniSim title="التبرعم في الخميرة" fig="1-3" cfg={BUDDING} note="في الهيدرا يتكوّن البرعم من جدار الجسم بالطريقة نفسها." />,
  regen: () => <MiniSim title="التجدد في الهيدرا" fig="1-4" cfg={REGEN} />,
  spores: () => <MiniSim title="التكاثر بالجراثيم في فطر عفن الخبز" fig="1-5" cfg={SPORES} />,
  partheno: () => <MiniSim title="التوالد البكري في النحل" fig="1-6" cfg={PARTHENO} />,
  tissue: () => <StripSim title="زراعة الأنسجة النباتية" fig="1-7" steps={TISSUE} />,
  spiroconj: () => <SpiroConjugation />,
  spirolife: () => <SpiroLife />,
  plasmo: () => <PlasmoLife />,
  fern: () => <FernLife />,
  flower: () => <FlowerLab />,
  pollensac: () => <PollenSacSim />,
  repro: () => <ReproSystems />,
  gametes: () => <GametesSim />,
  menstrual: () => <MenstrualSim />,
  embryo: () => <EmbryoLab />,
  ivf: () => <StripSim title="أطفال الأنابيب" fig="4-7" steps={IVF} />,
  nuclear: () => <StripSim title="زراعة الأنوية" fig="4-8" steps={NUCLEAR} />,
};

export function LessonsIndex() {
  const s = useStore();
  return (
    <>
      <PageHead eyebrow="البوابة الأولى" title="مختبر الدروس" lead="كل درس بالترتيب نفسه: سؤال يفتح الذهن، شرح مرئي، محاكٍ تفاعلي، توقّع ثم تحقق، ملخص امتحاني، فخاخ، واختبار قصير." />
      <div className="wrap grid gap-5 md:grid-cols-12 pb-8">
        {lessons.map((l, i) => (
          <Reveal key={l.id} className={i % 3 === 0 ? "md:col-span-7" : "md:col-span-5"} delay={i * 60}>
            <a href={`#/lab/${l.id}`} className="glass tilt relative overflow-hidden block p-7 h-full" style={{ minHeight: 230 }}>
              <div className="hero-no fl absolute -top-4 end-3" style={{ fontSize: "9rem" }} aria-hidden="true">0{l.id}</div>
              <div className="relative">
                <span className="rounded-2xl p-3 bg-em-soft t-em inline-block"><Icon n={l.icon} size={28} /></span>
                <h2 className="fu text-3xl font-black mt-4">{l.title}</h2>
                <p className="muted mt-1">{l.short}</p>
                <p className="mt-3 fu font-extrabold flex items-center gap-1" style={{ color: s.lessons[l.id] ? "var(--em)" : "var(--ink2)" }}>
                  <Icon n={s.lessons[l.id] ? "check" : "play"} size={18} />{s.lessons[l.id] ? `أُنجز · نتيجة الاختبار ${s.quiz[l.id] ?? 0}/3` : "لم يبدأ بعد"}
                </p>
              </div>
            </a>
          </Reveal>
        ))}
      </div>
      <Footer />
    </>
  );
}

function TryIt({ t }: { t: (typeof lessons)[number]["tryIt"] }) {
  const [pick, setPick] = useState<number | null>(null);
  return (
    <section className="glass p-6 md:p-8 my-8" aria-label="جرّب بنفسك">
      <div className="eyebrow flex items-center gap-2"><Icon n="bulb" size={20} className="t-am" /> جرّب بنفسك: توقّع ثم تحقق</div>
      <p className="fu text-2xl font-black mt-2"><Rich t={t.q} /></p>
      <div className="grid gap-2 mt-3 md:max-w-xl">
        {t.opts.map((o, i) => (
          <button key={i} className={`btn justify-start ${pick !== null ? (i === t.ans ? "good" : pick === i ? "warn" : "") : ""}`} disabled={pick !== null} onClick={() => setPick(i)} style={{ height: "auto", minHeight: 48, padding: "10px 16px", fontFamily: "Vazirmatn", fontWeight: 500 }}><Rich t={o} /></button>
        ))}
      </div>
      {pick !== null && (
        <p className="fade-up mt-3 solid p-4" style={{ borderRadius: 14 }}>
          <b className="fu" style={{ color: pick === t.ans ? "var(--em)" : "var(--te)" }}>{pick === t.ans ? "توقعك صحيح. " : "توقعك مختلف. "}</b><Rich t={t.explain} />
        </p>
      )}
    </section>
  );
}

function Quiz({ lessonId, ids }: { lessonId: number; ids: string[] }) {
  const qs = ids.map((id) => QUESTION_BANK.find((q) => q.id === id)!);
  const mcqs = qs.filter((q) => q.type === "mcq");
  const essay = qs.find((q) => q.type === "essay");
  const [picks, setPicks] = useState<(number | null)[]>(mcqs.map(() => null));
  const done = picks.every((p) => p !== null);
  const score = picks.filter((p, i) => p === mcqs[i].correct).length;
  const s = useStore();
  return (
    <section aria-label="اختبار سريع" className="my-10">
      <div className="eyebrow">اختبار سريع</div>
      <h3 className="fu text-3xl font-black mb-2">ثلاثة أسئلة اختيار وسؤال مقالي</h3>
      {mcqs.map((q, i) => (
        <McqCard key={q.id} q={q} idx={i + 1} picked={picks[i]} reveal={picks[i] !== null} onPick={(k) => picks[i] === null && setPicks(picks.map((p, j) => (j === i ? k : p)))} />
      ))}
      {done && <p className="fade-up fu font-black text-xl">نتيجتك في الاختيار: <span className="fl">{score}/3</span></p>}
      {essay && <EssayCard q={essay} idx={1} />}
      <div className="mt-6 glass p-5 flex flex-wrap items-center gap-3">
        <button className="btn btn-p" disabled={!done} onClick={() => update((st) => ({ lessons: { ...st.lessons, [lessonId]: true }, quiz: { ...st.quiz, [lessonId]: score } }))}>
          <Icon n="check" size={20} /> علّم الدرس كمكتمل
        </button>
        {!done && <span className="muted text-sm">أجب عن الأسئلة الثلاثة أولاً.</span>}
        {s.lessons[lessonId] && <span className="t-em fu font-extrabold">تم إنجاز هذا الدرس وتحديث نسبة الإنجاز.</span>}
      </div>
    </section>
  );
}

export function LessonView({ id }: { id: number }) {
  const l = lessons.find((x) => x.id === id);
  if (!l) return <PageHead eyebrow="خطأ" title="الدرس غير موجود" />;
  const lt = traps.filter((t) => l.trapIds.includes(t.id) && t.lesson === l.id);
  return (
    <>
      <PageHead eyebrow={`الدرس ${l.id} من 4`} title={l.title} no={`0${l.id}`} />
      <article className="wrap pb-6">
        <Reveal>
          <aside className="glass p-6 md:p-8 flex gap-4 items-start">
            <Icon n="bulb" size={34} className="t-am shrink-0" />
            <div><div className="eyebrow">سؤال المدخل</div><p className="fd text-2xl md:text-3xl leading-snug mt-1">{l.hook}</p></div>
          </aside>
        </Reveal>
        {l.blocks.map((b, i) => (
          <section key={i} className="mt-10" aria-label={b.h}>
            <Reveal>
              <div className="flex items-baseline gap-3"><span className="fl muted text-sm">{l.id}.{i + 1}</span><h2 className="fd text-3xl md:text-4xl">{b.h}</h2></div>
              <div className="prose-ar mt-3">{b.p.map((p, k) => <p key={k}><Rich t={p} /></p>)}</div>
            </Reveal>
            {b.sims?.map((k) => <Lazy key={k} minH={380}>{SIMS[k]?.()}</Lazy>)}
          </section>
        ))}
        <TryIt t={l.tryIt} />
        <section className="my-10" aria-label="ملخص امتحاني">
          <div className="eyebrow">ملخص امتحاني بمصطلحات الوزارة</div>
          <div className="solid p-6 md:p-8 mt-2">
            <ul className="grid gap-3 prose-ar" style={{ listStyle: "none", padding: 0, maxWidth: "none" }}>
              {l.summary.map((x, i) => <li key={i} className="flex gap-3"><span className="fl muted">{i + 1}</span><span><Rich t={x} /></span></li>)}
            </ul>
          </div>
        </section>
        <section className="my-10" aria-label="فخاخ هذا الدرس">
          <div className="eyebrow">فخاخ هذا الدرس</div>
          <div className="grid gap-3 md:grid-cols-2 mt-2">
            {lt.map((t) => (
              <a key={t.id} href={`#/traps/${t.id}`} className="solid p-5 block tilt" style={{ borderColor: "var(--te)" }}>
                <div className="fu font-black text-xl flex items-center gap-2"><Icon n="alert" size={22} className="t-te" />{t.title}</div>
                <p className="muted mt-1 text-[15px]">{t.oneLine}</p>
              </a>
            ))}
          </div>
        </section>
        <Quiz key={l.id} lessonId={l.id} ids={l.quizIds} />
        <nav className="flex justify-between gap-3 mt-6" aria-label="التنقل بين الدروس">
          {l.id > 1 ? <a className="btn" href={`#/lab/${l.id - 1}`}>الدرس السابق</a> : <span />}
          {l.id < 4 ? <a className="btn btn-p" href={`#/lab/${l.id + 1}`}>الدرس التالي</a> : <a className="btn btn-p" href="#/exam">امتحن نفسك</a>}
        </nav>
      </article>
      <Footer />
    </>
  );
}
