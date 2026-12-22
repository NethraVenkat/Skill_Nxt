import React, { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  Copy,
  Download,
  Plus,
  Upload,
  CalendarDays,
  CheckCircle2,
} from "lucide-react";
import { arenaLinks, coachQuestions, interviewQuestions } from "./data.js";
import { useStore } from "./store.jsx";
import { decodeShare, encodeShare, readiness } from "./engine.js";
import {
  Card,
  copyText,
  download,
  DownloadButton,
  Empty,
  Field,
  Missing,
  Modal,
  Nova,
  PageTitle,
  Progress,
  Tabs,
} from "./ui.jsx";
export function Arena() {
  const { id } = useParams();
  if (!arenaLinks.some((x) => x[0] === id)) return <Missing />;
  return (
    <>
      <Tabs items={arenaLinks} prefix="/roleplay" />
      {id === "customer" ? (
        <CustomerChat />
      ) : id === "investor" ? (
        <Pitch />
      ) : (
        <Coach />
      )}
    </>
  );
}
function CustomerChat() {
  const { state, dispatch } = useStore();
  const chosen = state.arena.chat || [];
  const good = chosen.filter((i) => interviewQuestions[i]?.[3]).length;
  const score = Math.round((good / 5) * 10);
  const put = (chat) => dispatch({ type: "ARENA", value: { chat } });
  return (
    <>
      <PageTitle
        eyebrow="PRACTISE TALKING"
        title="Chat with a customer 🎤"
        action={
          <button className="button secondary" onClick={() => put([])}>
            ↻ Start again
          </button>
        }
      >
        You can ask Riya five questions. Pick wisely — good questions get the
        real story.
      </PageTitle>
      <Nova>
        Riya is a hostel student. Find out whether late laundry is a real
        problem. Ask about things that already happened.
      </Nova>
      <div className="chat-layout">
        <Card>
          <div className="chat-person">
            <span>🧑‍🎓</span>
            <div>
              <h3>Riya, 19</h3>
              <small className="muted">
                Hostel student · {5 - chosen.length} questions left
              </small>
            </div>
          </div>
          <div className="chat-history" aria-live="polite">
            {!chosen.length && (
              <p className="muted">Pick a question to start the chat →</p>
            )}
            {chosen.map((index, i) => {
              const q = interviewQuestions[index];
              return (
                <div className="chat-turn" key={index}>
                  <div className="bubble me">{q[0]}</div>
                  <div className="bubble">{q[1]}</div>
                  <small className={q[3] ? "success-text" : "warning-text"}>
                    {q[3] ? "✓" : "💡"} {q[2]}
                  </small>
                </div>
              );
            })}
          </div>
        </Card>
        <Card>
          {chosen.length < 5 ? (
            <>
              <h3>Choose your next question</h3>
              <div className="choice-list">
                {interviewQuestions.map(
                  (q, i) =>
                    !chosen.includes(i) && (
                      <button
                        className="choice"
                        key={q[0]}
                        onClick={() => put([...chosen, i])}
                      >
                        💬 {q[0]}
                      </button>
                    ),
                )}
              </div>
            </>
          ) : (
            <div className="completion">
              <span className="completion-icon">
                {score >= 8 ? "🎉" : "🧭"}
              </span>
              <h3>Your score: {score}/10</h3>
              <p>
                {good} good questions, {5 - good} leading questions.
              </p>
              <p className="muted">
                Ask “Tell me about the last time…” instead of asking for future
                promises.
              </p>
              <button className="button primary" onClick={() => put([])}>
                Try again
              </button>
              <Link className="back-link" to="/lessons/module-2-lesson-3">
                Lesson: Ask good questions →
              </Link>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
const pitchLabels = [
  "Who has the problem?",
  "What is the problem?",
  "What proof do you have?",
  "How do you help?",
  "What do you need?",
];
const pitchExamples = [
  "hostel students on my campus",
  "laundry returns late, so they miss class without clean uniforms",
  "8 of 10 students said it happened last month",
  "a Sunday pickup that returns uniforms by Monday 7 am",
  "₹20,000 for a one-month pilot with 30 students",
];
const checklist = [
  "I said it out loud in under 60 seconds",
  "A friend could repeat my idea back to me",
  "I used at least one real number",
  "I avoided hard business words",
];
function Pitch() {
  const { state, dispatch, notify } = useStore();
  const lines = state.arena.pitch;
  const checks = state.arena.checks;
  const put = (value) => dispatch({ type: "ARENA", value });
  const phrases = lines.map((v, i) => v.trim() || `[${pitchExamples[i]}]`);
  const script = `Hi! I’m working on a problem faced by ${phrases[0]}. Their problem is ${phrases[1]}. I know it is real because ${phrases[2]}. My idea is ${phrases[3]}. To start, I need ${phrases[4]}.`;
  const words = script.trim().split(/\s+/).length;
  return (
    <>
      <PageTitle eyebrow="PRACTISE TALKING" title="Pitch practice 🎙️">
        Build a short pitch in five easy lines. Then say it out loud.
      </PageTitle>
      <Nova>
        A clear pitch covers the customer, problem, evidence, solution, and ask.
        Use facts you can support.
      </Nova>
      <div className="lab-layout">
        <Card>
          {pitchLabels.map((label, i) => (
            <Field
              key={label}
              label={`${i + 1}. ${label}`}
              value={lines[i]}
              placeholder={pitchExamples[i]}
              maxLength={1000}
              onChange={(v) => {
                const pitch = [...lines];
                pitch[i] = v;
                put({ pitch });
              }}
            />
          ))}
        </Card>
        <Card>
          <span className="eyebrow">
            YOUR PITCH SCRIPT · {lines.filter((v) => v.trim()).length}/5 LINES
            DONE
          </span>
          <p className="pitch-script">{script}</p>
          <span className={`badge ${words <= 100 ? "green" : ""}`}>
            {words} words · About {Math.round(words / 2.3)} seconds
          </span>
          <p className="muted">
            Bracketed examples are placeholders. Replace them with your own
            verified work.
          </p>
          <h4>After practising, tick what is true</h4>
          {checklist.map((text, i) => (
            <label className="radio-label" key={text}>
              <input
                type="checkbox"
                checked={!!checks[i]}
                onChange={(e) => {
                  const next = Array.from({ length: 4 }, (_, j) => !!checks[j]);
                  next[i] = e.target.checked;
                  put({ checks: next });
                }}
              />
              {text}
            </label>
          ))}
          <button
            className="button secondary"
            onClick={() => {
              download("my-venture-pitch.txt", script);
              notify("Pitch downloaded");
            }}
          >
            <Download size={16} /> Download script
          </button>
        </Card>
      </div>
    </>
  );
}
function Coach() {
  const { state, dispatch } = useStore();
  const [index, setIndex] = useState(0);
  const [hint, setHint] = useState(false);
  const answers = state.arena.coach;
  const answered = answers.filter((x) => x.trim()).length;
  return (
    <>
      <PageTitle eyebrow="PRACTISE THINKING" title="Thinking coach 🧭">
        Nova asks the questions real mentors ask. Answer in your own words.
      </PageTitle>
      <Nova>
        Question {index + 1} of 5: {coachQuestions[index][0]}
      </Nova>
      <Card>
        <Progress
          value={(answered / 5) * 100}
          label="Coach questions answered"
        />
        <Field
          area
          label="Your answer"
          value={answers[index]}
          maxLength={5000}
          onChange={(v) => {
            const coach = [...answers];
            coach[index] = v;
            dispatch({ type: "ARENA", value: { coach } });
          }}
        />
        {hint && (
          <p className="feedback learn">💡 {coachQuestions[index][1]}</p>
        )}
        <button className="button ghost" onClick={() => setHint(!hint)}>
          {hint ? "Hide hint" : "I’m stuck — give me a hint"}
        </button>
        <div className="split">
          <button
            className="button secondary"
            disabled={index === 0}
            onClick={() => {
              setIndex(index - 1);
              setHint(false);
            }}
          >
            ← Previous
          </button>
          <small>{answered} of 5 answered</small>
          <button
            className="button primary"
            disabled={!answers[index].trim() || index === 4}
            onClick={() => {
              setIndex(index + 1);
              setHint(false);
            }}
          >
            Next question →
          </button>
        </div>
      </Card>
      {answered === 5 && (
        <Card className="completion">
          <h3>Five thoughtful answers. One next step.</h3>
          <p>
            Share your reflections with a teacher or friend, then choose a real
            test.
          </p>
          <DownloadButton
            name="venturecraft-reflections.txt"
            data={coachQuestions
              .map((q, i) => `${q[0]}\n${answers[i]}`)
              .join("\n\n")}
          >
            Download reflections
          </DownloadButton>
        </Card>
      )}
    </>
  );
}
function memberCard(state, id) {
  return {
    kind: "venturecraft-member",
    version: 1,
    id,
    name: state.profile.name || "Founder",
    idea: state.profile.idea || "Exploring an idea",
    readiness: readiness(state),
  };
}
function validMember(m) {
  return (
    m?.kind === "venturecraft-member" &&
    m.version === 1 &&
    typeof m.id === "string" &&
    m.id.length < 100 &&
    typeof m.name === "string" &&
    m.name.length <= 80 &&
    typeof m.idea === "string" &&
    m.idea.length <= 500 &&
    Number.isFinite(m.readiness) &&
    m.readiness >= 0 &&
    m.readiness <= 100
  );
}
export function Cohort() {
  const { state, dispatch, notify } = useStore();
  const [query, setQuery] = useSearchParams();
  const [modal, setModal] = useState("");
  const [share, setShare] = useState("");
  const [error, setError] = useState("");
  const [invite, setInvite] = useState(null);
  const [member, setMember] = useState({ name: "", idea: "" });
  const [review, setReview] = useState({
    memberId: "",
    rating: 5,
    feedback: "",
    action: "",
  });
  const upload = useRef();
  const selfId = useRef(state.cohort.selfId || crypto.randomUUID()).current;
  const cohort = state.cohort;
  const put = (value) => dispatch({ type: "COHORT", value });
  useEffect(() => {
    if (!state.cohort.selfId) put({ selfId });
  }, []);
  useEffect(() => {
    const raw = query.get("invite") || query.get("member");
    if (!raw) return;
    try {
      const payload = decodeShare(raw);
      if (query.has("invite")) {
        if (
          payload.kind !== "venturecraft-invite" ||
          payload.version !== 1 ||
          typeof payload.name !== "string" ||
          payload.name.length > 120 ||
          !validMember(payload.host)
        )
          throw Error("This is not a valid VentureCraft invitation.");
        setInvite(payload);
        setModal("join");
      } else {
        if (!validMember(payload))
          throw Error("This is not a valid founder card.");
        setInvite(payload);
        setModal("member");
      }
    } catch (e) {
      setError(e.message);
      setModal("error");
    }
  }, []);
  function addMember(card) {
    if (card.id === selfId) {
      notify("That is your own founder card");
      return;
    }
    put({ members: [...cohort.members.filter((x) => x.id !== card.id), card] });
    notify("Founder card added");
  }
  async function importFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 200000)
        throw Error("Choose a card or feedback file under 200 KB.");
      const data = JSON.parse(await file.text());
      if (validMember(data)) {
        addMember(data);
        return;
      }
      if (
        data.kind === "venturecraft-feedback" &&
        data.version === 1 &&
        typeof data.id === "string" &&
        typeof data.memberId === "string" &&
        typeof data.feedback === "string" &&
        data.feedback.length <= 10000 &&
        typeof data.action === "string" &&
        data.action.length <= 3000 &&
        Number.isFinite(data.rating) &&
        data.rating >= 1 &&
        data.rating <= 5
      ) {
        if (
          data.memberId !== selfId &&
          !cohort.members.some((m) => m.id === data.memberId)
        )
          throw Error(
            "This feedback belongs to a founder who is not in this circle.",
          );
        put({
          reviews: [...cohort.reviews.filter((r) => r.id !== data.id), data],
        });
        notify("Feedback imported");
        return;
      }
      throw Error("Choose a VentureCraft founder card or feedback file.");
    } catch (err) {
      setError(err.message);
      setModal("error");
    }
  }
  function openShare(invitation) {
    const card = memberCard(state, selfId);
    const value = invitation
      ? {
          kind: "venturecraft-invite",
          version: 1,
          name: cohort.name,
          host: card,
        }
      : card;
    setShare(
      `${location.origin}/cohort?${invitation ? "invite" : "member"}=${encodeShare(value)}`,
    );
    setModal("share");
  }
  const reviews = cohort.reviews;
  const average = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "—";
  const ownReadiness = readiness(state);
  const circleReadiness = Math.round(
    (ownReadiness +
      cohort.members.reduce((total, member) => total + member.readiness, 0)) /
      (cohort.members.length + 1),
  );
  const participation = Math.round(
    (((ownReadiness > 0 ? 1 : 0) +
      cohort.members.filter((member) => member.readiness > 0).length) /
      (cohort.members.length + 1)) *
      100,
  );
  return (
    <>
      <PageTitle
        eyebrow="LEARN TOGETHER"
        title="Your Cohort"
        action={
          <button className="button secondary" onClick={() => openShare(true)}>
            <Plus size={16} /> Invite a friend
          </button>
        }
      />
      <Card className="cohort-settings">
        <details>
          <summary>Manage your cohort</summary>
          <p className="muted">
            This circle is saved on your device. Share founder cards and
            feedback files to exchange snapshots. It does not sync live across
            devices.
          </p>
          <Field
            label="Circle name"
            value={cohort.name}
            maxLength={120}
            onChange={(name) => put({ name })}
          />
          <div className="actions">
            <button
              className="button secondary"
              onClick={() => openShare(false)}
            >
              Share my founder card
            </button>
            <DownloadButton
              name="my-founder-card.json"
              data={memberCard(state, selfId)}
            >
              Download my card
            </DownloadButton>
            <button
              className="button secondary"
              onClick={() => upload.current.click()}
            >
              <Upload size={16} /> Import card / feedback
            </button>
            <button className="button ghost" onClick={() => setModal("add")}>
              Add founder manually
            </button>
            <input
              ref={upload}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Import founder card or feedback"
              onChange={importFile}
            />
          </div>
        </details>
      </Card>
      <div className="metric-row">
        <Card className="stat">
          <h3>Participation</h3>
          <strong>{participation}%</strong>
        </Card>
        <Card className="stat">
          <h3>Feedback quality</h3>
          <strong>
            {average}
            {reviews.length ? "/5" : ""}
          </strong>
        </Card>
        <Card className="stat">
          <h3>Demo readiness</h3>
          <strong>{circleReadiness}%</strong>
        </Card>
        <Card className="stat">
          <h3>Readiness score</h3>
          <strong>{ownReadiness}%</strong>
        </Card>
      </div>
      <div className="cohort-sections">
        <Card className="cohort-mates">
          <h3>Cohort mates</h3>
          {cohort.members.length ? (
            <div className="curriculum-grid">
              {cohort.members.map((m) => (
                <article className="member" key={m.id}>
                  <div className="split">
                    <h4>{m.name}</h4>
                    <span className="badge">{m.readiness}% ready</span>
                  </div>
                  <p className="muted">{m.idea}</p>
                  <Progress value={m.readiness} label={`${m.name} readiness`} />
                  <button
                    className="text-link"
                    onClick={() => {
                      setReview({ ...review, memberId: m.id });
                      setModal("review");
                    }}
                  >
                    Write peer feedback →
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <Empty icon="🤝" title="Your circle starts with you">
              Invite a friend or import their founder card. Their actual
              readiness will appear here.
            </Empty>
          )}
        </Card>
        <Card className="cohort-reviews">
          <div className="split">
            <h3>Peer review</h3>
            <button
              className="button secondary"
              onClick={() => {
                setReview({ ...review, memberId: selfId });
                setModal("review");
              }}
            >
              Record feedback
            </button>
          </div>
          {reviews.length ? (
            reviews.map((r) => (
              <article className="review" key={r.id}>
                <div className="split">
                  <strong>
                    {r.memberId === selfId
                      ? "Your venture"
                      : cohort.members.find((m) => m.id === r.memberId)?.name ||
                        "Founder"}
                  </strong>
                  <span className="badge">{r.rating}/5</span>
                </div>
                <small className="muted">
                  From {r.author || "A peer"} ·{" "}
                  {r.date ? new Date(r.date).toLocaleDateString() : ""}
                </small>
                <p className="preserve">{r.feedback}</p>
                <span className="eyebrow">NEXT ACTION</span>
                <p className="preserve">{r.action}</p>
                <DownloadButton
                  name="venturecraft-feedback.json"
                  data={{ ...r, kind: "venturecraft-feedback", version: 1 }}
                >
                  Download feedback to share
                </DownloadButton>
              </article>
            ))
          ) : (
            <p className="muted">
              No reviews yet. Record real feedback from a peer or import a
              feedback file.
            </p>
          )}
        </Card>
      </div>
      {modal === "share" && (
        <Modal
          title="Share with your founder circle"
          onClose={() => setModal("")}
        >
          <p>
            This link includes only your name, idea, and readiness score. It
            does not include mission evidence or private notes.
          </p>
          <Field
            label="Share link"
            value={share}
            onChange={() => {}}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <button
            className="button primary"
            onClick={async () => {
              try {
                await copyText(share);
                notify("Link copied");
              } catch (e) {
                setError(e.message);
              }
            }}
          >
            <Copy size={16} /> Copy link
          </button>
          {error && <p className="error-text">{error}</p>}
          <p className="muted">
            Your friend opens the link and adds the founder card to their
            device. They can share their own card back.
          </p>
        </Modal>
      )}
      {(modal === "join" || modal === "member") && invite && (
        <Modal
          title={
            modal === "join" ? `Join ${invite.name}?` : "Add this founder?"
          }
          onClose={() => {
            setModal("");
            setQuery({});
          }}
        >
          <h4>{modal === "join" ? invite.host.name : invite.name}</h4>
          <p>{modal === "join" ? invite.host.idea : invite.idea}</p>
          <p className="muted">
            This adds a snapshot to the circle on your device. It does not
            upload your progress or create an account.
          </p>
          <button
            className="button primary"
            onClick={() => {
              const card = modal === "join" ? invite.host : invite;
              if (card.id !== selfId)
                put({
                  name: modal === "join" ? invite.name : cohort.name,
                  members: [
                    ...cohort.members.filter((x) => x.id !== card.id),
                    card,
                  ],
                });
              setModal("");
              setQuery({});
              notify("Founder added to your circle");
            }}
          >
            Add to my circle
          </button>
        </Modal>
      )}
      {modal === "add" && (
        <Modal title="Add a founder" onClose={() => setModal("")}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!member.name.trim() || !member.idea.trim()) return;
              addMember({
                kind: "venturecraft-member",
                version: 1,
                id: crypto.randomUUID(),
                name: member.name.trim(),
                idea: member.idea.trim(),
                readiness: 0,
              });
              setMember({ name: "", idea: "" });
              setModal("");
            }}
          >
            <Field
              label="Founder name"
              value={member.name}
              maxLength={80}
              required
              onChange={(name) => setMember({ ...member, name })}
            />
            <Field
              label="Venture idea"
              value={member.idea}
              maxLength={500}
              required
              onChange={(idea) => setMember({ ...member, idea })}
            />
            <p className="muted">
              Readiness starts at zero. Import their founder card to use their
              actual progress.
            </p>
            <button
              type="submit"
              className="button primary"
              disabled={!member.name.trim() || !member.idea.trim()}
            >
              Add founder
            </button>
          </form>
        </Modal>
      )}
      {modal === "review" && (
        <Modal title="Record peer feedback" onClose={() => setModal("")}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const entry = {
                ...review,
                memberId: review.memberId || selfId,
                feedback: review.feedback.trim(),
                action: review.action.trim(),
                id: crypto.randomUUID(),
                author: state.profile.name || "Founder",
                date: new Date().toISOString(),
              };
              put({ reviews: [...reviews, entry] });
              setReview({ memberId: "", rating: 5, feedback: "", action: "" });
              setModal("");
              notify("Feedback saved");
            }}
          >
            <label className="select-label">
              Venture
              <select
                value={review.memberId || selfId}
                onChange={(e) =>
                  setReview({ ...review, memberId: e.target.value })
                }
              >
                <option value={selfId}>My venture</option>
                {cohort.members.map((m) => (
                  <option value={m.id} key={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-label">
              Rating
              <select
                value={review.rating}
                onChange={(e) =>
                  setReview({ ...review, rating: Number(e.target.value) })
                }
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n}/5
                  </option>
                ))}
              </select>
            </label>
            <Field
              area
              label="Specific feedback"
              value={review.feedback}
              onChange={(feedback) => setReview({ ...review, feedback })}
              required
              minLength={10}
              maxLength={10000}
            />
            <Field
              area
              label="Recommended next action"
              value={review.action}
              onChange={(action) => setReview({ ...review, action })}
              required
              minLength={5}
              maxLength={3000}
            />
            <button
              type="submit"
              className="button primary"
              disabled={
                review.feedback.trim().length < 10 ||
                review.action.trim().length < 5
              }
            >
              Save feedback
            </button>
          </form>
        </Modal>
      )}
      {modal === "error" && (
        <Modal
          title="Could not read that file or link"
          onClose={() => {
            setModal("");
            setQuery({});
          }}
        >
          <p role="alert">{error}</p>
        </Modal>
      )}
    </>
  );
}
function icsEscape(s) {
  return String(s)
    .replaceAll("\\", "\\\\")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;")
    .replaceAll("\r", "");
}
function calendarFile(event) {
  const stamp = (d) =>
    new Date(d)
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VentureCraft//Demo Day//EN",
    "BEGIN:VEVENT",
    `UID:${icsEscape(event.id)}@venturecraft.local`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(new Date(new Date(event.start).getTime() + event.duration * 60000))}`,
    `SUMMARY:${icsEscape(event.title)}`,
    `DESCRIPTION:${icsEscape(event.notes || "VentureCraft pitch practice and peer feedback")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
export function DemoDay() {
  const { state, dispatch, notify } = useStore();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [event, setEvent] = useState({
    title: "My venture demo",
    start: "",
    duration: 30,
    notes: "",
  });
  const events = [...state.events].sort(
    (a, b) => new Date(a.start) - new Date(b.start),
  );
  const next = events.find(
    (e) => e.status !== "complete" && new Date(e.start) > new Date(),
  );
  const ready = readiness(state);
  const completeLessons = Object.values(state.lessons).filter(
    (l) => l.complete,
  ).length;
  const missionCount = Object.values(state.missions).filter(
    (m) => m.submitted,
  ).length;
  function put(value) {
    dispatch({ type: "EVENTS", value });
  }
  return (
    <>
      <PageTitle
        eyebrow="SHOW YOUR IDEA"
        title="Demo Day"
        action={
          <Link className="button secondary" to="/roleplay/investor">
            Practise my pitch →
          </Link>
        }
      />
      <div className="three-grid">
        <Card>
          <h3>Readiness</h3>
          <strong className="big-number">{ready}%</strong>
          <Progress value={ready} label="Demo readiness" />
          <p className="muted">
            50% lessons · 30% real missions · 20% pitch completion.
          </p>
        </Card>
        <Card>
          <h3>Next review</h3>
          <h3>
            {next
              ? new Date(next.start).toLocaleString([], {
                  dateStyle: "medium",
                  timeStyle: "short",
                })
              : "Not scheduled yet"}
          </h3>
          <p className="muted">
            {next?.title || "Choose a time that works for your founder circle."}
          </p>
          <button
            className="text-link"
            onClick={() => {
              setEditing(null);
              setEvent({
                title: "My venture demo",
                start: "",
                duration: 30,
                notes: "",
              });
              setModal(true);
            }}
          >
            Schedule a demo →
          </button>
        </Card>
        <Card>
          <h3>Audience</h3>
          <strong className="big-number">
            {state.cohort.members.length + 1}
          </strong>
          <p className="muted">
            Founders available for a local review. Share the calendar file with
            your peers.
          </p>
          <Link to="/cohort" className="text-link">
            Open cohort →
          </Link>
        </Card>
      </div>
      <Card>
        <h3>Your preparation checklist</h3>
        <ul className="checklist">
          <li>
            <span>{completeLessons >= 27 ? "✅" : "○"}</span>Complete the course
            ({completeLessons}/27 lessons)
          </li>
          <li>
            <span>{missionCount >= 9 ? "✅" : "○"}</span>Bring real evidence (
            {missionCount}/9 missions)
          </li>
          <li>
            <span>{state.arena.pitch.every((x) => x.trim()) ? "✅" : "○"}</span>
            Write all five lines of your pitch
          </li>
          <li>
            <span>
              {state.arena.checks.filter(Boolean).length === 4 ? "✅" : "○"}
            </span>
            Practise out loud and use the pitch checklist
          </li>
        </ul>
      </Card>
      <Card>
        <div className="split">
          <h3>Schedule</h3>
          <button
            className="button primary"
            onClick={() => {
              setEditing(null);
              setEvent({
                title: "My venture demo",
                start: "",
                duration: 30,
                notes: "",
              });
              setModal(true);
            }}
          >
            <Plus size={16} /> Schedule demo
          </button>
        </div>
        {events.length ? (
          events.map((e) => (
            <article className="scheduled-event" key={e.id}>
              <span className="calendar-icon">
                <CalendarDays size={24} />
              </span>
              <div className="event-details">
                <h4>
                  {e.title}{" "}
                  <span
                    className={`badge ${e.status === "complete" ? "green" : ""}`}
                  >
                    {e.status === "complete"
                      ? "Completed"
                      : new Date(e.start) < new Date()
                        ? "Awaiting review"
                        : "Scheduled"}
                  </span>
                </h4>
                <p className="muted">
                  {new Date(e.start).toLocaleString()} · {e.duration} minutes
                </p>
                <p className="preserve">{e.notes}</p>
                <div className="actions">
                  <button
                    className="button ghost"
                    onClick={() =>
                      download(
                        "venturecraft-demo.ics",
                        calendarFile(e),
                        "text/calendar",
                      )
                    }
                  >
                    Download calendar invite
                  </button>
                  <button
                    className="button ghost"
                    onClick={() => {
                      setEditing(e.id);
                      const d = new Date(e.start);
                      const local = new Date(d - d.getTimezoneOffset() * 60000)
                        .toISOString()
                        .slice(0, 16);
                      setEvent({ ...e, start: local });
                      setModal(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="button secondary"
                    onClick={() => {
                      put(
                        state.events.map((x) =>
                          x.id === e.id
                            ? {
                                ...x,
                                status:
                                  x.status === "complete"
                                    ? "scheduled"
                                    : "complete",
                              }
                            : x,
                        ),
                      );
                      notify(
                        e.status === "complete"
                          ? "Demo reopened"
                          : "Demo marked complete",
                      );
                    }}
                  >
                    {e.status === "complete" ? "Reopen" : "Mark complete"}
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <Empty icon="🎙️" title="Your first Demo Day awaits">
            Schedule your own session and download a calendar invite. No sample
            dates or invented attendees.
          </Empty>
        )}
      </Card>
      {modal && (
        <Modal
          title={editing ? "Edit demo" : "Schedule a demo"}
          onClose={() => setModal(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const item = {
                ...event,
                id: editing || crypto.randomUUID(),
                start: new Date(event.start).toISOString(),
                duration: Number(event.duration),
                status: event.status || "scheduled",
              };
              put(
                editing
                  ? state.events.map((x) => (x.id === editing ? item : x))
                  : [...state.events, item],
              );
              setModal(false);
              notify("Demo schedule saved");
            }}
          >
            <Field
              label="Session title"
              required
              value={event.title}
              maxLength={200}
              onChange={(title) => setEvent({ ...event, title })}
            />
            <Field
              label="Date and time (your local timezone)"
              type="datetime-local"
              required
              value={event.start}
              onChange={(start) => setEvent({ ...event, start })}
            />
            <Field
              label="Duration in minutes"
              type="number"
              required
              min={5}
              max={240}
              value={event.duration}
              onChange={(duration) => setEvent({ ...event, duration })}
            />
            <Field
              area
              label="Agenda, feedback, or next steps"
              value={event.notes}
              maxLength={10000}
              onChange={(notes) => setEvent({ ...event, notes })}
            />
            <button type="submit" className="button primary">
              Save session
            </button>
          </form>
        </Modal>
      )}
    </>
  );
}
