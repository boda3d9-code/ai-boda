import { Footer, Nav, PageHead, Page } from "./components/Shell";
import { useRoute, useStore } from "./lib/store";
import Home from "./pages/Home";
import { LessonView, LessonsIndex } from "./pages/Lessons";
import Compare from "./pages/Compare";
import Traps from "./pages/Traps";
import Atlas from "./pages/Atlas";
import Games from "./pages/Games";
import Exam from "./pages/Exam";
import { REVIEW_FLAGS } from "./data/games";

function Review() {
  return (
    <>
      <PageHead eyebrow="للمعلم والطالب" title="نقاط تحتاج مراجعة بكتاب الوزارة" lead="هذه المواضع كُتبت بأشهر صياغة في الكتاب المصري، وموسومة داخل الموقع بـ «راجع الكتاب». تحقق منها من الطبعة التي بين يديك." />
      <div className="wrap grid gap-3">
        {REVIEW_FLAGS.map((r) => (
          <div key={r.id} className="solid p-4 flex gap-3 items-start" style={{ borderRadius: 14 }}>
            <span className="specimen fl">{r.id}</span>
            <div><div className="fu font-extrabold">{r.where}</div><p className="muted">{r.text}</p></div>
          </div>
        ))}
      </div>
      <Footer />
    </>
  );
}

export default function App() {
  const { page, arg } = useRoute();
  useStore();
  let view;
  switch (page) {
    case "lab": view = arg ? <LessonView id={+arg} /> : <LessonsIndex />; break;
    case "compare": view = <Compare />; break;
    case "traps": view = <Traps id={arg} />; break;
    case "atlas": view = <Atlas />; break;
    case "games": view = <Games id={arg} />; break;
    case "exam": view = <Exam />; break;
    case "review": view = <Review />; break;
    default: view = <><Home /><Footer /></>;
  }
  return (
    <div className="relative min-h-screen scroll-pad">
      <div className="aura a1" aria-hidden="true" /><div className="aura a2" aria-hidden="true" /><div className="aura a3" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <a href="#main" className="sr-only focus:not-sr-only" style={{ position: "absolute", zIndex: 60 }}>تخطَّ إلى المحتوى</a>
      <Nav page={page} />
      <div id="main"><Page>{view}</Page></div>
    </div>
  );
}
