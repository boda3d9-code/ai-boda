import { useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Ploidy, Reveal, Rich } from "../components/ui";
import { FACT_LABELS, organisms, Organism } from "../data/organisms";
import { OrgArt } from "../sims/Misc";

const first = (s: string) => s.replace("@@", "").trim().split(" ")[0];

function Quiz({ o }: { o: Organism }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<number | null>(null);
  if (!open) return <button className="btn" onClick={() => setOpen(true)}><Icon n="bulb" size={20} /> اختبرني</button>;
  return (
    <div className="fade-up solid p-4" style={{ borderRadius: 14 }}>
      <p className="fu font-extrabold"><Rich t={o.quiz.q} /></p>
      <div className="flex flex-wrap gap-2 mt-2">
        {o.quiz.o.map((x, i) => <button key={i} className={`chip ${pick !== null ? (i === o.quiz.a ? "good" : pick === i ? "warn" : "") : ""}`} disabled={pick !== null} onClick={() => setPick(i)}><Rich t={x} /></button>)}
      </div>
      {pick !== null && <p className="mt-2 text-[15px]"><Rich t={o.quiz.why} /></p>}
    </div>
  );
}

function Duel() {
  const [a, setA] = useState("fern");
  const [b, setB] = useState("spirogyra");
  const A = organisms.find((o) => o.id === a)!, B = organisms.find((o) => o.id === b)!;
  const reason = A.confuse.with === B.id ? A.confuse.why : B.confuse.with === A.id ? B.confuse.why : A.id === B.id ? "اخترت الكائن نفسه." : `${A.name} و${B.name} يتشابهان في بعض الأوجه ويختلفان في أخرى؛ راجع الصفوف المبرزة.`;
  const Sel = ({ v, set, label }: { v: string; set: (s: string) => void; label: string }) => (
    <label className="flex items-center gap-2 fu font-extrabold">{label}
      <select value={v} onChange={(e) => set(e.target.value)} aria-label={label}>{organisms.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>
    </label>
  );
  return (
    <section className="glass p-5 md:p-7 mb-8" aria-label="مبارزة الكائنات">
      <div className="eyebrow">أداة المبارزة</div>
      <h2 className="fd text-3xl mb-3">مبارزة الكائنات</h2>
      <div className="flex flex-wrap gap-4 mb-4">{Sel({ v: a, set: setA, label: "الكائن الأول" })}{Sel({ v: b, set: setB, label: "الكائن الثاني" })}</div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr><th></th><th>{A.name}</th><th>{B.name}</th></tr></thead>
          <tbody>
            {FACT_LABELS.map((l, i) => {
              const same = first(A.facts[i][0]) === first(B.facts[i][0]);
              return <tr key={l} className={same ? "same" : "diff"}><td className="k">{l}</td><td><Rich t={A.facts[i][0]} /></td><td><Rich t={B.facts[i][0]} /></td></tr>;
            })}
            <tr className="diff"><td className="k">الدرس</td><td>{A.lesson}</td><td>{B.lesson}</td></tr>
          </tbody>
        </table>
      </div>
      <p className="muted text-sm mt-2"><span className="t-em fu font-extrabold">الخط الزمردي</span> = وجه شبه، <span className="t-te fu font-extrabold">الخط التيراكوتي</span> = فرق.</p>
      <p className="marginalia mt-3"><b className="fu">سبب اللخبطة: </b><Rich t={reason} /></p>
    </section>
  );
}

export default function Atlas() {
  return (
    <>
      <PageHead eyebrow="البوابة الرابعة" title="أطلس الكائنات الحية" lead="بطاقة لكل كائن ورد في الكتاب بمخطط واحد: موقعه، تكاثره، العدد الصبغي، خطواته، وما يُخلط به." />
      <div className="wrap">
        <Duel />
        <div className="grid gap-5 md:grid-cols-2">
          {organisms.map((o, i) => (
            <Reveal key={o.id} delay={(i % 2) * 70}>
              <article className="glass p-5 md:p-6 h-full" aria-label={o.name}>
                <div className="grid grid-cols-[130px_1fr] gap-3 items-center">
                  <div className="solid p-1" style={{ borderRadius: 14 }}><OrgArt kind={o.art} /></div>
                  <div>
                    <div className="eyebrow">الدرس {o.lesson} · <span className="fl">{o.sci}</span></div>
                    <h2 className="fu text-2xl font-black">{o.name}</h2>
                    <p className="text-[15px] muted">{o.facts[0][0]} · {o.facts[1][0]}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  {o.ploidy.map(([n, p]) => <span key={n} className="solid px-3 py-1 fu font-extrabold" style={{ borderRadius: 999 }}>{n}: <Ploidy v={p} /></span>)}
                </div>
                <h3 className="fu font-black mt-4">خطوات التكاثر</h3>
                <ol className="mt-1 pe-5 list-decimal text-[16px]">{o.steps.map((s, k) => <li key={k}>{s}</li>)}</ol>
                <p className="marginalia mt-4"><b className="fu">أكثر ما يُخلط به: </b>{organisms.find((x) => x.id === o.confuse.with)?.name}. <Rich t={o.confuse.why} /></p>
                <p className="mt-3 fu font-extrabold flex items-center gap-2"><Icon n="bulb" size={20} className="t-am" />{o.mnemonic}</p>
                <div className="mt-4"><Quiz o={o} /></div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
