import { useMemo, useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Reveal, Rich } from "../components/ui";
import { comparisons, Comparison } from "../data/comparisons";

type Mode = "none" | "diff" | "same";
const clean = (s: string) => s.replace("@@", "").trim();

function Card({ c }: { c: Comparison }) {
  const [hide, setHide] = useState<number>(-1);
  const [mode, setMode] = useState<Mode>("none");
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const cycleHide = () => { setHide((h) => (h + 1 >= c.cols.length ? -1 : h + 1)); setShown({}); };
  return (
    <Reveal>
      <article className="glass p-5 md:p-6 mb-6" aria-label={c.title}>
        <header className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <div className="eyebrow">الدرس {c.lesson} · {c.topic}</div>
            <h2 className="fu text-2xl font-black">{c.title}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="chip" aria-pressed={hide >= 0} onClick={cycleHide}><Icon n="search" size={18} />{hide < 0 ? "اختبر نفسي" : `يُخفى: ${c.cols[hide]}`}</button>
            <button className="chip" aria-pressed={mode !== "none"} onClick={() => setMode(mode === "none" ? "diff" : mode === "diff" ? "same" : "none")}>
              <Icon n="scale" size={18} />{mode === "none" ? "أبرز الفروق" : mode === "diff" ? "الفروق مبرزة" : "أوجه الشبه مبرزة"}
            </button>
          </div>
        </header>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th></th>{c.cols.map((x, i) => <th key={i}>{x}</th>)}</tr></thead>
            <tbody>
              {c.rows.map((r, ri) => {
                const vals = r.slice(1).map(clean);
                const same = vals.every((v) => v === vals[0]);
                const cls = mode === "diff" && !same ? "diff" : mode === "same" && same ? "same" : "";
                return (
                  <tr key={ri} className={cls}>
                    <td className="k">{r[0]}</td>
                    {r.slice(1).map((v, ci) => {
                      const key = `${ri}-${ci}`;
                      if (hide === ci && !shown[key]) return <td key={ci} className="hid" tabIndex={0} role="button" onClick={() => setShown({ ...shown, [key]: true })} onKeyDown={(e) => e.key === "Enter" && setShown({ ...shown, [key]: true })}>اضغط للإظهار</td>;
                      return <td key={ci}><Rich t={v} /></td>;
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {c.mnemonic && <p className="marginalia mt-3"><b className="fu">قاعدة تذكّر: </b>{c.mnemonic}</p>}
      </article>
    </Reveal>
  );
}

export default function Compare() {
  const [lesson, setLesson] = useState(0);
  const [topic, setTopic] = useState("");
  const [q, setQ] = useState("");
  const topics = useMemo(() => Array.from(new Set(comparisons.map((c) => c.topic))), []);
  const list = comparisons.filter((c) => (!lesson || c.lesson === lesson) && (!topic || c.topic === topic) && (!q || (c.title + c.rows.flat().join(" ")).includes(q)));
  return (
    <>
      <PageHead eyebrow="البوابة الثانية" title="موسوعة المقارنات الذهبية" lead={`${comparisons.length} مقارنة. صفّ بحسب الدرس والموضوع، وابحث، ثم اخفِ عموداً لتتذكره أو أبرز الفروق وأوجه الشبه.`} />
      <div className="wrap">
        <div className="glass p-4 md:p-5 mb-6 grid gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية بحسب الدرس">
            <button className="chip" aria-pressed={!lesson} onClick={() => setLesson(0)}>كل الدروس</button>
            {[1, 2, 3, 4].map((n) => <button key={n} className="chip" aria-pressed={lesson === n} onClick={() => setLesson(n)}>الدرس {n}</button>)}
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية بحسب الموضوع">
            <button className="chip" aria-pressed={!topic} onClick={() => setTopic("")}>كل المواضيع</button>
            {topics.map((t) => <button key={t} className="chip" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t}</button>)}
          </div>
          <label className="flex items-center gap-2" htmlFor="cq"><Icon n="search" size={22} />
            <input id="cq" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن مصطلح أو مقارنة…" className="flex-1 min-h-[44px] r14 px-3" style={{ border: "1px solid var(--hair)", background: "var(--bg)", borderRadius: 14 }} />
          </label>
          <p className="muted text-sm">يعرض {list.length} من {comparisons.length} مقارنة.</p>
        </div>
        {list.map((c) => <Card key={c.id} c={c} />)}
        {!list.length && <p className="solid p-8 text-center muted">لا توجد نتائج مطابقة.</p>}
      </div>
      <Footer />
    </>
  );
}
