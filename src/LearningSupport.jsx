import React, { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { useStore } from "./store.jsx";
import { Card, Field, Modal } from "./ui.jsx";
import { unitGuides, ventureIdea } from "./venture.js";

export function VentureContext() {
  const { pathname } = useLocation();
  const { state, dispatch, notify } = useStore();
  const [edit, setEdit] = useState(false);
  const [idea, setIdea] = useState("");
  return (
    <section className="venture-context" aria-label="Your startup workspace">
      <div className="venture-context-heading">
        <div>
          <small>YOUR STARTUP</small>
          <p>{ventureIdea(state)}</p>
        </div>
        <button
          className="button ghost"
          onClick={() => {
            setIdea(state.profile.idea);
            setEdit(true);
          }}
        >
          {state.profile.idea ? "Edit idea" : "Add your idea"}
        </button>
      </div>
      <nav className="workspace-links" aria-label="Startup workspaces">
        {[
          ["/curriculum", "Learn"],
          ["/labs/pricing", "Labs"],
          ["/simulator", "Simulator"],
          ["/missions", "Missions"],
          ["/passport", "Passport"],
        ].map(([path, label]) => {
          const active =
            label === "Labs"
              ? pathname.startsWith("/labs/")
              : label === "Learn"
                ? pathname === "/curriculum" || pathname.startsWith("/lessons/")
                : pathname.startsWith(path);
          return (
            <Link
              key={path}
              to={path}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {edit && (
        <Modal title="Your startup idea" onClose={() => setEdit(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch({ type: "PROFILE", value: { idea: idea.trim() } });
              setEdit(false);
              notify("Startup idea saved across your workspaces");
            }}
          >
            <Field
              area
              autoFocus
              required
              maxLength={500}
              label="Who do you help, and what problem do you solve?"
              value={idea}
              onChange={setIdea}
              help="Example: Reliable laundry pickup for hostel students."
            />
            <button
              className="button primary"
              type="submit"
              disabled={!idea.trim()}
            >
              Save idea
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
export function PageExamples({ path }) {
  const examples = path.startsWith("/missions")
    ? [
        [
          "Research evidence",
          "For a meal service, record who you interviewed, their last lunch problem, and what they did instead. Remove private contact details before sharing.",
        ],
        [
          "Test evidence",
          "For tutoring, record 10 invitations, 4 paid bookings, 3 attendees, and 2 repeat bookings. Include the date and what you will change.",
        ],
      ]
    : path.startsWith("/roleplay")
      ? [
          [
            "Ask about behaviour",
            "For a bakery: “Tell me about your last cake order. What went wrong?” Follow up on the date, cost, and workaround.",
          ],
          [
            "Pitch with proof",
            "For tutoring: “Five families paid for a trial; three returned. We need ₹10,000 to run a second small cohort.” Use your actual numbers.",
          ],
        ]
      : path === "/cohort"
        ? [
            [
              "Useful peer feedback",
              "“Your customer group is clear. Your evidence is still a survey: try collecting five paid pilot orders.” Give a specific next action.",
            ],
            [
              "Weekly founder check-in",
              "Each founder shares one test, one observed result, and one next step. Exchange updated snapshots after the next experiment.",
            ],
          ]
        : path === "/demo-day"
          ? [
              [
                "A clear demonstration",
                "Show a meal order moving from request to delivery, then show the real delivery-time log. Explain what still needs testing.",
              ],
              [
                "An honest ask",
                "“We need three pilot kitchens and feedback on delivery reliability.” A specific request helps your audience act.",
              ],
            ]
          : null;
  return examples ? <WorkedExamples examples={examples} /> : null;
}
export function WorkedExamples({ examples, title = "Worked examples" }) {
  return (
    <section className="worked-examples" aria-label={title}>
      <h4>{title}</h4>
      <div className="worked-example-grid">
        {examples.map(([name, body]) => (
          <article key={name}>
            <strong>{name}</strong>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
export function UnitPractice({ unit, compact = false }) {
  const { state, dispatch } = useStore();
  const guide = unitGuides.find((g) => g.id === unit);
  const [open, setOpen] = useState(!compact);
  if (!guide) return null;
  return (
    <section className="unit-practice">
      <div className="split">
        <strong>
          Unit {unit} outcome · {guide.output}
        </strong>
        {compact && (
          <button
            className="text-link"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? "Close plan" : "Examples & my plan"}
          </button>
        )}
      </div>
      {open && (
        <>
          <WorkedExamples examples={guide.examples} />
          <p className="muted">
            Apply this to: <strong>{ventureIdea(state)}</strong>
          </p>
          <Field
            area
            label={guide.prompt}
            value={state.plan?.[unit] || ""}
            maxLength={3000}
            onChange={(value) => dispatch({ type: "UNIT_NOTE", unit, value })}
            help="Saved automatically to your passport. A note is a draft, not verified evidence."
          />
          <div className="actions">
            <Link className="text-link" to={`/labs/${guide.lab}`}>
              Open related lab →
            </Link>
            <Link className="text-link" to="/passport">
              View my plan →
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
