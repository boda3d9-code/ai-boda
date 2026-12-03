import { ReactNode, useEffect, useMemo, useState } from "react";
import { Footer, PageHead } from "../components/Shell";
import { Icon, Ploidy, PloidyGlyph, ProcBadge, Rich, normP, shuffle } from "../components/ui";
import { CYCLES, CycleSet, DIFFS, HCASES, KEYWORDS, PLOIDY, SAMPLES, GAME_META } from "../data/games";
import { update, useStore } from "../lib/store";
import { HormoneChart } from "../sims/Menstrual";

interface Api { apply: (res: boolean[], hints?: number) => void; next: () => void; lives: number; level: number; timer: boolean; last: boolean }

function Choice({ api, prompt, extra, options, render, correct, why, secs }: { api: Api; prompt: ReactNode; extra?: ReactNode; options: string[]; render?: (o: string) => ReactNode; correct: number; why: string; secs: number }) {
  const [pick, setPick] = useState<number | null>(null);
  const [left, setLeft] = useState(secs);
  const [hid, setHid] = useState<number[]>([]);
  useEffect(() => {
    if (!api.timer || pick !== null) return;
    if (left <= 0) { setPick(-1); api.apply([false]); return; }
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left, pick]);
  const choose = (i: number) => { if (pick !== null || api.lives <= 0) return; setPick(i); api.apply([i === correct]); };
  const hint = () => {
    const wrong = options.map((_, i) => i).filter((i) => i !== correct && !hid.includes(i));
    if (wrong.length > 1 || (wrong.length === 1 && options.length > 2)) { setHid([...hid, wrong[0]]); api.apply([], 1); }
  };
  return (
    <div className="fade-up">
      {api.timer && <div className="mb-3" aria-label="الوقت المتبقي"><div style={{ height: 8, borderRadius: 4, background: "var(--hair)" }}><div style={{ height: 8, borderRadius: 4, background: left <= 2 ? "var(--te)" : "var(--em)", width: `${(left / secs) * 100}%`, transition: "width 1s linear" }} /></div><span className="fl muted text-sm">{left}s</span></div>}
      <p className="fu text-2xl font-black leading-snug">{prompt}</p>
      {extra}
      <div className="grid gap-2 mt-4 md:grid-cols-2" role="group" aria-label="الاختيارات">
        {options.map((o, i) => !hid.includes(i) && (
          <button key={i} onClick={() => choose(i)} disabled={pick !== null} className={`btn justify-start text-start ${pick !== null ? (i === correct ? "good" : pick === i ? "warn" : "") : ""}`} style={{ height: "auto", minHeight: 52, padding: "10px 16px", fontFamily: "Vazirmatn", fontWeight: 600 }}>
            {render ? render(o) : <Rich t={o} />}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-4">
        {pick === null && <button className="btn" onClick={hint} disabled={api.lives <= 0}><Icon n="bulb" size={20} className="t-am" /> تلميح (−3 نقاط)</button>}
        {pick !== null && api.lives > 0 && <button className="btn btn-p" onClick={api.next}>{api.last ? "عرض النتيجة" : "التالي"}</button>}
      </div>
      {pick !== null && <p className="fade-up solid p-4 mt-3" style={{ borderRadius: 14, borderColor: pick === correct ? "var(--em)" : "var(--te)" }}><b className="fu" style={{ color: pick === correct ? "var(--em)" : "var(--te)" }}>{pick === correct ? "صحيح. " : pick === -1 ? "انتهى الوقت. " : "ليس صحيحاً. "}</b><Rich t={why} /></p>}
    </div>
  );
}

function CycleItem({ api, set }: { api: Api; set: CycleSet }) {
  const order = useMemo(() => shuffle(set.steps.map((s, i) => ({ ...s, i }))), [set]);
  const [next, setNext] = useState(0);
  const [flash, setFlash] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [hint, setHint] = useState(false);
  const done = next >= set.steps.length;
  const tap = (it: (typeof order)[number]) => {
    if (api.lives <= 0 || done) return;
    setHint(false);
    if (it.i === next) {
      api.apply([true]); setNext(next + 1); setFlash(null);
      setMsg(`${it.proc ? it.proc + " · " : ""}العدد الصبغي ${it.p}. ${it.why}`);
    } else {
      api.apply([false]); setFlash(it.i);
      setMsg(`ليست الخطوة التالية. تلك الخطوة عددها الصبغي ${it.p}${it.proc ? " وعمليتها " + it.proc : ""}. المطلوب الآن: ${set.steps[next].why}`);
      setTimeout(() => setFlash(null), 900);
    }
  };
  return (
    <div className="fade-up">
      <p className="fu text-2xl font-black">رتّب مراحل: {set.name}</p>
      <p className="muted text-sm">انقر المراحل بترتيبها الصحيح. الخطأ في الترتيب يكلّف محاولة.</p>
      <div className="solid p-3 mt-3" style={{ borderRadius: 14, minHeight: 72 }} aria-label="المسار">
        <ol className="flex flex-wrap gap-2" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {set.steps.slice(0, next).map((s, i) => (
            <li key={i} className="pop flex items-center gap-2 rounded-full px-3 py-1 fu font-extrabold" style={{ border: "1.5px solid var(--em)" }}>
              <span className="fl muted">{i + 1}</span>{s.t}<Ploidy v={s.p} size={14} />{s.proc && <ProcBadge proc={s.proc} />}
            </li>
          ))}
          {!done && <li className="muted flex items-center">… الخطوة {next + 1}</li>}
        </ol>
      </div>
      <div className="grid gap-2 mt-3 md:grid-cols-2">
        {order.filter((o) => o.i >= next).map((o) => (
          <button key={o.i} onClick={() => tap(o)} className={`btn justify-start text-start ${flash === o.i ? "warn" : ""}`} style={{ height: "auto", minHeight: 52, padding: "10px 16px", fontFamily: "Vazirmatn", fontWeight: 600, boxShadow: hint && o.i === next ? "0 0 0 3px var(--am)" : undefined }}>{o.t}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3 mt-4">
        {!done && <button className="btn" onClick={() => { setHint(true); api.apply([], 1); }}><Icon n="bulb" size={20} className="t-am" /> تلميح (−3 نقاط)</button>}
        {done && <button className="btn btn-p" onClick={api.next}>عرض النتيجة</button>}
      </div>
      {msg && <p key={msg} className="fade-up solid p-4 mt-3" style={{ borderRadius: 14 }}><Rich t={msg} /></p>}
    </div>
  );
}

function KeywordItem({ api, k }: { api: Api; k: (typeof KEYWORDS)[number] }) {
  const parts = k.text.split(/\{\{(.+?)\}\}/);
  const blanks = parts.filter((_, i) => i % 2);
  const [vals, setVals] = useState<string[]>(blanks.map(() => ""));
  const [checked, setChecked] = useState(false);
  let bi = -1;
  const check = () => {
    const res = vals.map((v, i) => v === blanks[i]);
    const wrong = res.some((r) => !r);
    api.apply([...res.filter(Boolean), ...(wrong ? [false] : [])]);
    setChecked(true);
  };
  const hint = () => {
    const i = vals.findIndex((v, j) => v !== blanks[j]);
    if (i >= 0) { setVals(vals.map((v, j) => (j === i ? blanks[j] : v))); api.apply([], 1); }
  };
  return (
    <div className="fade-up">
      <p className="eyebrow">أكمل الإجابة النموذجية</p>
      <p className="fu text-xl font-black mt-1">{k.q}</p>
      <p className="solid p-5 mt-3 text-lg" style={{ borderRadius: 14, lineHeight: 2.4 }}>
        {parts.map((p, i) => {
          if (i % 2 === 0) return <Rich key={i} t={p} />;
          bi++;
          const b = bi;
          const ok = checked && vals[b] === blanks[b];
          return (
            <select key={i} value={vals[b]} disabled={checked} aria-label={`الفراغ ${b + 1}`} onChange={(e) => setVals(vals.map((v, j) => (j === b ? e.target.value : v)))} className={`mx-1 ${checked ? (ok ? "good" : "warn") : ""}`} style={{ minWidth: 120, fontWeight: 700 }}>
              <option value="">— اختر —</option>
              {shuffleOnce(k.bank, k.text).map((w) => <option key={w} value={w}>{w}</option>)}
            </select>
          );
        })}
      </p>
      <div className="flex flex-wrap gap-3 mt-4">
        {!checked && <button className="btn btn-p" disabled={vals.some((v) => !v) || api.lives <= 0} onClick={check}><Icon n="check" size={20} /> تحقق</button>}
        {!checked && <button className="btn" onClick={hint} disabled={api.lives <= 0}><Icon n="bulb" size={20} className="t-am" /> تلميح (−3 نقاط)</button>}
        {checked && api.lives > 0 && <button className="btn btn-p" onClick={api.next}>{api.last ? "عرض النتيجة" : "التالي"}</button>}
      </div>
      {checked && (
        <div className="fade-up solid p-4 mt-3" style={{ borderRadius: 14 }}>
          <p><b className="fu">الكلمات الصحيحة: </b>{blanks.map((b) => <mark key={b} className="kw me-1">{b}</mark>)}</p>
          <p className="mt-1"><Rich t={k.why} /></p>
        </div>
      )}
    </div>
  );
}
const cache: Record<string, string[]> = {};
function shuffleOnce(a: string[], key: string) { return (cache[key] ??= shuffle(a)); }

function Room({ gid }: { gid: string }) {
  const s = useStore();
  const [level, setLevel] = useState(1);
  const [timer, setTimer] = useState(false);
  const [phase, setPhase] = useState<"menu" | "play" | "end">("menu");
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBest] = useState(0);
  const [right, setRight] = useState(0);
  const [total, setTotal] = useState(1);
  const [items, setItems] = useState<any[]>([]);
  const [idx, setIdx] = useState(0);
  const meta = GAME_META.find((g) => g.id === gid)!;
  const stats = s.games[gid];
  const hasTimer = gid === "ploidy" || gid === "diff" || gid === "hormones";
  const secs = gid === "hormones" ? [30, 22, 15][level - 1] : [8, 6, 4][level - 1];
  const sample = SAMPLES.find((x) => x.id === `${gid}-${level}`)!;

  const start = () => {
    let it: any[] = [];
    let t = 0;
    if (gid === "cycles") { const c = CYCLES.find((x) => x.level === level)!; it = [c]; t = c.steps.length; }
    if (gid === "hormones") { it = shuffle(HCASES.filter((x) => x.level === level)); t = it.length; }
    if (gid === "ploidy") { it = shuffle(PLOIDY.filter((x) => x.level === level)); t = it.length; }
    if (gid === "keywords") { it = KEYWORDS.filter((x) => x.level === level); t = it.reduce((a, k) => a + (k.text.match(/\{\{/g) || []).length, 0); }
    if (gid === "diff") { it = shuffle(DIFFS.filter((x) => x.level === level)); t = it.length; }
    setItems(it); setTotal(t); setIdx(0); setLives(3); setScore(0); setStreak(0); setBest(0); setRight(0); setPhase("play");
  };
  const apply = (res: boolean[], hints = 0) => {
    let sc = score, st = streak, lv = lives, rt = right, bs = bestStreak;
    res.forEach((ok) => { if (ok) { sc += 10 + Math.min(st, 5) * 2; st++; rt++; bs = Math.max(bs, st); } else { lv--; st = 0; } });
    sc = Math.max(0, sc - 3 * hints);
    setScore(sc); setStreak(st); setLives(lv); setRight(rt); setBest(bs);
  };
  const finish = () => {
    const won = lives > 0 && right / total >= 0.6;
    update((st) => ({
      games: { ...st.games, [gid]: { best: Math.max(st.games[gid]?.best ?? 0, score), plays: (st.games[gid]?.plays ?? 0) + 1, bestStreak: Math.max(st.games[gid]?.bestStreak ?? 0, bestStreak) } },
      samples: won && !st.samples.includes(sample.id) ? [...st.samples, sample.id] : st.samples,
    }));
    setPhase("end");
  };
  const next = () => { if (idx + 1 >= items.length) finish(); else setIdx(idx + 1); };
  const api: Api = { apply, next, lives, level, timer: timer && hasTimer, last: idx + 1 >= items.length };
  const it = items[idx];
  const won = lives > 0 && right / total >= 0.6;

  return (
    <section className="glass p-5 md:p-8" aria-label={meta.name}>
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div><div className="eyebrow">{meta.desc}</div><h2 className="fd text-3xl">{meta.name}</h2></div>
        {stats && <div className="muted text-sm fu font-extrabold">أفضل نتيجة: <span className="fl">{stats.best}</span> · أطول سلسلة: <span className="fl">{stats.bestStreak}</span> · مرات اللعب: <span className="fl">{stats.plays}</span></div>}
      </div>
      {phase === "menu" && (
        <div className="mt-5 grid gap-4">
          <div role="group" aria-label="مستوى الصعوبة" className="flex flex-wrap gap-2">
            {["سهل", "متوسط", "صعب"].map((n, i) => <button key={n} className="chip" aria-pressed={level === i + 1} onClick={() => setLevel(i + 1)}>المستوى {i + 1}: {n}</button>)}
          </div>
          {hasTimer && <label className="flex items-center gap-2 fu font-extrabold min-h-[44px]"><input type="checkbox" checked={timer} onChange={(e) => setTimer(e.target.checked)} style={{ width: 22, height: 22, accentColor: "var(--em)" }} /><Icon n="timer" size={22} /> مؤقت لكل سؤال ({secs} ثانية)</label>}
          <p className="muted text-[15px]">ثلاث محاولات خطأ فقط. السلسلة تزيد النقاط، والتلميح يخصم 3 نقاط. اكسب العيّنة بنجاح لا يقل عن 60%: <b>{sample.name}</b>.</p>
          <button className="btn btn-p justify-self-start" onClick={start}><Icon n="play" size={20} /> ابدأ</button>
        </div>
      )}
      {phase === "play" && it && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center gap-4 mb-4 fu font-extrabold">
            <span className="flex items-center gap-1" aria-label={`المحاولات المتبقية ${lives}`}>{[0, 1, 2].map((i) => <Icon key={i} n="drop" size={22} className={i < lives ? "t-em" : "muted"} />)}</span>
            <span>النقاط <span className="fl">{score}</span></span>
            <span>السلسلة <span className="fl">{streak}</span></span>
            <span className="muted">{gid === "cycles" ? "" : `${idx + 1}/${items.length}`}</span>
          </div>
          {gid === "ploidy" && <Choice key={idx} api={api} secs={secs} prompt={<>ما العدد الصبغي لـ: <span className="term">{it.item}</span>؟</>} options={["n", "2n", "3n"]} render={(o) => <Ploidy v={o} size={18} />} correct={["n", "2n", "3n"].indexOf(it.p)} why={`${it.item}: ${it.p === "n" ? "ن" : it.p === "2n" ? "2ن" : "3ن"}. ${it.why}`} />}
          {gid === "diff" && <Choice key={idx} api={api} secs={secs} prompt={<>العبارة: «{it.d}» تصف:</>} options={[it.A, it.B]} correct={it.a} why={it.why} />}
          {gid === "hormones" && <Choice key={idx} api={api} secs={secs} prompt={it.q} extra={<div className="solid p-2 mt-3" style={{ borderRadius: 14, maxWidth: 560 }}><HormoneChart scenario={it.sc} day={it.day} compact /></div>} options={it.o} correct={it.a} why={it.why} />}
          {gid === "cycles" && <CycleItem key={level} api={api} set={it} />}
          {gid === "keywords" && <KeywordItem key={idx} api={api} k={it} />}
          {lives <= 0 && (
            <div className="fade-up solid p-4 mt-4 flex flex-wrap items-center gap-3" style={{ borderRadius: 14, borderColor: "var(--te)" }}>
              <span className="fu font-black t-te">انتهت المحاولات الثلاث.</span>
              <button className="btn btn-te" onClick={finish}>عرض النتيجة</button>
            </div>
          )}
        </div>
      )}
      {phase === "end" && (
        <div className="mt-5 fade-up grid gap-4">
          <p className="fu text-3xl font-black">{won ? "أحسنت: اكتمل التحدي" : "حاول مرة أخرى"}</p>
          <p className="text-lg">النقاط: <b className="fl">{score}</b> · صحيح: <b className="fl">{right}/{total}</b> · أطول سلسلة: <b className="fl">{bestStreak}</b></p>
          {won && (
            <div className="solid p-4 flex items-center gap-3 specimen-card" style={{ borderRadius: 14, borderColor: "var(--am)", maxWidth: 420 }}>
              <Icon n="trophy" size={34} className="t-am" />
              <div><div className="eyebrow">عيّنة جديدة في خزانتك</div><div className="fu text-xl font-black">{sample.name}</div><div className="muted text-sm">{sample.note}</div></div>
            </div>
          )}
          <div className="flex flex-wrap gap-3"><button className="btn btn-p" onClick={start}><Icon n="reset" size={20} /> العب مرة أخرى</button><button className="btn" onClick={() => setPhase("menu")}>تغيير المستوى</button></div>
        </div>
      )}
    </section>
  );
}

export default function Games({ id }: { id: string }) {
  const s = useStore();
  const gid = GAME_META.some((g) => g.id === id) ? id : "cycles";
  return (
    <>
      <PageHead eyebrow="البوابة الخامسة" title="ساحة الألعاب العلمية" lead="خمس ألعاب بثلاثة مستويات. كل نجاح يضيف عيّنة إلى خزانتك." />
      <div className="wrap">
        <div className="flex flex-wrap gap-2 mb-5" role="tablist" aria-label="الألعاب">
          {GAME_META.map((g) => <a key={g.id} role="tab" aria-selected={gid === g.id} href={`#/games/${g.id}`} className={`chip ${gid === g.id ? "on" : ""}`}><Icon n={g.icon} size={20} />{g.name}</a>)}
        </div>
        <Room key={gid} gid={gid} />
        <section className="mt-10" aria-label="خزانة العيّنات">
          <div className="eyebrow">خزانة العيّنات</div>
          <h2 className="fd text-3xl mb-4">عيّناتك <span className="fl text-xl muted">{s.samples.length}/{SAMPLES.length}</span></h2>
          <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {SAMPLES.map((x, i) => {
              const have = s.samples.includes(x.id);
              return (
                <div key={x.id} className="solid p-4" style={{ borderRadius: 14, transform: `rotate(${(i % 3 - 1) * 1.2}deg)`, borderStyle: have ? "solid" : "dashed", opacity: have ? 1 : 0.55, borderColor: have ? "var(--am)" : undefined }}>
                  <div className="fl muted text-xs">SPECIMEN {String(i + 1).padStart(2, "0")}</div>
                  <div className="fu font-black mt-1">{have ? x.name : "عيّنة مقفلة"}</div>
                  <div className="muted text-sm">{have ? x.note : "اربح المستوى لفتحها"}</div>
                  <div className="mt-2 flex justify-end" style={{ color: have ? "var(--am)" : "var(--ink2)" }}>{have ? <PloidyGlyph v={normP("2ن")} size={20} /> : <Icon n="layers" size={20} />}</div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <Footer />
    </>
  );
}
