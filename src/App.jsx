import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Gamepad2,
  FlaskConical,
  Mic,
  Flag,
  NotebookPen,
  Users,
  Presentation,
  Library,
  Menu,
  ChevronDown,
  ArrowRight,
  Download,
  Upload,
  RotateCcw,
  UserRound,
  Check,
  Sparkles,
  Compass,
  ArrowUpRight,
  ChartColumn,
  MessageSquareQuote,
  Rocket,
  BriefcaseBusiness,
  Crown,
  BookA,
  PiggyBank,
  PlaneTakeoff,
  Smile,
  Trophy,
  Flame,
  HeartHandshake,
  Ellipsis,
  Coins,
  Clock3,
} from "lucide-react";
import { useStore } from "./store.jsx";
import {
  company,
  finishedLessons,
  initialState,
  lakh,
  money,
  validateImport,
} from "./engine.js";
import { lessons, modules } from "./data.js";
import {
  Brand,
  Card,
  DownloadButton,
  Field,
  Modal,
  Nova,
  PageTitle,
  Progress,
  Term,
  Missing,
  download,
} from "./ui.jsx";
import {
  Curriculum,
  Lesson,
  Missions,
  Mission,
  Simulator,
  Passport,
  Glossary,
} from "./Learning.jsx";
import Labs from "./Labs.jsx";
import { Arena, Cohort, DemoDay } from "./Community.jsx";
import SceneBackground, { sceneForPath } from "./SceneBackground.jsx";
import GuideCharacter from "./GuideCharacter.jsx";
import { VentureContext, PageExamples } from "./LearningSupport.jsx";
const nav = [
  ["/hq", "Venture HQ", LayoutDashboard, "YOUR HOME BASE"],
  ["/curriculum", "Curriculum", BookOpen, "ALL LESSONS"],
  ["/simulator", "Simulator", ChartColumn, "TRY DECISIONS"],
  ["/labs/pricing", "Labs", FlaskConical, "PLAY WITH IDEAS"],
  ["/roleplay/customer", "Arena", MessageSquareQuote, "PRACTISE TALKING"],
  ["/missions", "Missions", Rocket, "REAL-LIFE TASKS"],
  ["/passport", "Passport", BriefcaseBusiness, "YOUR WORK"],
  ["/cohort", "Cohort", Users, "LEARN TOGETHER"],
  ["/demo-day", "Demo Day", Crown, "SHOW YOUR IDEA"],
  ["/glossary", "Word Book", BookA, "WORDS MADE SIMPLE"],
];
export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <>
      <SceneBackground
        scene={sceneForPath(pathname)}
        variant={pathname === "/" ? "home" : pathname === "/hq" ? "hq" : "app"}
      />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<Layout />}>
          <Route path="hq" element={<HQ />} />
          <Route path="curriculum" element={<Curriculum />} />
          <Route path="lessons/:id" element={<Lesson />} />
          <Route path="simulator" element={<Simulator />} />
          <Route path="labs/:id" element={<Labs />} />
          <Route path="roleplay/:id" element={<Arena />} />
          <Route path="missions" element={<Missions />} />
          <Route path="missions/:id" element={<Mission />} />
          <Route path="passport" element={<Passport />} />
          <Route path="cohort" element={<Cohort />} />
          <Route path="demo-day" element={<DemoDay />} />
          <Route path="glossary" element={<Glossary />} />
          <Route path="*" element={<Missing />} />
        </Route>
      </Routes>
    </>
  );
}
function Landing() {
  const { state } = useStore();
  return (
    <main className="landing" tabIndex={-1}>
      <header className="landing-nav">
        <Brand landing />
        <Link className="landing-wordbook" to="/glossary">
          📖 Word Book
        </Link>
      </header>
      <div className="landing-observatory">
        <span>
          <Compass size={15} /> The Venture Observatory
        </span>
        <span>9 modules · learn at your own pace</span>
      </div>
      <section className="landing-content">
        <div className="landing-copy">
          <p className="eyebrow landing-kicker">
            <i /> Learn startups the simple way
          </p>
          <h1>
            <span>Nova’s</span>
            <strong>Venture</strong>
            <em>Craft.</em>
          </h1>
          <p className="landing-description">
            Run a pretend company. Make choices. See what happens.
            <br />
            <span>
              Learn how real startups work — one simple step at a time.
            </span>
          </p>
          <div className="actions">
            <Link
              to={state.profile.onboarded ? "/hq" : "/onboarding"}
              className="button primary"
            >
              {state.profile.onboarded
                ? "Continue your journey"
                : "Start learning — free"}{" "}
              <ArrowUpRight size={22} />
            </Link>
            <Link className="button ghost" to="/curriculum">
              See all lessons →
            </Link>
          </div>
          <div className="landing-benefits">
            <span>✓ No login</span>
            <span>✓ 10-minute lessons</span>
            <span>✓ Simple words</span>
          </div>
        </div>
        <div className="observatory">
          <div className="nova-figure">
            <GuideCharacter variant="hero" />
          </div>
          <div className="nova-quote">
            <div>
              <span className="eyebrow">NOVA · YOUR GUIDE</span>
              <p>
                “Every great company starts with someone who notices a problem.”
              </p>
            </div>
          </div>
        </div>
      </section>
      <nav className="landing-journey" aria-label="Your learning journey">
        {[
          ["Notice", "Find a real problem"],
          ["Test", "Check people want it"],
          ["Build", "Make a simple version"],
          ["Pitch", "Explain your idea"],
        ].map(([title, description], i) => (
          <div key={title}>
            <span>0{i + 1}</span>
            <div>
              <strong>{title}</strong>
              <small>{description}</small>
            </div>
          </div>
        ))}
      </nav>
    </main>
  );
}
function Layout() {
  const { state, dispatch, notify } = useStore();
  const { pathname } = useLocation();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const [modal, setModal] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");
  const upload = useRef();
  const menuRef = useRef();
  const stats = company(state);
  const active = nav.find(
    ([p]) =>
      pathname === p ||
      (p === "/curriculum" && pathname.startsWith("/lessons/")) ||
      pathname.startsWith(p.split("/").slice(0, 2).join("/") + "/"),
  ) || ["", "Learn step by step", null, "LESSON"];
  useEffect(() => {
    setMobile(false);
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    const listener = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenu(false);
      if (e.key === "Escape") {
        setMenu(false);
        setMobile(false);
      }
    };
    document.addEventListener("pointerdown", listener);
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("pointerdown", listener);
      document.removeEventListener("keydown", listener);
    };
  }, []);
  async function importFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 8000000)
        throw Error("Choose a progress file smaller than 8 MB.");
      const value = validateImport(JSON.parse(await file.text()));
      setPending(value);
      setModal("import");
      setError("");
    } catch (err) {
      setError(err.message);
      setModal("error");
    }
  }
  return (
    <div className={`app-shell page-${pathname.split("/")[1] || "hq"}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {mobile && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <Brand />
        <nav aria-label="Main">
          {nav.map(([path, label, DefaultIcon], i) => {
            const Icon = DefaultIcon;
            return (
              <NavLink
                key={path}
                to={path}
                className={() =>
                  `nav-item ${active[1] === label ? "active" : ""}`
                }
              >
                <span className={`nav-icon color-${i}`}>
                  <Icon size={18} />
                </span>
                {label}
              </NavLink>
            );
          })}
        </nav>
        <blockquote className="sidebar-quote" aria-label="A little motivation">
          <span className="eyebrow">✦ KEEP BUILDING</span>
          <p>“Small steps today. Stronger ideas tomorrow.”</p>
        </blockquote>
      </aside>
      <div className="app-body">
        <header className="app-header">
          <Link
            className="icon-button mobile-menu"
            aria-label="VentureCraft home"
            to="/"
          >
            <Rocket size={18} />
          </Link>
          <div className="header-title">
            <span className="eyebrow">{active[3]}</span>
            <h1>{active[1]}</h1>
          </div>
          <div className="header-stats">
            <span>
              💵 <Term>Cash</Term> <b>{lakh(stats.cash)}</b>
            </span>
            <span className="divider">|</span>
            <span>
              🛫 <Term>Runway</Term>{" "}
              <b>
                {Number.isFinite(stats.runway)
                  ? `${stats.runway.toFixed(1)} months`
                  : "Self-sustaining"}
              </b>
            </span>
          </div>
          <div className="profile-container" ref={menuRef}>
            <button
              className="profile"
              onClick={() => setMenu(!menu)}
              aria-label="Founder menu"
              aria-expanded={menu}
            >
              <span>{(state.profile.name || "Founder")[0].toUpperCase()}</span>
              <b>{state.profile.name || "Founder"}</b>
              <ChevronDown size={15} />
            </button>
            {menu && (
              <div className="profile-menu">
                <small>Saved on this device</small>
                <button
                  onClick={() => {
                    setName(state.profile.name);
                    setModal("name");
                    setMenu(false);
                  }}
                >
                  <UserRound size={16} /> Change my name
                </button>
                <button
                  onClick={() => {
                    download(
                      "venturecraft-progress.json",
                      JSON.stringify(state, null, 2),
                      "application/json",
                    );
                    setMenu(false);
                  }}
                >
                  <Download size={16} /> Download my progress
                </button>
                <button
                  onClick={() => {
                    upload.current.click();
                    setMenu(false);
                  }}
                >
                  <Upload size={16} /> Load my progress
                </button>
                <button
                  className="danger-text"
                  onClick={() => {
                    setModal("reset");
                    setMenu(false);
                  }}
                >
                  <RotateCcw size={16} /> Start over
                </button>
              </div>
            )}
          </div>
          <input
            ref={upload}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Import progress file"
            onChange={importFile}
          />
        </header>
        <main className="page" id="main" tabIndex={-1}>
          {pathname !== "/hq" && <VentureContext />}
          <Outlet />
          <PageExamples path={pathname} />
        </main>
      </div>
      <nav className="mobile-quick-nav" aria-label="Quick">
        <div>
          {nav.slice(0, 4).map(([path, label, Icon], i) => (
            <NavLink
              key={path}
              to={path}
              className={active[1] === label ? "active" : ""}
            >
              <span className={`nav-icon color-${i}`}>
                <Icon size={14} />
              </span>
              {label}
            </NavLink>
          ))}
          <button
            aria-label="More pages"
            aria-expanded={mobile}
            onClick={() => setMobile(!mobile)}
          >
            <span className="nav-icon">
              <Ellipsis size={14} />
            </span>
            More
          </button>
        </div>
      </nav>
      {modal === "name" && (
        <Modal title="What should Nova call you?" onClose={() => setModal("")}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "PROFILE", value: { name: name.trim() } });
              setModal("");
              notify("Name updated");
            }}
          >
            <Field
              label="First name"
              value={name}
              onChange={setName}
              maxLength={80}
              autoFocus
            />
            <button type="submit" className="button primary">
              Save name
            </button>
          </form>
        </Modal>
      )}
      {modal === "import" && (
        <Modal title="Load saved progress?" onClose={() => setModal("")}>
          <p>
            This replaces the journey saved on this device. Download your
            current progress first if you want to keep both.
          </p>
          <div className="actions">
            <DownloadButton name="venturecraft-backup.json" data={state}>
              Download current progress
            </DownloadButton>
            <button
              className="button primary"
              onClick={() => {
                dispatch({ type: "IMPORT", value: pending });
                setModal("");
                notify("Progress loaded");
              }}
            >
              Load progress
            </button>
          </div>
        </Modal>
      )}
      {modal === "reset" && (
        <Modal title="Start a new journey?" onClose={() => setModal("")}>
          <p>
            This clears your company, lessons, evidence, and cohort records on
            this device. You can download a backup first.
          </p>
          <div className="actions">
            <DownloadButton name="venturecraft-backup.json" data={state}>
              Download backup
            </DownloadButton>
            <button
              className="button danger"
              onClick={() => {
                dispatch({ type: "RESET" });
                setModal("");
                notify("A fresh journey is ready");
              }}
            >
              Start over
            </button>
          </div>
        </Modal>
      )}
      {modal === "error" && (
        <Modal title="Could not load progress" onClose={() => setModal("")}>
          <p role="alert">{error}</p>
        </Modal>
      )}
    </div>
  );
}
function Onboarding() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name);
  const [idea, setIdea] = useState(state.profile.idea);
  const [answers, setAnswers] = useState({});
  const examples = [
    "🧺 On-time laundry pickup for hostel students",
    "🍱 Home-cooked tiffin for working people",
    "📚 Weekend tuition for Class 10 maths",
    "☕ A chai stall near my college",
  ];
  const questions = [
    [
      "Before building something, what should you do first?",
      [
        "Make a logo",
        "Talk to people who have the problem",
        "Spend money on ads",
      ],
      1,
    ],
    [
      "Which answer shows people really want something?",
      ["Nice idea!", "I will think about it", "Here is my money"],
      2,
    ],
    [
      "What is revenue?",
      [
        "All money coming in from customers",
        "Money left after costs",
        "Borrowed money",
      ],
      0,
    ],
  ];
  function finish() {
    dispatch({
      type: "PROFILE",
      value: {
        name: name.trim(),
        idea:
          idea.trim() ||
          "A faster way for students to find affordable local services.",
        onboarded: true,
      },
    });
    navigate("/hq");
  }
  return (
    <main className="onboarding" tabIndex={-1}>
      <Brand />
      <Nova>
        {
          [
            "Welcome! I’m Nova, your guide. No account needed. Your progress saves on this device.",
            "Got an idea? Great! No idea yet? Pick one of mine to practise with.",
            "These questions help you see where you are. Wrong answers are fine!",
          ][step]
        }
      </Nova>
      <Card>
        <div className="split">
          <span>Step {step + 1} of 3</span>
          <span>{Math.round(((step + 1) / 3) * 100)}%</span>
        </div>
        <Progress value={((step + 1) / 3) * 100} label="Setup progress" />
        <h1>
          {
            [
              "Hi! What should we call you?",
              "What idea would you like to explore?",
              "Quick warm-up — no pressure!",
            ][step]
          }
        </h1>
        {step === 0 && (
          <Field
            label="Your first name (optional)"
            value={name}
            onChange={setName}
            maxLength={80}
            autoFocus
          />
        )}
        {step === 1 && (
          <>
            <Field
              label="Your idea in a few words (optional)"
              value={idea}
              onChange={setIdea}
              maxLength={500}
            />
            <p className="muted">Or pick one to practise with:</p>
            <div className="choice-list">
              {examples.map((x) => (
                <button
                  key={x}
                  className={`choice ${idea === x.slice(3) ? "selected" : ""}`}
                  onClick={() => setIdea(x.slice(3))}
                >
                  {x}
                </button>
              ))}
            </div>
          </>
        )}
        {step === 2 &&
          questions.map(([q, opts, correct], i) => (
            <fieldset className="warmup" key={q}>
              <legend>
                {i + 1}. {q}
              </legend>
              {opts.map((o, j) => (
                <label className="radio-label" key={o}>
                  <input
                    type="radio"
                    name={`warmup-${i}`}
                    checked={answers[i] === j}
                    onChange={() => setAnswers({ ...answers, [i]: j })}
                  />
                  {o}
                </label>
              ))}
              {answers[i] != null && (
                <small
                  className={answers[i] === correct ? "success-text" : "muted"}
                >
                  {answers[i] === correct
                    ? "Exactly!"
                    : `A useful answer: ${opts[correct]}.`}
                </small>
              )}
            </fieldset>
          ))}
        <div className="split onboarding-actions">
          <button
            className="button ghost"
            disabled={step === 0}
            onClick={() => setStep(step - 1)}
          >
            ← Back
          </button>
          <button
            className="button primary"
            disabled={step === 2 && Object.keys(answers).length !== 3}
            onClick={() => (step === 2 ? finish() : setStep(step + 1))}
          >
            {step === 2 ? "Let’s start! 🚀" : "Next →"}
          </button>
        </div>
      </Card>
      <Link className="muted" to="/">
        Back to home
      </Link>
    </main>
  );
}
export function StatCards({ compact = false }) {
  const { state } = useStore();
  const s = company(state);
  const stats = [
    [
      "Cash",
      `₹${(s.cash / 100000).toFixed(2)} lakh`,
      "Money in the bank",
      PiggyBank,
    ],
    [
      "Runway",
      Number.isFinite(s.runway)
        ? `${s.runway.toFixed(1)} months`
        : "Self-sustaining",
      "How long your money lasts",
      PlaneTakeoff,
    ],
    ["Customer", s.customers, "People who paid you", Users],
    ["Team morale", `${s.morale} / 100`, "How happy your team is", Smile],
    [
      "Valuation",
      `₹${(s.valuation / 100000).toFixed(1)} lakh`,
      "Grows as you prove your idea",
      Trophy,
    ],
    [
      "Lessons done",
      `${finishedLessons(state).length}/${lessons.length}`,
      "Keep your streak going!",
      Flame,
    ],
  ];
  const visibleStats = compact ? [stats[5], stats[0], stats[2]] : stats;
  return (
    <div className={`stats-grid ${compact ? "hq-compact-stats" : ""}`}>
      {visibleStats.map(([label, value, help, Icon], i) => (
        <Card className={`stat stat-${compact ? [5, 0, 2][i] : i}`} key={label}>
          <div className="split">
            {compact ? (
              <span>{label === "Customer" ? "Paying customers" : label}</span>
            ) : (
              <Term term={label}>
                {label === "Customer"
                  ? "Customers"
                  : label === "Team morale"
                    ? "Team mood"
                    : label === "Valuation"
                      ? "Company value"
                      : label}
              </Term>
            )}
            <span className="stat-icon">
              <Icon size={16} />
            </span>
          </div>
          <strong
            title={compact && label === "Cash" ? money(s.cash) : undefined}
          >
            {compact && label === "Cash" ? lakh(s.cash) : value}
          </strong>
          {!compact && <small>{help}</small>}
        </Card>
      ))}
    </div>
  );
}
function HQ() {
  const { state } = useStore();
  const next = lessons.find((l) => !state.lessons[l.id]?.complete);
  const currentModule =
    modules.find((m) => m.id === next?.moduleId) || modules[modules.length - 1];
  const moduleLessons = lessons.filter((l) => l.moduleId === currentModule.id);
  const moduleDone = moduleLessons.filter(
    (l) => state.lessons[l.id]?.complete,
  ).length;
  const idea =
    state.profile.idea ||
    "A faster way for students to find affordable local services.";
  const stats = company(state);
  const completed = finishedLessons(state).length;
  const nextTitle = next?.title || "Try a real mission";
  const cards = [
    {
      label: "Lessons done",
      value: `${completed} / ${lessons.length}`,
      icon: BookOpen,
      theme: "amber",
      path: "/curriculum",
    },
    {
      label: "Cash available",
      value: lakh(stats.cash),
      icon: Coins,
      theme: "mint",
      path: "/simulator",
      detail: money(stats.cash),
    },
    {
      label: "Paying customers",
      value: String(stats.customers),
      icon: Users,
      theme: "coral",
      path: "/simulator",
    },
  ];
  return (
    <section className="hq-dashboard" aria-labelledby="hq-title">
      <header className="hq-welcome-row">
        <div>
          <h2
            id="hq-title"
            title={`Welcome back, ${state.profile.name || "Founder"}`}
          >
            <span className="hq-wave" aria-hidden="true">
              👋
            </span>
            <span>Welcome back, {state.profile.name || "Founder"}</span>
          </h2>
          <p title={idea}>
            Your idea: <span>{idea}</span>
          </p>
        </div>
        <Link
          className="hq-nova-art"
          to="/roleplay/mentor"
          aria-label="Ask Nova, your thinking coach"
          title="Ask Nova"
        >
          <GuideCharacter variant="portrait" />
        </Link>
      </header>
      <section
        className="hq-progress-strip"
        aria-label="Current module progress"
      >
        <p className="hq-module-label" title={currentModule.title}>
          <strong>
            Module {currentModule.id} of {modules.length}
          </strong>
          <span className="hq-label-dot">·</span>
          <span>{currentModule.title}</span>
        </p>
        <nav
          className="hq-checkpoints"
          aria-label={`${currentModule.title} lessons`}
        >
          {moduleLessons.map((lesson, i) => {
            const complete = !!state.lessons[lesson.id]?.complete;
            const current = lesson.id === next?.id;
            return (
              <React.Fragment key={lesson.id}>
                <Link
                  className={`hq-checkpoint${complete ? " is-complete" : ""}${current ? " is-current" : ""}`}
                  to={`/lessons/${lesson.id}`}
                  aria-current={current ? "step" : undefined}
                  aria-label={`Lesson ${i + 1}: ${lesson.title}${complete ? ", completed" : current ? ", up next" : ""}`}
                  title={lesson.title}
                >
                  {complete ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <span aria-hidden="true" />
                  )}
                </Link>
                {i < moduleLessons.length - 1 && (
                  <span
                    className={`hq-step-line${complete ? " is-filled" : ""}`}
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            );
          })}
        </nav>
        <span className="hq-module-count">
          {moduleDone}/{moduleLessons.length} done
        </span>
        <Link className="hq-all-lessons" to="/curriculum">
          All lessons <ArrowRight aria-hidden="true" />
        </Link>
      </section>
      <article className="hq-next-card" aria-labelledby="hq-next-title">
        <div className="hq-target-wrap" aria-hidden="true">
          <span className="hq-target-art" />
        </div>
        <div
          className={`hq-next-copy${nextTitle.length > 29 ? " is-long-title" : ""}`}
        >
          <div className="hq-next-meta">
            <span>{next ? "YOUR NEXT STEP" : "COURSE COMPLETE"}</span>
            {next && (
              <span className="hq-lesson-time">
                <Clock3 aria-hidden="true" /> 8 min
              </span>
            )}
          </div>
          <h3 id="hq-next-title" title={nextTitle}>
            {nextTitle}
          </h3>
          <p title={next?.description}>
            {next ? next.description : "Put what you learned into practice."}
          </p>
        </div>
        <Link
          className="hq-continue-button"
          to={next ? `/lessons/${next.id}` : "/missions"}
        >
          {next ? "Continue learning" : "Open missions"}
          <ArrowRight aria-hidden="true" />
        </Link>
      </article>
      <div className="hq-stat-row" aria-label="Your venture at a glance">
        {cards.map(({ label, value, icon: Icon, theme, path, detail }) => (
          <Link
            key={label}
            to={path}
            className={`hq-stat-card hq-stat-card--${theme}`}
            title={
              detail ||
              `Open ${path === "/curriculum" ? "curriculum" : "simulator"}`
            }
          >
            <span className="hq-stat-symbol" aria-hidden="true">
              <Icon />
            </span>
            <div>
              <span className="hq-stat-label">{label}</span>
              <strong className="hq-stat-value">{value}</strong>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
