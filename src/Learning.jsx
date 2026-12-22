import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Star,
  Upload,
  Trash2,
  Printer,
  Clock3,
} from "lucide-react";
import { useStore } from "./store.jsx";
import {
  company,
  earnedBadges,
  finishedLessons,
  money,
  passportSections,
} from "./engine.js";
import { lessons, missions, modules } from "./data.js";
import { EmbeddedLab } from "./Labs.jsx";
import { WorkedExamples, UnitPractice } from "./LearningSupport.jsx";
import { unitGuides, ventureIdea, labSummaries } from "./venture.js";
import {
  Card,
  DownloadButton,
  Empty,
  Field,
  Missing,
  Modal,
  Nova,
  PageTitle,
  Progress,
  Term,
  SimpleText,
  download,
} from "./ui.jsx";
export function Curriculum() {
  const { state } = useStore();
  return (
    <>
      <PageTitle eyebrow="YOUR LEARNING PATH" title="All lessons">
        Each lesson takes about 8 minutes. Go in order — every lesson builds on
        the one before.
      </PageTitle>
      <Nova>Start with Lesson 1. It's short, I promise! ☕</Nova>
      <div className="curriculum-modules">
        {modules.map((m) => {
          const group = lessons.filter((l) => l.moduleId === m.id);
          const done = group.filter(
            (l) => state.lessons[l.id]?.complete,
          ).length;
          return (
            <Card key={m.id} className="curriculum-module">
              <div className="curriculum-module-header">
                <div className="curriculum-module-title">
                  <span className="module-emoji">{m.icon}</span>
                  <div>
                    <span className="eyebrow">Unit {m.id} · 3 lessons</span>
                    <h3>{m.title}</h3>
                    <p className="muted">{m.description}</p>
                  </div>
                </div>
                <span className="badge">{done} / 3 done</span>
              </div>
              <Progress
                value={(done / 3) * 100}
                label={`${m.title} progress`}
              />
              <div className="lesson-tiles">
                {group.map((l) => (
                  <Link
                    key={l.id}
                    to={`/lessons/${l.id}`}
                    className="lesson-tile"
                  >
                    <div className="split">
                      <span aria-hidden="true">
                        {["🧺", "🎯", "📏", "🧑‍🎓", "⏰", "🎤", "🎲", "🧪", "📊"][
                          lessons.indexOf(l)
                        ] || m.icon}
                      </span>
                      {state.lessons[l.id]?.complete ? (
                        <CheckCircle2 size={18} className="success-text" />
                      ) : (
                        <ArrowRight size={18} />
                      )}
                    </div>
                    <strong>
                      Lesson {l.number}: {l.title}
                    </strong>
                    <p>{l.description}</p>
                    <small>
                      <Clock3 size={12} /> 8 min
                    </small>
                  </Link>
                ))}
              </div>
              <UnitPractice unit={m.id} compact />
            </Card>
          );
        })}
      </div>
    </>
  );
}
const screenNames = [
  "📖 The story",
  "🤔 Your choice",
  "⚡ What happened",
  "💡 The big idea",
  "✏️ Quick check",
  "🚀 Try it in real life",
  "🏆 Remember this",
];
export function Lesson() {
  const { id } = useParams();
  const l = lessons.find((x) => x.id === id);
  const { state, dispatch, notify } = useStore();
  const contentRef = useRef();
  const saved = state.lessons[id] || {};
  const step = saved.step || 0;
  const selected = saved.choice;
  const quiz = saved.quiz;
  const stats = company(state);
  const m = modules.find((x) => x.id === l?.moduleId);
  const mission = missions.find((x) => x.moduleId === l?.moduleId);
  const next = lessons[lessons.findIndex((x) => x.id === id) + 1];
  useEffect(() => {
    contentRef.current?.focus({ preventScroll: true });
  }, [id, step]);
  if (!l) return <Missing />;
  const put = (value) => dispatch({ type: "LESSON", id, value });
  const advance = () => {
    if (step === 5) {
      put({ step: 6, complete: true });
      notify("Lesson complete — your progress is saved");
    } else put({ step: Math.min(6, step + 1) });
  };
  const canNext =
    step === 1 ? selected != null : step === 4 ? quiz === l.quizCorrect : true;
  const stars =
    (selected === l.correct ? 1 : 0) + (quiz === l.quizCorrect ? 1 : 0);
  return (
    <div className="lesson-page">
      <Link className="back-link" to="/curriculum">
        <ArrowLeft size={15} /> All lessons
      </Link>
      <div className="split">
        <span className="muted">
          Module {m.id} · {m.title}
        </span>
        <span className="stars" aria-label={`${stars} stars earned`}>
          {[0, 1].map((i) => (
            <Star
              key={i}
              size={21}
              fill={stars > i ? "currentColor" : "none"}
            />
          ))}
        </span>
      </div>
      <h2>
        {l.emoji || m.icon} {l.title}
      </h2>
      <p className="muted">{l.description}</p>
      <div className="split lesson-progress">
        <strong>{step === 1 ? `🤔 ${l.question}` : screenNames[step]}</strong>
        <small>Screen {step + 1} of 7</small>
      </div>
      <Progress value={((step + 1) / 7) * 100} label="Lesson progress" />
      <div className="lesson-content" tabIndex={-1} ref={contentRef}>
        {step === 0 && (
          <>
            <Nova>
              {l.storyNova ||
                "Let’s see what a thoughtful founder would do. There’s no penalty for learning along the way."}
            </Nova>
            <Card>
              <span className="eyebrow">📖 THE STORY</span>
              <p className="story-text">{l.story}</p>
            </Card>
          </>
        )}
        {step === 1 && (
          <Card>
            <span className="eyebrow">🤔 YOUR CHOICE</span>
            <h3>{l.question}</h3>
            <p className="muted">
              {l.decisionPrompt ||
                "Pick one. There is no penalty — you learn either way."}
            </p>
            <div className="choice-list">
              {l.choices.map((choice, i) => (
                <button
                  key={choice}
                  aria-pressed={selected === i}
                  className={`choice ${selected === i ? "selected" : ""}`}
                  onClick={() => put({ choice: i })}
                >
                  <span className="choice-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {choice}
                </button>
              ))}
            </div>
            {selected != null && (
              <div
                className={`feedback ${selected === l.correct ? "good" : "learn"}`}
                role="status"
              >
                {l.choiceFeedback?.[selected] || l.feedback}
              </div>
            )}
          </Card>
        )}
        {step === 2 && (
          <Card>
            <span className="eyebrow">⚡ WHAT HAPPENED</span>
            <p className="story-text">{l.consequenceText || l.feedback}</p>
            {selected === l.correct && l.consequence && <p>{l.consequence}</p>}
            <div className="metric-row">
              <div>
                <small>Cash</small>
                <strong>{money(stats.cash)}</strong>
              </div>
              <div>
                <small>Runway</small>
                <strong>
                  {Number.isFinite(stats.runway)
                    ? `${stats.runway.toFixed(1)} months`
                    : "Self-sustaining"}
                </strong>
              </div>
              <div>
                <small>Proof</small>
                <strong>{stats.proof}</strong>
              </div>
              <div>
                <small>Team mood</small>
                <strong>{stats.morale}/100</strong>
              </div>
            </div>
            <p className="muted">
              This is your pretend company. Click or tap the underlined words to
              see what they mean.
            </p>
          </Card>
        )}
        {step === 3 && (
          <>
            <Nova>{l.insightNova || l.idea}</Nova>
            <Card>
              <span className="eyebrow">💡 THE BIG IDEA</span>
              <p className="story-text">
                <SimpleText text={l.insight || l.idea} />
              </p>
              {l.insight && (
                <div className="example">
                  <strong>In simple words</strong>
                  <p>{l.idea}</p>
                </div>
              )}
              <div className="example">
                <strong>Real-life example</strong>
                <p>{l.example}</p>
              </div>
              <WorkedExamples
                title="More ways to apply this unit"
                examples={unitGuides.find((g) => g.id === l.moduleId).examples}
              />
              {l.lab && (
                <div className="lesson-activity">
                  <h4>🧪 Try it yourself</h4>
                  <p className="muted">
                    {l.insightActivity ||
                      "Change the choices below and see what happens."}
                  </p>
                  <EmbeddedLab id={l.lab} />
                </div>
              )}
            </Card>
          </>
        )}
        {step === 4 && (
          <Card>
            <span className="eyebrow">✏️ QUICK CHECK</span>
            <h3>{l.quiz}</h3>
            <div className="choice-list">
              {l.answers.map((answer, i) => (
                <button
                  key={answer}
                  aria-pressed={quiz === i}
                  className={`choice ${quiz === i ? "selected" : ""} ${quiz != null && i === l.quizCorrect ? "answer-correct" : quiz === i ? "answer-incorrect" : ""}`}
                  onClick={() => put({ quiz: i })}
                >
                  <span className="choice-letter">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {answer}
                  {quiz != null && i === l.quizCorrect && (
                    <strong className="answer-label">✓ Correct answer</strong>
                  )}
                  {quiz === i && i !== l.quizCorrect && (
                    <strong className="answer-label">Try again</strong>
                  )}
                </button>
              ))}
            </div>
            {quiz != null && (
              <p
                className={`feedback ${quiz === l.quizCorrect ? "good" : "learn"}`}
                role="status"
              >
                {l.quizFeedback?.[quiz] ||
                  (quiz === l.quizCorrect
                    ? "✓ Exactly! " + l.feedback
                    : "Give it another try. " + l.idea)}
              </p>
            )}
          </Card>
        )}
        {step === 5 && (
          <Card>
            <span className="eyebrow">🚀 TRY IT IN REAL LIFE</span>
            <p className="story-text">{l.task}</p>
            <UnitPractice unit={l.moduleId} />
            <h4>What to bring back</h4>
            <ul className="checklist">
              {l.proof.map((p) => (
                <li key={p}>
                  <CheckCircle2 size={17} />
                  {p}
                </li>
              ))}
            </ul>
            <button
              className="button secondary"
              onClick={() => {
                dispatch({
                  type: "MISSION",
                  id: mission.id,
                  value: { saved: true },
                });
                notify("Mission saved in your mission list");
              }}
            >
              {state.missions[mission.id]?.saved
                ? "✓ Saved to your Missions"
                : "Save this mission for later"}
            </button>
            <p className="muted">
              You can do it this week. Then keep learning!
            </p>
          </Card>
        )}
        {step === 6 && (
          <Card className="completion">
            <span className="completion-icon">🏆</span>
            <h3>Lesson complete!</h3>
            <span className="eyebrow">REMEMBER THIS</span>
            <p className="story-text">{l.remember || l.idea}</p>
            {l.learned && (
              <>
                <p>You learned:</p>
                <ul className="checklist summary-learned">
                  {l.learned.map((item) => (
                    <li key={item}>
                      <CheckCircle2 size={17} />
                      {item}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="actions">
              {next ? (
                <Link className="button primary" to={`/lessons/${next.id}`}>
                  Next lesson: {next.title} <ArrowRight size={16} />
                </Link>
              ) : (
                <Link className="button primary" to="/passport">
                  See your Venture Passport
                </Link>
              )}
              <Link className="button secondary" to={`/missions/${mission.id}`}>
                Open real mission
              </Link>
            </div>
            <Link className="back-link" to="/curriculum">
              Back to all lessons
            </Link>
          </Card>
        )}
      </div>
      {step < 6 && (
        <div className="lesson-footer">
          <button
            className="button ghost"
            disabled={step === 0}
            onClick={() => put({ step: step - 1 })}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <small className="muted">
            {canNext
              ? "Ready when you are"
              : step === 4
                ? "Find the right answer to continue"
                : "Pick an answer to continue"}
          </small>
          <button
            className="button primary"
            disabled={!canNext}
            onClick={advance}
          >
            {step === 1 ? "See what happens" : "Next"} <ArrowRight size={16} />
          </button>
        </div>
      )}
      {step === 6 && (
        <button className="button ghost" onClick={() => put({ step: 0 })}>
          Review this lesson
        </button>
      )}
    </div>
  );
}
export function Missions() {
  const { state } = useStore();
  const [filter, setFilter] = useState("all");
  const shown = missions.filter(
    (m) =>
      filter === "all" ||
      (filter === "submitted" && state.missions[m.id]?.submitted) ||
      (filter === "saved" && state.missions[m.id]?.saved),
  );
  return (
    <>
      <PageTitle eyebrow="REAL-LIFE TASKS" title="Missions 🚀">
        Small tasks in the real world. This is where learning becomes real
        skill.
      </PageTitle>
      <div className="filter-row" aria-label="Mission filters">
        {[
          ["all", "All missions"],
          ["saved", "Saved"],
          ["submitted", "Completed"],
        ].map(([key, label]) => (
          <button
            key={key}
            className={`button ${filter === key ? "secondary" : "ghost"}`}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="curriculum-grid">
        {shown.map((m) => {
          const progress = state.missions[m.id];
          return (
            <Card key={m.id}>
              <div className="split">
                <span className="eyebrow">MODULE {m.moduleId}</span>
                <span className={`badge ${progress?.submitted ? "green" : ""}`}>
                  {progress?.submitted
                    ? "✓ Completed"
                    : progress?.saved
                      ? "Saved"
                      : m.difficulty}
                </span>
              </div>
              <h3>{m.title}</h3>
              <p className="muted">{m.description}</p>
              <p className="mission-meta">
                💵 {m.budget ? `About ${money(m.budget)}` : "Free"}{" "}
                <span>⏱ {m.time / 60} hours</span>
              </p>
              <Link className="button secondary" to={`/missions/${m.id}`}>
                {progress?.submitted ? "View evidence" : "Open mission"}{" "}
                <ArrowRight size={15} />
              </Link>
            </Card>
          );
        })}
      </div>
      {!shown.length && (
        <Empty icon="🚀" title="No missions here yet">
          Save a task from a lesson or open any mission to begin.
        </Empty>
      )}
    </>
  );
}
export function Mission() {
  const { id } = useParams();
  const m = missions.find((x) => x.id === id);
  const { state, dispatch, notify } = useStore();
  const [error, setError] = useState("");
  const [edit, setEdit] = useState(false);
  if (!m) return <Missing />;
  const entry = state.missions[id] || {};
  const evidence = entry.evidence || ["", "", ""];
  const attachments = entry.attachments || [];
  const submitted = entry.submitted;
  const put = (value) => dispatch({ type: "MISSION", id, value });
  const valid =
    m.proof.every((_, i) => (evidence[i] || "").trim().length >= 10) &&
    (entry.reflection || "").trim().length >= 20 &&
    entry.honest;
  async function attach(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    try {
      let bytes = attachments.reduce((sum, x) => sum + x.size, 0);
      const additions = [];
      for (const file of files) {
        if (
          ![
            "image/png",
            "image/jpeg",
            "image/webp",
            "application/pdf",
          ].includes(file.type)
        )
          throw Error("Use PNG, JPEG, WebP, or PDF files.");
        if (file.size > 400000)
          throw Error(
            "Each attachment must be under 400 KB. Compress larger evidence first.",
          );
        bytes += file.size;
        if (bytes > 1200000 || attachments.length + additions.length >= 5)
          throw Error("Keep this mission under 1.2 MB and five attachments.");
        const data = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.onerror = () => reject(Error("Could not read the file."));
          r.readAsDataURL(file);
        });
        additions.push({
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type,
          size: file.size,
          data,
        });
      }
      put({ attachments: [...attachments, ...additions] });
      setError("");
      notify("Evidence attached");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <>
      <Link className="back-link" to="/missions">
        <ArrowLeft size={15} /> Back to missions
      </Link>
      <PageTitle
        eyebrow={`REAL-LIFE TASK · MODULE ${m.moduleId}`}
        title={m.title}
        action={
          <span className={`badge ${submitted ? "green" : ""}`}>
            {submitted ? "✓ Completed" : "In progress"}
          </span>
        }
      >
        {m.description}
      </PageTitle>
      <div className="mission-layout">
        <div>
          <Card>
            <h3>How to complete it</h3>
            <ol className="numbered-list">
              {m.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <div className="example">
              <strong>Why it matters</strong>
              <p>
                Real customer behaviour replaces guesses. Keep your evidence
                specific, record what surprised you, and use it to choose your
                next step.
              </p>
            </div>
          </Card>
          <Card>
            <h3>Your evidence</h3>
            <p className="muted">
              Use anonymous notes. Don’t include private customer details. Your
              evidence stays on this device and in backups you download.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!valid) {
                  setError(
                    "Complete every evidence field (10+ characters), a reflection (20+ characters), and the confirmation.",
                  );
                  return;
                }
                put({
                  submitted: true,
                  submittedAt: new Date().toISOString(),
                  saved: true,
                });
                notify("Mission completed — passport and badge updated");
              }}
            >
              {m.proof.map((label, i) => (
                <Field
                  key={label}
                  area
                  required
                  minLength={10}
                  maxLength={10000}
                  disabled={submitted}
                  label={`${i + 1}. ${label}`}
                  value={evidence[i] || ""}
                  onChange={(value) => {
                    const updated = [...evidence];
                    updated[i] = value;
                    put({ evidence: updated });
                  }}
                  placeholder="Describe what you actually did and what happened…"
                />
              ))}
              <Field
                area
                required
                minLength={20}
                maxLength={10000}
                disabled={submitted}
                label="Reflection: what did you learn and what will you do next?"
                value={entry.reflection || ""}
                onChange={(reflection) => put({ reflection })}
              />
              <label className="radio-label">
                <input
                  type="checkbox"
                  disabled={submitted}
                  checked={!!entry.honest}
                  onChange={(e) => put({ honest: e.target.checked })}
                />
                This describes work I actually did. I removed identifying
                customer details.
              </label>
              {error && (
                <p className="error-text" role="alert">
                  {error}
                </p>
              )}
              {!submitted && (
                <button className="button primary" type="submit">
                  Complete mission <CheckCircle2 size={17} />
                </button>
              )}
            </form>
            {submitted && (
              <div className="feedback good">
                ✓ Evidence recorded. This is a self-reported completion, not a
                mentor verification.{" "}
                <button className="text-link" onClick={() => setEdit(true)}>
                  Edit submission
                </button>
              </div>
            )}
          </Card>
          <Card>
            <h3>
              Supporting files <small className="muted">Optional</small>
            </h3>
            <p className="muted">
              PNG, JPEG, WebP, PDF · 400 KB per file · five files maximum
            </p>
            {!submitted && (
              <label className="button secondary upload-label">
                <Upload size={16} /> Attach evidence
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={attach}
                />
              </label>
            )}
            {attachments.map((file) => (
              <div className="attachment" key={file.id}>
                <span>📎 {file.name}</span>
                <button
                  className="button ghost"
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = file.data;
                    a.download = file.name;
                    a.click();
                  }}
                >
                  Download
                </button>
                {!submitted && (
                  <button
                    className="icon-button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      put({
                        attachments: attachments.filter(
                          (x) => x.id !== file.id,
                        ),
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </Card>
        </div>
        <aside>
          <Card>
            <span className="eyebrow">MISSION SNAPSHOT</span>
            <dl className="snapshot">
              <dt>Difficulty</dt>
              <dd>{m.difficulty}</dd>
              <dt>Time</dt>
              <dd>{m.time} minutes</dd>
              <dt>Budget</dt>
              <dd>{m.budget ? money(m.budget) : "Free"}</dd>
              <dt>Badge</dt>
              <dd>🏅 {m.badge}</dd>
            </dl>
            <button
              className="button secondary full"
              onClick={() => {
                put({ saved: !entry.saved });
                notify(
                  entry.saved
                    ? "Mission removed from saved list"
                    : "Mission saved",
                );
              }}
            >
              {entry.saved ? "✓ Saved" : "Save for later"}
            </button>
          </Card>
          <Nova>
            Specific numbers and exact quotes teach you more than a
            perfect-looking report.
          </Nova>
        </aside>
      </div>
      {edit && (
        <Modal title="Edit your evidence?" onClose={() => setEdit(false)}>
          <p>
            Your completion badge and reward will be paused until you submit the
            updated evidence.
          </p>
          <button
            className="button primary"
            onClick={() => {
              put({ submitted: false });
              setEdit(false);
            }}
          >
            Edit evidence
          </button>
        </Modal>
      )}
    </>
  );
}
const simMonths = [
  {
    title: "You have an idea for on-time laundry pickup. What do you do first?",
    choices: [
      [
        "🎤 Talk to 10 students",
        "Cheap, and you learn what people actually need.",
        { cash: -5000, proof: 12, morale: 3 },
      ],
      [
        "📱 Build a full app",
        "A large cost before you know whether people need it.",
        { cash: -120000, morale: -4 },
      ],
      [
        "🎨 Design a logo",
        "You have a logo, but still need customer evidence.",
        { cash: -10000, proof: 1 },
      ],
    ],
  },
  {
    title:
      "Students say laundry gets lost and late. How do you test your idea?",
    choices: [
      [
        "💬 Take orders on WhatsApp",
        "A tiny test earns your first eight customers.",
        { cash: -3000, customers: 8, revenue: 4000, proof: 10 },
      ],
      [
        "📣 Spend ₹80,000 on ads",
        "Broad advertising costs more and gives weak learning.",
        { cash: -80000, customers: 2, revenue: 1000 },
      ],
      [
        "⏳ Wait and plan more",
        "Time passes without learning from a real test.",
        { morale: -5 },
      ],
    ],
  },
  {
    title: "Students are trying your service. What price do you test?",
    choices: [
      [
        "🏷️ ₹199 a month",
        "An affordable pilot attracts more paying customers.",
        { customers: 12, revenue: 6000, proof: 8 },
      ],
      [
        "💎 ₹999 a month",
        "A high price loses some price-sensitive students.",
        { customers: -3, revenue: -1000, proof: 4 },
      ],
      [
        "🎁 Free forever",
        "People try it, but no new paying customers or income arrive.",
        { cash: -5000, proof: 2, morale: -2 },
      ],
    ],
  },
  {
    title: "You are busy! Do you hire help?",
    choices: [
      [
        "🤝 Hire one part-time helper",
        "A manageable cost improves service and team mood.",
        { burn: 12000, customers: 6, revenue: 3000, morale: 8 },
      ],
      [
        "🏢 Hire five full-time staff",
        "Capacity grows, but so do your monthly commitments.",
        { burn: 100000, customers: 10, revenue: 5000, morale: 2 },
      ],
      [
        "😓 Do everything yourself",
        "Lower costs for now, but your team feels the strain.",
        { morale: -18 },
      ],
    ],
  },
];
export function Simulator() {
  const { state, dispatch } = useStore();
  const [reset, setReset] = useState(false);
  const history = state.simulation || {};
  const month = Object.keys(history).length;
  const scenario = simMonths[month];
  const stats = company(state);
  const stageUnits = [1, 3, 5, 7];
  const stageQuestions = [
    `How will you research the problem behind “${ventureIdea(state)}”?`,
    "What is the smallest paid test you can run for your customers?",
    "Which trial price will you test with your first customers?",
    "How will you add capacity without overloading the team?",
  ];
  return (
    <>
      <PageTitle
        eyebrow="PRACTICE PLAYGROUND"
        title="Run your pretend company 🎮"
        action={
          <button className="button secondary" onClick={() => setReset(true)}>
            ↻ Start again
          </button>
        }
      >
        One choice per month. Watch what happens to your money, customers, and
        team.
      </PageTitle>
      <Nova>
        Every month, income comes in and monthly costs go out. This simulator
        uses your shared company, including your lesson and mission progress.
      </Nova>
      <div className="example">
        <strong>Practising for: {ventureIdea(state)}</strong>
        <p>
          Use these four decisions to practise research, a small launch,
          pricing, and team capacity. Figures are simulated; your labs remain
          planning tools and do not create real sales.
        </p>
      </div>
      <div className="metric-row simulator-metrics">
        {[
          ["Cash", money(stats.cash)],
          [
            "Runway",
            Number.isFinite(stats.runway)
              ? `${stats.runway.toFixed(1)} months`
              : "Self-sustaining",
          ],
          ["Customers", stats.customers],
          ["Team mood", `${stats.morale}/100`],
          ["Monthly income", money(stats.revenue)],
          ["Monthly costs", money(stats.burn)],
        ].map(([k, v]) => (
          <Card key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </Card>
        ))}
      </div>
      {stats.cash <= 0 && (
        <p className="feedback learn">
          Your company has run out of cash. Review your costs and decisions, or
          restart the simulation.
        </p>
      )}
      {scenario ? (
        <Card className="simulation-story">
          <div className="split">
            <span className="eyebrow">
              MONTH {month + 1} OF 4 · UNIT {stageUnits[month]}
            </span>
            <Link
              className="text-link"
              to={`/labs/${unitGuides.find((g) => g.id === stageUnits[month]).lab}`}
            >
              Related lab →
            </Link>
          </div>
          <h3>{stageQuestions[month]}</h3>
          <div className="choice-list">
            {scenario.choices.map(([label, explanation, effect], i) => (
              <button
                className="choice"
                key={label}
                onClick={() =>
                  dispatch({ type: "SIMULATE", month, choice: i, effect })
                }
              >
                {label.replaceAll("students", "customers")}
                <ArrowRight size={17} />
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <Card className="completion">
          <span className="completion-icon">🎉</span>
          <h3>Four months done!</h3>
          <p>
            You ended with {money(stats.cash)} cash and {stats.customers} paying
            customers. Your results are saved to your company.
          </p>
          <button className="button primary" onClick={() => setReset(true)}>
            Play again
          </button>
        </Card>
      )}
      {month > 0 && (
        <Card>
          <h3>Your decision log</h3>
          {Object.entries(history).map(([n, index]) => (
            <div className="decision-log" key={n}>
              <span className="lesson-index">{Number(n) + 1}</span>
              <div>
                <strong>{simMonths[n].choices[index][0]}</strong>
                <p className="muted">{simMonths[n].choices[index][1]}</p>
                <small>
                  Cash change after operating costs:{" "}
                  {money(state.ledger[`sim:${n}`]?.cash || 0)}
                </small>
              </div>
            </div>
          ))}
        </Card>
      )}
      <WorkedExamples
        examples={[
          [
            "A month of cash flow",
            "₹1,00,000 cash + ₹20,000 monthly income − ₹30,000 monthly costs = ₹90,000 cash. At the same ₹10,000 net outflow, runway is 9 months.",
          ],
          [
            "A smaller launch",
            "For a bakery, take five preorders before renting a shop. For tutoring, deliver one paid trial before hiring a teaching team.",
          ],
        ]}
      />
      {reset && (
        <Modal
          title="Restart these four months?"
          onClose={() => setReset(false)}
        >
          <p>
            This removes only simulator decisions from your company ledger. Your
            lessons, mission evidence, and other work remain saved.
          </p>
          <button
            className="button primary"
            onClick={() => {
              dispatch({ type: "SIM_RESET" });
              setReset(false);
            }}
          >
            Restart simulator
          </button>
        </Modal>
      )}
    </>
  );
}
export function Passport() {
  const { state } = useStore();
  const sections = passportSections(state);
  const percent = Math.round(
    (sections.reduce(
      (s, x) =>
        s + (x.status === "done" ? 1 : x.status === "started" ? 0.5 : 0),
      0,
    ) /
      sections.length) *
      100,
  );
  const badges = earnedBadges(state);
  return (
    <>
      <PageTitle
        eyebrow="YOUR WORK, IN ONE PLACE"
        title="Venture Passport 📒"
        action={
          <button className="button secondary" onClick={() => window.print()}>
            <Printer size={16} /> Print / save PDF
          </button>
        }
      >
        Everything you learn and do fills this up — step by step it becomes a
        simple plan for your idea that you can show others.
      </PageTitle>
      <Card>
        <div className="split">
          <div>
            <h3>How full is your passport?</h3>
          </div>
          <span className="badge">{percent}%</span>
        </div>
        <p className="muted">
          It fills up automatically as you finish lessons and real-life
          missions.
        </p>
        <Progress value={percent} label="Passport completeness" />
        <p className="muted">Keep going — each lesson adds a page.</p>
        <span className="badge">
          {finishedLessons(state).length}/{lessons.length} lessons
        </span>{" "}
        <span className="badge">
          {missions.filter((m) => state.missions[m.id]?.submitted).length}/9
          missions
        </span>
      </Card>
      <Card>
        <h3>Pages in your passport</h3>
        <div className="passport-pages">
          {sections.map((section) => (
            <Card key={section.title}>
              <div className="split">
                <h3>
                  {section.icon} {section.title}
                </h3>
                <span
                  className={`badge ${section.status === "done" ? "green" : ""}`}
                >
                  {section.status === "done"
                    ? "Done"
                    : section.status === "started"
                      ? "Started"
                      : "Not yet"}
                </span>
              </div>
              <p className="preserve muted">{section.detail}</p>
              <Link className="text-link" to={section.link}>
                Open workspace →
              </Link>
            </Card>
          ))}
        </div>
      </Card>
      <Card>
        <h3>Your badges</h3>
        {badges.length ? (
          <div className="badges">
            {badges.map((b) => (
              <span className="earned-badge" key={b.id}>
                {b.icon} {b.label}
              </span>
            ))}
          </div>
        ) : (
          <p className="muted">
            Complete a module or a real-world mission to earn your first badge.
          </p>
        )}
      </Card>
      <Card>
        <h3>My startup plan · {ventureIdea(state)}</h3>
        <p className="muted">
          Your saved unit drafts and lab assumptions. Completion badges still
          require lessons and mission evidence.
        </p>
        {unitGuides.map((guide) => (
          <article className="plan-entry" key={guide.id}>
            <div className="split">
              <h4>
                Unit {guide.id} · {guide.output}
              </h4>
              <Link className="text-link" to="/curriculum">
                Edit unit plan →
              </Link>
            </div>
            <p className="preserve">
              {state.plan?.[guide.id] ||
                "No draft yet. Open this unit in the curriculum and apply it to your idea."}
            </p>
          </article>
        ))}
        <WorkedExamples
          examples={[
            [
              "Useful evidence",
              "“4 of 10 pilot customers reordered” plus dated order records is stronger than “people loved our service.”",
            ],
            [
              "Useful plan entry",
              "“Test ₹199 with 20 hostel residents by Friday; success means 5 payments” gives an audience, price, deadline, and measure.",
            ],
          ]}
        />
      </Card>
      <Card>
        <h3>Saved lab results</h3>
        {labSummaries(state).length ? (
          labSummaries(state).map((lab) => (
            <article className="plan-entry" key={lab.id}>
              <h4>{lab.title}</h4>
              <p className="preserve">
                {lab.detail || "Lab started. Add more detail in its workspace."}
              </p>
              <Link className="text-link" to={`/labs/${lab.id}`}>
                Continue this lab →
              </Link>
            </article>
          ))
        ) : (
          <p className="muted">
            Your product, customer, test, and financial assumptions appear here
            as you work in Labs.
          </p>
        )}
      </Card>
      <Card className="print-evidence">
        <h3>Mission evidence</h3>
        {missions
          .filter((m) => state.missions[m.id]?.submitted)
          .map((m) => (
            <article key={m.id}>
              <h4>{m.title}</h4>
              {m.proof.map((p, i) => (
                <p key={p}>
                  <strong>{p}:</strong> {state.missions[m.id].evidence[i]}
                </p>
              ))}
              <p>
                <strong>Reflection:</strong> {state.missions[m.id].reflection}
              </p>
            </article>
          ))}
      </Card>
      <DownloadButton
        name="venturecraft-passport.json"
        data={{
          profile: state.profile,
          sections,
          badges,
          missions: state.missions,
          plan: state.plan,
          labs: state.labs,
          company: company(state),
          simulation: state.simulation || {},
        }}
      >
        Download passport JSON <Download size={16} />
      </DownloadButton>
    </>
  );
}
export { default as Glossary } from "./WordBook.jsx";
