import { HeroCell } from "../sims/HeroCell";
import { GATES, useProgress } from "../components/Shell";
import { Icon, Ploidy, Reveal } from "../components/ui";
import { useStore } from "../lib/store";
import { lessons } from "../data/lessons";
import { traps } from "../data/traps";
import { comparisons } from "../data/comparisons";
import { QUESTION_BANK } from "../data/questions";

const DESC: Record<string, string> = {
  lab: "أربعة دروس بمحاكيات متحركة: انشطار، اقتران، زهرة ثلاثية الأبعاد، دورة الطمث.",
  compare: `${comparisons.length} مقارنة ذهبية بفلاتر وبحث ووضع «اختبر نفسي».`,
  traps: `${traps.length} فخاً بأربع خطوات: خمّن، اكتشف، افهم، ثبّت.`,
  atlas: "بطاقة لكل كائن في الكتاب، ومبارزة بين أي كائنين.",
  games: "خمس ألعاب علمية وخزانة عيّنات تجمعها.",
  exam: `بنك ${QUESTION_BANK.length} سؤالاً، مؤقت حقيقي، ونصف مقالي بنماذج تصحيح.`,
};

export default function Home() {
  const s = useStore();
  const pr = useProgress();
  const span = ["md:col-span-7", "md:col-span-5", "md:col-span-4", "md:col-span-4", "md:col-span-4", "md:col-span-12"];
  return (
    <div className="relative z-10">
      <section data-hero className="relative" style={{ height: "175vh" }} aria-label="الواجهة الرئيسية">
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="wrap h-full grid grid-rows-[auto_minmax(0,1fr)] md:grid-rows-1 md:grid-cols-[1.05fr_1fr] items-center gap-2 md:gap-4 pt-20 pb-24 lg:pb-8 relative">
            <div className="hero-no absolute top-[8%] end-0 md:end-[4%] text-[18rem] md:text-[34rem]" aria-hidden="true">٣</div>
            <div className="relative z-10">
              <div className="specimen mb-4">أحياء الصف الثالث الثانوي · دفعة 2027</div>
              <h1 className="fd" style={{ fontSize: "clamp(2.3rem, 8.5vw, 7rem)", lineHeight: 1.05 }}>
                التكاثر<br />في الكائنات<br /><span className="t-em">الحية</span>
              </h1>
              <p className="prose-ar mt-5 muted text-lg hidden md:block">دروس تُرى وتُجرَّب: تحرّك الخلايا أمامك، وتسحب أيام الدورة بيدك، وتفكّ الزهرة محيطاً بعد محيط. ثم تتدرّب على امتحان نصفه اختيار ونصفه مقال.</p>
              <div className="mt-4 md:mt-6 flex flex-wrap gap-3">
                <a href="#/lab" className="btn btn-p"><Icon n="microscope" size={22} /> ابدأ من مختبر الدروس</a>
                <a href="#/exam" className="btn"><Icon n="exam" size={22} /> معمل الامتحانات</a>
              </div>
              <p className="muted text-sm mt-6 hidden md:flex items-center gap-2"><Icon n="cell" size={18} /> مرّر للأسفل لترى الخلية وهي تنقسم ميتوزياً.</p>
            </div>
            <div className="relative h-full min-h-0 md:h-[78vh] z-10"><HeroCell dark={s.theme === "dark"} /></div>
          </div>
        </div>
      </section>

      <section className="wrap pb-6">
        <Reveal>
          <div className="glass p-6 md:p-8 grid gap-6 md:grid-cols-[1fr_1.2fr] items-center">
            <div>
              <div className="eyebrow">رمز العدد الصبغي في كل الموقع</div>
              <p className="prose-ar mt-1">يُميَّز العدد بالشكل لا باللون فقط:</p>
              <div className="flex flex-wrap gap-3 mt-3 fu text-2xl font-black">
                <span className="solid px-4 py-2"><Ploidy v="n" size={22} /></span>
                <span className="solid px-4 py-2"><Ploidy v="2n" size={22} /></span>
                <span className="solid px-4 py-2"><Ploidy v="3n" size={22} /></span>
              </div>
              <p className="muted text-sm mt-3">دائرة مفرغة = ن · ممتلئة = 2ن · ممتلئة بحلقة = 3ن</p>
            </div>
            <ul className="grid gap-2 text-[16px]" style={{ listStyle: "none", padding: 0 }}>
              <li className="flex gap-3"><span className="t-em fu font-black w-20 shrink-0">الزمرد</span> ميتوزي ونجاح: الحفاظ على العدد.</li>
              <li className="flex gap-3"><span className="t-te fu font-black w-20 shrink-0">التيراكوتا</span> ميوزي وتنبيه وخطأ: اختزال العدد.</li>
              <li className="flex gap-3"><span className="fu font-black w-20 shrink-0"><span className="term">الكهرمان</span></span> مصطلح الوزارة وكلمة مفتاحية وتلميح.</li>
              <li className="flex gap-3 muted">تقدمك الحالي: <b className="fl">{Math.round(pr.value * 100)}%</b> · دروس منجزة: <b className="fl">{Object.values(s.lessons).filter(Boolean).length}/{lessons.length}</b></li>
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="wrap py-10" aria-label="البوابات الست">
        <div className="eyebrow mb-1">ست بوابات</div>
        <h2 className="fd mb-6" style={{ fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)" }}>اختر طريقتك في المذاكرة</h2>
        <div className="grid gap-4 md:grid-cols-12">
          {GATES.map((g, i) => (
            <Reveal key={g.to} className={span[i]} delay={i * 60}>
              <a href={`#/${g.to}`} className="glass tilt block p-6 h-full" style={{ minHeight: i === 0 || i === 5 ? 200 : 170 }}>
                <div className="flex items-center justify-between">
                  <span className="rounded-2xl p-3 bg-em-soft t-em"><Icon n={g.icon} size={28} /></span>
                  <span className="fl muted text-sm">0{i + 1}</span>
                </div>
                <h3 className="fu text-2xl font-black mt-4">{g.name}</h3>
                <p className="muted mt-1 text-[16px]">{DESC[g.to]}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap py-10">
        <Reveal>
          <div className="solid p-6 md:p-10 grid gap-6 md:grid-cols-4">
            {lessons.map((l) => (
              <a key={l.id} href={`#/lab/${l.id}`} className="block">
                <div className="hero-no fl" style={{ fontSize: "5rem", lineHeight: 1 }}>0{l.id}</div>
                <div className="fu text-xl font-black">{l.title}</div>
                <div className="muted text-[15px]">{l.short}</div>
                {s.lessons[l.id] && <div className="t-em fu font-extrabold mt-1 flex items-center gap-1"><Icon n="check" size={18} /> أُنجز</div>}
              </a>
            ))}
          </div>
        </Reveal>
      </section>
    </div>
  );
}
