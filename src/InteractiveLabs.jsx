import React, { useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "./store.jsx";
import {
  Card,
  Field,
  Slider,
  Progress,
  DownloadButton,
  copyText,
} from "./ui.jsx";
import {
  funnelModel,
  mapFields,
  mapProgress,
  mapPitch,
} from "./interactive.js";
import { ventureIdea } from "./venture.js";

const stages = [
  "People reached",
  "People who enquire",
  "First-time buyers",
  "Repeat customers",
];
const actions = [
  "Make your audience and offer clearer.",
  "Reduce the effort or risk of trying your service.",
  "Ask non-returning customers what needs to improve.",
];
export function InteractiveFunnel({ value, put }) {
  const { state, dispatch, notify } = useStore();
  const [selected, setSelected] = useState(1);
  const [announcement, setAnnouncement] = useState("");
  const reach = value.reach ?? 1000,
    rates = value.rates || [20, 40, 30];
  const result = funnelModel({ reach, rates });
  const baseline = value.baseline ? funnelModel(value.baseline) : null;
  const update = (i, r) => {
    const next = [...rates];
    next[i] = r;
    put({ rates: next });
  };
  const saveBaseline = () => {
    put({ baseline: { reach, rates: [...rates] } });
    setAnnouncement("Baseline saved. Adjust a stage to compare your results.");
  };
  const setPreset = (reach, rates) => {
    put({
      reach,
      rates,
      baseline: value.baseline || {
        reach: value.reach ?? 1000,
        rates: [...(value.rates || [20, 40, 30])],
      },
    });
    setAnnouncement("Example loaded. Compare it with your saved baseline.");
  };
  return (
    <>
      <Card className="interactive-funnel">
        <div className="split">
          <div>
            <span className="eyebrow">LIVE CONVERSION PLAYGROUND</span>
            <h3>Find the leak. Test one change.</h3>
          </div>
          <button className="button secondary" onClick={saveBaseline}>
            Save current baseline
          </button>
        </div>
        <div className="interactive-toolbar">
          <span>Try an example:</span>
          <button
            className="button ghost"
            onClick={() => setPreset(1000, [20, 40, 30])}
          >
            Campus service
          </button>
          <button
            className="button ghost"
            onClick={() => setPreset(500, [30, 25, 40])}
          >
            Online shop
          </button>
          {value.baseline && (
            <button
              className="button ghost"
              onClick={() => {
                put({
                  reach: value.baseline.reach,
                  rates: [...value.baseline.rates],
                });
                setAnnouncement("Baseline restored.");
              }}
            >
              Restore baseline
            </button>
          )}
        </div>
        <Slider
          label="People reached"
          min={0}
          max={10000}
          step={100}
          value={reach}
          onChange={(reach) => put({ reach })}
        />
        <div className="funnel-explorer">
          {stages.map((name, i) => (
            <button
              key={name}
              className={`funnel-stage-button${selected === i ? " is-active" : ""}${i > 0 && result.leak === i - 1 ? " is-leak" : ""}`}
              onClick={() => setSelected(i)}
              aria-pressed={selected === i}
            >
              <span className="split">
                <span>
                  {i + 1}. {name}
                </span>
                <strong>{result.counts[i].toLocaleString("en-IN")}</strong>
              </span>
              <span className="funnel-meter" aria-hidden="true">
                <span
                  style={{
                    width: `${reach ? (result.counts[i] / reach) * 100 : 0}%`,
                  }}
                />
              </span>
              <small>
                {i === 0
                  ? "Tap to inspect the audience"
                  : `${rates[i - 1]}% move forward · ${result.losses[i - 1]} lost at this step${result.leak === i - 1 ? " · Largest drop" : ""}`}
              </small>
            </button>
          ))}
        </div>
        <section
          className="funnel-inspector"
          aria-label="Selected funnel stage"
        >
          <h4>{stages[selected]}</h4>
          {selected === 0 ? (
            <p>
              Start with a measured audience. More reach helps only when the
              following steps convert. Click any stage to inspect it.
            </p>
          ) : (
            <>
              <Slider
                label={`Conversion to ${stages[selected].toLowerCase()}`}
                min={0}
                max={100}
                value={rates[selected - 1]}
                format={(v) => `${v}%`}
                onChange={(rate) => update(selected - 1, rate)}
              />
              <p>{actions[selected - 1]}</p>
              <button
                className="button primary"
                disabled={rates[selected - 1] === 100}
                onClick={() => {
                  update(selected - 1, Math.min(100, rates[selected - 1] + 10));
                  setAnnouncement("Added 10 percentage points to this stage.");
                }}
              >
                Try +10 percentage points
              </button>
              <p className="muted">
                At the current inputs, that change would add{" "}
                {result.opportunities[selected - 1]} repeat customers. It is a
                modelled result, not a promise.
              </p>
            </>
          )}
        </section>
        <div className="interactive-metrics" aria-live="polite">
          <div>
            <small>Repeat customers</small>
            <strong>{result.counts[3]}</strong>
          </div>
          <div>
            <small>Overall conversion</small>
            <strong>{result.conversion.toFixed(1)}%</strong>
          </div>
          <div>
            <small>{baseline ? "Change vs baseline" : "Largest drop"}</small>
            <strong>
              {baseline
                ? `${result.counts[3] - baseline.counts[3] >= 0 ? "+" : ""}${result.counts[3] - baseline.counts[3]} customers`
                : result.leak == null
                  ? "No loss yet"
                  : `${result.losses[result.leak]} people`}
            </strong>
          </div>
        </div>
        <p className="muted">
          {reach === 0
            ? "Add people reached to explore conversion."
            : result.leak == null
              ? "No customers are lost at these settings."
              : `Largest absolute drop: ${stages[result.leak]} → ${stages[result.leak + 1]}. Test each step; the largest drop is not always the best opportunity.`}
        </p>
        <p className="interaction-status" role="status">
          {announcement}
        </p>
      </Card>
      <Card>
        <h3>Turn the insight into an experiment</h3>
        <Field
          area
          label={`What will you test for ${ventureIdea(state)}?`}
          value={value.experiment || ""}
          maxLength={1200}
          onChange={(experiment) => put({ experiment })}
          help="Example: Test a clearer delivery promise with 50 visitors and compare enquiries next Friday."
        />
        <div className="actions">
          <button
            className="button secondary"
            disabled={!value.experiment?.trim()}
            onClick={() => {
              const existing = state.plan?.[6] || "";
              if (
                existing.includes(
                  `Funnel experiment: ${value.experiment.trim()}`,
                )
              ) {
                notify("This experiment is already in your Unit 6 plan");
                return;
              }
              const note = [
                existing,
                `Funnel experiment: ${value.experiment.trim()}\nModel when planned: ${reach} reached, ${result.counts[3]} repeat customers (${result.conversion.toFixed(1)}%).`,
              ]
                .filter(Boolean)
                .join("\n\n");
              if (note.length > 3000) {
                notify(
                  "Your Unit 6 plan is full. Shorten it before adding this experiment.",
                );
                return;
              }
              dispatch({
                type: "UNIT_NOTE",
                unit: 6,
                value: note,
              });
              notify("Experiment added to your Unit 6 plan");
            }}
          >
            Add experiment to my plan
          </button>
          <Link className="text-link" to="/passport">
            View Passport →
          </Link>
        </div>
      </Card>
    </>
  );
}

export function InteractiveCanvas({ value, put }) {
  const { state, notify } = useStore();
  const [active, setActive] = useState("customer"),
    [preview, setPreview] = useState(false),
    [showExample, setShowExample] = useState(null);
  const refs = useRef({}),
    prefix = useId();
  const progress = mapProgress(value),
    pitch = mapPitch(value);
  const focus = (key) => {
    setPreview(false);
    setActive(key);
    requestAnimationFrame(() => refs.current[key]?.focus());
  };
  const fillSaved = () => {
    put({
      customer: value.customer || state.labs.persona?.name || "",
      problem:
        value.problem || state.labs.persona?.pain || state.plan?.[1] || "",
      solution: value.solution || state.profile.idea || "",
      channel: value.channel || state.labs.validation?.channel || "",
    });
    notify("Added available saved details to empty boxes");
  };
  return (
    <>
      <Card className="idea-map-controls">
        <div className="split">
          <div>
            <span className="eyebrow">YOUR SIX-PART STARTUP MAP</span>
            <h3>{progress.answered}/6 answers saved</h3>
          </div>
          <span className="badge">{progress.detailed}/6 detailed drafts</span>
        </div>
        <Progress
          value={(progress.answered / 6) * 100}
          label="Idea map answers filled"
        />
        <p className="muted">
          Build the map one answer at a time. Filled boxes are drafts; verify
          your assumptions with real customers.
        </p>
        <div className="interactive-toolbar">
          <button className="button secondary" onClick={fillSaved}>
            Use my saved details
          </button>
          <button
            className="button ghost"
            disabled={!progress.next}
            onClick={() => focus(progress.next.key)}
          >
            Next gap →
          </button>
          <button
            className="button primary"
            aria-pressed={preview}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "Back to editing" : "Preview my idea"}
          </button>
          <DownloadButton
            name="venturecraft-idea-map.json"
            data={{ idea: state.profile.idea, canvas: value, pitch }}
          >
            Export map
          </DownloadButton>
        </div>
        <nav className="map-step-nav" aria-label="Idea map sections">
          {mapFields.map((field, i) => (
            <button
              key={field.key}
              aria-pressed={active === field.key && !preview}
              onClick={() => focus(field.key)}
            >
              {value[field.key]?.trim() ? "✓" : i + 1} {field.key}
            </button>
          ))}
        </nav>
      </Card>
      {preview ? (
        <Card className="map-preview">
          <span className="eyebrow">DRAFT PITCH · REVIEW YOUR ASSUMPTIONS</span>
          <h3>{ventureIdea(state)}</h3>
          <p className="map-pitch">{pitch}</p>
          <div className="actions">
            <button
              className="button secondary"
              onClick={async () => {
                try {
                  await copyText(pitch);
                  notify("Draft pitch copied");
                } catch (e) {
                  notify(e.message);
                }
              }}
            >
              Copy draft pitch
            </button>
            <Link className="text-link" to="/passport">
              See it in Passport →
            </Link>
          </div>
          <div className="worked-example-grid">
            {mapFields.map((field) => (
              <article key={field.key}>
                <strong>{field.label}</strong>
                <p className="preserve">
                  {value[field.key] || "Still to answer."}
                </p>
                <button className="text-link" onClick={() => focus(field.key)}>
                  Edit this answer →
                </button>
              </article>
            ))}
          </div>
        </Card>
      ) : (
        <div className="curriculum-grid interactive-map">
          {mapFields.map((field, i) => {
            const answer = value[field.key] || "";
            return (
              <Card
                key={field.key}
                className={
                  active === field.key ? "map-card is-active" : "map-card"
                }
              >
                <div className="split">
                  <label htmlFor={`${prefix}-${field.key}`}>
                    <span className="eyebrow">STEP {i + 1}</span>
                    <strong className="map-question">{field.label}</strong>
                  </label>
                  <span className={`badge${answer.trim() ? " green" : ""}`}>
                    {answer.trim() ? "Draft saved" : "To do"}
                  </span>
                </div>
                <p className="muted">{field.hint}</p>
                <textarea
                  id={`${prefix}-${field.key}`}
                  ref={(node) => {
                    refs.current[field.key] = node;
                  }}
                  rows={4}
                  value={answer}
                  maxLength={3000}
                  onFocus={() => setActive(field.key)}
                  onChange={(event) => put({ [field.key]: event.target.value })}
                  placeholder="Write your own answer…"
                />
                <div className="split map-field-footer">
                  <button
                    className="text-link"
                    aria-expanded={showExample === field.key}
                    onClick={() =>
                      setShowExample(
                        showExample === field.key ? null : field.key,
                      )
                    }
                  >
                    {showExample === field.key
                      ? "Hide example"
                      : "Need an example?"}
                  </button>
                  <small>{answer.length}/3000</small>
                </div>
                {showExample === field.key && (
                  <div className="example">
                    <p>{field.example}</p>
                    <button
                      className="button ghost"
                      disabled={!!answer.trim()}
                      onClick={() => put({ [field.key]: field.example })}
                    >
                      Use example in empty box
                    </button>
                    <small>
                      Replace sample claims with your actual research.
                    </small>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
