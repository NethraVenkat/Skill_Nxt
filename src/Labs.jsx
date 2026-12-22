import React from "react";
import { Link, useParams } from "react-router-dom";
import { useStore } from "./store.jsx";
import { labLinks } from "./data.js";
import { money } from "./engine.js";
import {
  labGuides,
  priceModel,
  breakEvenModel,
  ventureIdea,
} from "./venture.js";
import { WorkedExamples } from "./LearningSupport.jsx";
import {
  InteractiveCanvas as Canvas,
  InteractiveFunnel as Funnel,
} from "./InteractiveLabs.jsx";
import {
  Card,
  Field,
  Missing,
  Nova,
  PageTitle,
  Progress,
  Slider,
  Tabs,
  Term,
} from "./ui.jsx";
export default function Labs() {
  const { id } = useParams();
  const { state, dispatch, notify } = useStore();
  const item = labLinks.find((x) => x[0] === id);
  if (!item) return <Missing />;
  const saved = state.labs[id] || {};
  const put = (value) => dispatch({ type: "LAB", id, value });
  return (
    <>
      <Tabs items={labLinks} prefix="/labs" />
      <PageTitle
        eyebrow={
          id === "pricing" || id === "break-even"
            ? "LAB · PLAY WITH NUMBERS"
            : "LAB · PLAY WITH IDEAS"
        }
        title={
          id === "pricing"
            ? "Price Lab ☕"
            : id === "break-even"
              ? "Break-even Lab ⚖️"
              : `${item[1]} ${item[2]}`
        }
        action={
          id === "pricing" ? (
            <Link className="text-link" to="/labs/break-even">
              Next lab: Break-even →
            </Link>
          ) : undefined
        }
      >
        {id === "pricing"
          ? "Test prices, costs, and demand for your own product. Start with the worked chai example, then enter your assumptions."
          : id === "break-even"
            ? "How many sales cover your variable and fixed costs? Adjust the inputs for your startup."
            : id === "canvas"
              ? "Your whole idea on one page. Fill the 6 boxes in a few words each — the map tells you which parts are still weak."
              : id === "funnel"
                ? "Customers drop off at every step, like water leaking from a pipe. Find the biggest leak and fix it first."
                : id === "persona"
                  ? "Picture ONE real type of customer. Tap the words that describe them and set their budget."
                  : ""}
      </PageTitle>
      <div className="lab-purpose example">
        <span className="eyebrow">
          UNIT {labGuides[id].unit} · {labGuides[id].title}
        </span>
        <p>
          <strong>For {ventureIdea(state)}:</strong> {labGuides[id].output}
        </p>
        <Link className="text-link" to="/curriculum">
          Related unit & my plan →
        </Link>
      </div>
      {id === "pricing" && <Price value={saved} put={put} />}{" "}
      {id === "break-even" && <BreakEven value={saved} put={put} />}{" "}
      {id === "problem-finder" && <Problems value={saved} put={put} />}{" "}
      {id === "persona" && <Persona value={saved} put={put} />}{" "}
      {id === "validation" && <Validation value={saved} put={put} />}{" "}
      {id === "canvas" && <Canvas value={saved} put={put} />}{" "}
      {id === "funnel" && <Funnel value={saved} put={put} />}
      <WorkedExamples examples={labGuides[id].examples} />
    </>
  );
}
export function EmbeddedLab({ id }) {
  const { state, dispatch } = useStore();
  const value = state.labs[id] || {};
  const put = (value) => dispatch({ type: "LAB", id, value });
  if (id === "problem-finder") return <Problems value={value} put={put} />;
  if (id === "persona") return <Persona value={value} put={put} />;
  if (id === "validation") return <Validation value={value} put={put} />;
  return null;
}
function Price({ value, put }) {
  const price = value.price ?? 12;
  const unitCost = value.cost ?? 8;
  const {
    units: cups,
    revenue,
    costs: cost,
    contribution: profit,
  } = priceModel({
    price,
    cost: unitCost,
    demand: value.demand ?? 240,
    sensitivity: value.sensitivity ?? 8,
  });
  return (
    <>
      <Nova>
        Start with the chai example, or enter your own product and cost. Revenue
        minus variable costs is contribution; subtract fixed costs to find total
        profit.
      </Nova>
      <Card className="price-playground">
        <Field
          label="Product or service you are testing"
          value={value.product ?? "Chai cup"}
          maxLength={120}
          onChange={(product) => put({ product })}
        />
        <Slider
          label="Variable cost per sale"
          value={unitCost}
          min={0}
          max={5000}
          format={money}
          onChange={(cost) => put({ cost })}
        />
        <Slider
          label={`Price per ${value.product || "chai cup"}`}
          value={price}
          min={1}
          max={Math.min(5000, Math.max(30, price, unitCost * 3))}
          onChange={(price) => put({ price })}
          format={money}
        />
        <details className="model-assumptions">
          <summary>Adjust demand assumptions for my idea</summary>
          <Slider
            label="Potential daily demand at zero price"
            value={value.demand ?? 240}
            min={0}
            max={10000}
            onChange={(demand) => put({ demand })}
          />
          <Slider
            label="Sales lost for each ₹1 price increase"
            value={value.sensitivity ?? 8}
            min={0}
            max={100}
            step={0.1}
            onChange={(sensitivity) => put({ sensitivity })}
          />
          <p className="muted">
            A simple linear practice model, not a sales forecast. Enter
            assumptions from research and compare them with real results.
          </p>
        </details>
        <div className="split price-scale">
          <small>Cheap</small>
          <small>Costly</small>
        </div>
        <div className="price-results">
          {[
            ["Sales per day (model)", cups, null],
            ["Money in", money(revenue), "Revenue"],
            ["Costs", money(cost), "Cost"],
            ["Contribution before fixed costs", money(profit), null],
          ].map(([label, result, term]) => (
            <div key={label}>
              {term ? <Term term={term}>{label}</Term> : <span>{label}</span>}
              <strong>{result}</strong>
            </div>
          ))}
        </div>
        <div
          className={`feedback ${profit < 0 ? "learn" : "good"}`}
          role="status"
        >
          {price < unitCost
            ? "You are selling below the cost of making each cup."
            : cups === 0
              ? "No sales at these demand assumptions. Test a lower price or review the demand model."
              : `Each sale contributes ${money(price - unitCost)}. Compare total contribution at different prices, then include fixed costs.`}
        </div>
        <div className="example">
          <strong>How it works</strong>
          <p>
            Revenue = price × sales. Variable costs = {money(unitCost)} × sales.
            Contribution = revenue − variable costs. Use Break-even Lab to
            include fixed costs.
          </p>
        </div>
      </Card>
      <div className="price-remember">
        <span className="eyebrow">Remember this</span>
        <p>
          The best price is not the cheapest or the costliest — it’s the one
          that leaves enough contribution to cover fixed costs and earn profit.
        </p>
      </div>
    </>
  );
}
function BreakEven({ value, put }) {
  const rent = value.rent ?? 9000,
    price = value.price ?? 15,
    cups = value.cups ?? 40;
  const unitCost = value.cost ?? 8;
  const { margin, target, profit } = breakEvenModel({
    price,
    cost: unitCost,
    rent,
    units: cups,
  });
  return (
    <>
      <Nova>
        <Term>Break-even</Term> means money in equals money out. Every cup must
        contribute enough to help cover rent.
      </Nova>
      <div className="lab-layout">
        <Card>
          <Field
            label="Product or service"
            value={value.product ?? "Chai cup"}
            maxLength={120}
            onChange={(product) => put({ product })}
          />
          <Slider
            label="Variable cost per sale"
            value={unitCost}
            min={0}
            max={5000}
            format={money}
            onChange={(cost) => put({ cost })}
          />
          <Slider
            label="Shop rent per month"
            value={rent}
            min={0}
            max={30000}
            step={500}
            format={money}
            onChange={(rent) => put({ rent })}
          />
          <Slider
            label="Price per sale"
            value={price}
            min={1}
            max={Math.min(5000, Math.max(40, price, unitCost * 3))}
            format={money}
            onChange={(price) => put({ price })}
          />
          <Slider
            label="Sales each day"
            value={cups}
            min={0}
            max={10000}
            onChange={(cups) => put({ cups })}
          />
          <p className="muted">
            Each sale costs {money(unitCost)} to deliver. This model assumes 30
            days per month.
          </p>
        </Card>
        <Card>
          <span className="eyebrow">DAILY BREAK-EVEN TARGET</span>
          <strong className="big-number">
            {Number.isFinite(target) ? target : "Not possible"}
          </strong>
          <p>
            {margin > 0
              ? `Each sale contributes ${money(margin)} toward fixed costs.`
              : `Raise the price above ${money(unitCost)} to make a positive contribution.`}
          </p>
          <Progress
            value={
              Number.isFinite(target)
                ? target === 0
                  ? 100
                  : (cups / target) * 100
                : 0
            }
            label="Break-even progress"
          />
          <h3 className={profit >= 0 ? "success-text" : "error-text"}>
            {profit >= 0 ? "Profit" : "Loss"} this month:{" "}
            {money(Math.abs(profit))}
          </h3>
          <p className="muted">
            {profit >= 0
              ? "You are covering your costs."
              : "Try more sales, a higher price, or cheaper rent."}
          </p>
        </Card>
      </div>
    </>
  );
}
const problemNames = [
  "Late laundry pickup",
  "No clean clothes before class",
  "Hard to find a trusted service",
];
const scoringLabels = [
  "⏰ How often does it happen?",
  "😣 How much does it hurt?",
  "💰 Would people pay to fix it?",
  "🛠️ How hard is it to fix today?",
];
function Problems({ value, put }) {
  const names = value.names || problemNames;
  const scores = value.scores || [
    [4, 5, 4, 3],
    [3, 5, 4, 4],
    [5, 3, 3, 2],
  ];
  const ranking = names
    .map((name, i) => ({ name, total: scores[i].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total);
  return (
    <>
      <Nova>
        Score each question from 1 to 5. Higher means more frequent, more
        painful, more willingness to pay, or harder to fix today.
      </Nova>
      <div className="three-grid">
        {names.map((name, i) => (
          <Card key={i}>
            <Field
              label={`Problem ${i + 1}`}
              value={name}
              maxLength={120}
              onChange={(name) => {
                const next = [...names];
                next[i] = name;
                put({ names: next });
              }}
            />
            {scoringLabels.map((label, j) => (
              <Slider
                key={label}
                label={label}
                value={scores[i][j]}
                min={1}
                max={5}
                onChange={(v) => {
                  const next = scores.map((row) => [...row]);
                  next[i][j] = v;
                  put({ scores: next });
                }}
              />
            ))}
            <span className="badge">
              Total: {scores[i].reduce((a, b) => a + b, 0)}/20
            </span>
          </Card>
        ))}
      </div>
      <Card>
        <span className="eyebrow">THE WINNER</span>
        <h3>🏆 {ranking[0].name}</h3>
        {ranking.map((r, i) => (
          <div className="ranking" key={i}>
            <span>
              {i + 1}. {r.name}
            </span>
            <strong>{r.total}</strong>
          </div>
        ))}
        <p className="muted">
          A score helps compare assumptions. Verify the winner with real
          customer conversations.
        </p>
        <button
          className="button ghost"
          onClick={() =>
            put({
              names: problemNames,
              scores: [
                [4, 5, 4, 3],
                [3, 5, 4, 4],
                [5, 3, 3, 2],
              ],
            })
          }
        >
          Reset scores
        </button>
      </Card>
    </>
  );
}
const personaTags = [
  "college student",
  "hostel resident",
  "working professional",
  "busy parent",
  "tight budget",
  "wants things on time",
  "good with phones",
  "always on the move",
];
function Persona({ value, put }) {
  const tags = value.tags || [
    "college student",
    "hostel resident",
    "wants things on time",
  ];
  const budget = value.budget ?? 3000;
  const title = tags.includes("hostel resident")
    ? "Hostel student"
    : tags.includes("working professional")
      ? "Working professional"
      : tags.includes("busy parent")
        ? "Busy parent"
        : "Your customer";
  return (
    <>
      <Nova>
        A <Term>persona</Term> is a picture of one type of customer. Add details
        from research, rather than guessing from their age.
      </Nova>
      <div className="lab-layout">
        <Card>
          <h3>Make a customer card</h3>
          <Field
            label="Your customer group"
            value={value.name ?? title}
            maxLength={120}
            onChange={(name) => put({ name })}
          />
          <p className="muted">Tap to describe your customer:</p>
          <div className="tag-options">
            {personaTags.map((t) => (
              <button
                key={t}
                className={`tag ${tags.includes(t) ? "selected" : ""}`}
                aria-pressed={tags.includes(t)}
                onClick={() =>
                  put({
                    tags: tags.includes(t)
                      ? tags.filter((x) => x !== t)
                      : [...tags, t],
                  })
                }
              >
                {t}
              </button>
            ))}
          </div>
          <Slider
            label="Money they can spend each month"
            min={500}
            max={20000}
            step={500}
            value={budget}
            format={money}
            onChange={(budget) => put({ budget })}
          />
          <Field
            label="Their exact painful moment"
            value={value.pain ?? "No clean uniform before class"}
            onChange={(pain) => put({ pain })}
          />
          <Field
            label="What they do today"
            value={value.workaround ?? "Borrow clothes or wash by hand"}
            onChange={(workaround) => put({ workaround })}
          />
        </Card>
        <Card className="persona-card">
          <span className="persona-portrait">🧑‍🎓</span>
          <span className="eyebrow">YOUR CUSTOMER CARD</span>
          <h3>{value.name || title}</h3>
          <p>{tags.join(" · ") || "Select a few characteristics."}</p>
          <strong>Monthly budget: {money(budget)}</strong>
          <p>⏰ Ouch moment: {value.pain ?? "No clean uniform before class"}</p>
          <p>
            🔧 Today’s workaround:{" "}
            {value.workaround ?? "Borrow clothes or wash by hand"}
          </p>
        </Card>
      </div>
    </>
  );
}
export function validationModel({
  price = 299,
  budget = 5000,
  message = "Reliable laundry pickup for hostel students.",
  channel = "Campus WhatsApp",
}) {
  const quality = message.trim().split(/\s+/).length >= 5 ? 1 : 0.5;
  const reach = Math.round(
    (budget / 20 + 30) *
      ({
        "Campus WhatsApp": 1,
        Instagram: 0.8,
        Referral: 1.2,
        "Local poster": 0.65,
      }[channel] || 1),
  );
  const signups = Math.round(reach * 0.28 * quality);
  const paid = Math.min(
    signups,
    Math.max(0, Math.round(signups * Math.max(0.01, 0.4 - price / 1400))),
  );
  return { reach, signups, paid };
}
function Validation({ value, put }) {
  const { state } = useStore();
  const plan = {
    message:
      value.message ??
      (state.profile.idea || "Reliable laundry pickup for hostel students."),
    price: value.price ?? 299,
    channel: value.channel ?? "Campus WhatsApp",
    budget: value.budget ?? 5000,
  };
  const result = validationModel(plan);
  return (
    <>
      <Nova>
        Plan a tiny test. Change your message, price, channel, and budget. These
        predictions help you explore; real payments must be measured separately.
      </Nova>
      <div className="lab-layout">
        <Card>
          <Field
            label="Your one-line offer"
            value={plan.message}
            maxLength={300}
            onChange={(message) => put({ message })}
          />
          <Slider
            label="Price you ask for"
            value={plan.price}
            min={49}
            max={1499}
            step={10}
            format={money}
            onChange={(price) => put({ price })}
          />
          <label className="select-label">
            Where you will share it
            <select
              value={plan.channel}
              onChange={(e) => put({ channel: e.target.value })}
            >
              {["Campus WhatsApp", "Instagram", "Referral", "Local poster"].map(
                (x) => (
                  <option key={x}>{x}</option>
                ),
              )}
            </select>
          </label>
          <Slider
            label="Money spent on the test"
            value={plan.budget}
            min={0}
            max={10000}
            step={250}
            format={money}
            onChange={(budget) => put({ budget })}
          />
          <button
            className="button ghost"
            onClick={() =>
              put({
                message:
                  state.profile.idea ||
                  "Reliable laundry pickup for hostel students.",
                price: 299,
                channel: "Campus WhatsApp",
                budget: 5000,
              })
            }
          >
            Reset test
          </button>
        </Card>
        <Card>
          <span className="eyebrow">PRACTICE PREDICTION</span>
          <h3>
            {result.paid >= 10
              ? "🎉 A promising signal"
              : "🧪 Keep testing your offer"}
          </h3>
          <div className="result-stack">
            <p>
              👀 People reached <strong>{result.reach}</strong>
            </p>
            <p>
              🙋 Sign-ups <strong>{result.signups}</strong>
            </p>
            <p>
              💰 People who pay <strong>{result.paid}</strong>
            </p>
          </div>
          <p className="muted">
            Sign-ups are easy. Actual payments and repeat use are stronger
            evidence.
          </p>
        </Card>
      </div>
    </>
  );
}
