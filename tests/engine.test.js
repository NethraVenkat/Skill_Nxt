import { test } from "node:test";
import assert from "node:assert/strict";
import {
  company,
  decodeShare,
  earnedBadges,
  encodeShare,
  finishedLessons,
  initialState,
  passportSections,
  readiness,
  reducer,
  validateImport,
} from "../src/engine.js";
import { lessons, missions, modules } from "../src/data.js";
import originals from "../src/original-lessons.js";
import { readFileSync } from "node:fs";
import {
  priceModel,
  breakEvenModel,
  unitGuides,
  labGuides,
  labSummaries,
  glossaryExamples,
} from "../src/venture.js";
import { labLinks, glossary } from "../src/data.js";
import {
  funnelModel,
  mapProgress,
  mapPitch,
  wordQuestion,
} from "../src/interactive.js";

test("every lesson choice and quiz completion flow keeps one ledger event and valid saved progress", () => {
  for (const lesson of lessons) {
    let state = initialState();
    lesson.choices.forEach((_, choice) => {
      state = reducer(state, {
        type: "LESSON",
        id: lesson.id,
        value: { choice },
      });
      assert.equal(Object.keys(state.ledger).length, 1);
      assert.deepEqual(
        company(
          reducer(state, { type: "LESSON", id: lesson.id, value: { choice } }),
        ),
        company(state),
      );
      assert.ok(
        Object.values(company(state)).every(
          (n) => typeof n === "number" && !Number.isNaN(n),
        ),
      );
    });
    for (let quiz = 0; quiz < lesson.answers.length; quiz++) {
      const attempt = reducer(state, {
        type: "LESSON",
        id: lesson.id,
        value: { quiz, step: 6, complete: true },
      });
      assert.equal(
        !!attempt.lessons[lesson.id]?.complete,
        quiz === lesson.quizCorrect,
      );
    }
    const completed = complete(state, lesson);
    assert.equal(
      validateImport(JSON.parse(JSON.stringify(completed))).lessons[lesson.id]
        .complete,
      true,
    );
  }
  const finished = lessons.reduce(complete, initialState());
  assert.equal(finishedLessons(finished).length, 27);
  assert.equal(earnedBadges(finished).length, 9);
});
test("all nine mission submit and edit buttons have valid reversible state transitions", () => {
  for (const mission of missions) {
    const submitted = submit(initialState(), mission);
    assert.equal(submitted.missions[mission.id].submitted, true);
    assert.equal(
      validateImport(JSON.parse(JSON.stringify(submitted))).missions[mission.id]
        .submitted,
      true,
    );
    assert.deepEqual(company(submit(submitted, mission)), company(submitted));
    const edited = reducer(submitted, {
      type: "MISSION",
      id: mission.id,
      value: { submitted: false },
    });
    assert.equal(edited.ledger[`mission:${mission.id}`], undefined);
    assert.equal(
      edited.missions[mission.id].evidence.length,
      mission.proof.length,
    );
  }
});

test("interactive funnel uses actual stage counts and compares percentage-point experiments", () => {
  const result = funnelModel();
  assert.deepEqual(result.counts, [1000, 200, 80, 24]);
  assert.deepEqual(result.losses, [800, 120, 56]);
  assert.deepEqual(result.opportunities, [12, 6, 8]);
  assert.equal(result.conversion, 2.4);
  assert.equal(result.leak, 0);
  assert.equal(funnelModel({ reach: 0 }).leak, null);
  assert.equal(funnelModel({ rates: [100, 100, 100] }).leak, null);
  assert.deepEqual(funnelModel({ rates: [0, 40, 30] }).counts, [1000, 0, 0, 0]);
});
test("funnel baselines and experiment notes roundtrip with strict validation", () => {
  const s = reducer(initialState(), {
    type: "LAB",
    id: "funnel",
    value: {
      reach: 500,
      rates: [30, 25, 40],
      baseline: { reach: 1000, rates: [20, 40, 30] },
      experiment: "Test a clearer delivery promise.",
    },
  });
  const restored = validateImport(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored.labs.funnel, s.labs.funnel);
  assert.equal(company(restored).cash, 1000000);
  assert.throws(() =>
    validateImport({
      ...s,
      labs: { funnel: { baseline: { reach: 500, rates: [101, 25, 40] } } },
    }),
  );
  assert.throws(() =>
    validateImport({ ...s, labs: { funnel: { experiment: 42 } } }),
  );
});
test("Word Book bookmarks and understood words persist without awarding course progress", () => {
  let s = reducer(initialState(), {
    type: "WORD_TOGGLE",
    list: "saved",
    term: "Runway",
  });
  s = reducer(s, { type: "WORD_TOGGLE", list: "known", term: "Cash" });
  assert.deepEqual(validateImport(JSON.parse(JSON.stringify(s))).wordbook, {
    saved: ["Runway"],
    known: ["Cash"],
  });
  assert.equal(readiness(s), 0);
  assert.equal(company(s).cash, 1000000);
  assert.deepEqual(
    reducer(s, { type: "WORD_TOGGLE", list: "saved", term: "Runway" }).wordbook
      .saved,
    [],
  );
  assert.equal(
    reducer(s, {
      type: "WORD_TOGGLE",
      list: "saved",
      term: "Not a glossary word",
    }),
    s,
  );
  const legacy = initialState();
  delete legacy.wordbook;
  assert.deepEqual(validateImport(legacy).wordbook, { saved: [], known: [] });
  assert.throws(() =>
    validateImport({ ...s, wordbook: { saved: ["Cash", "Cash"], known: [] } }),
  );
  assert.throws(() =>
    validateImport({ ...s, wordbook: { saved: [], known: ["Unknown"] } }),
  );
});
test("guided map reports actual missing answers and quizzes have one unambiguous correct option", () => {
  assert.equal(mapProgress({ customer: "  " }).answered, 0);
  assert.equal(
    mapProgress({ customer: "Hostel students" }).next.key,
    "problem",
  );
  assert.match(mapPitch({ customer: "Parents" }), /Parents.*\[problem\]/);
  glossary.forEach((word, i) => {
    const q = wordQuestion(word.term, i);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options.map((x) => x.term)).size, 4);
    assert.equal(q.options.filter((x) => x.term === word.term).length, 1);
  });
});

test("startup unit drafts persist, migrate old saves, and never create company rewards", () => {
  const start = initialState();
  const drafted = reducer(start, {
    type: "UNIT_NOTE",
    unit: 2,
    value: "Parents seeking weekend maths lessons.",
  });
  assert.equal(
    validateImport(JSON.parse(JSON.stringify(drafted))).plan[2],
    drafted.plan[2],
  );
  assert.deepEqual(company(drafted), company(start));
  assert.equal(
    passportSections(drafted).find((s) => s.title === "Your customer").status,
    "started",
  );
  assert.equal(finishedLessons(drafted).length, 0);
  const legacy = initialState();
  delete legacy.plan;
  assert.deepEqual(validateImport(legacy).plan, {});
  assert.throws(() =>
    validateImport({ ...start, plan: { 10: "Unknown unit" } }),
  );
  assert.throws(() => validateImport({ ...start, plan: { 1: 42 } }));
});
test("custom product models include variable costs, zero demand, and impossible break-even", () => {
  assert.deepEqual(priceModel({ price: 20, cost: 8 }), {
    units: 80,
    revenue: 1600,
    costs: 640,
    contribution: 960,
  });
  assert.equal(
    priceModel({ price: 200, cost: 60, demand: 1000, sensitivity: 2 })
      .contribution,
    84000,
  );
  assert.equal(priceModel({ price: 500 }).units, 0);
  assert.equal(breakEvenModel().target, 43);
  assert.equal(breakEvenModel({ price: 7, cost: 8 }).target, Infinity);
  assert.equal(
    breakEvenModel({ price: 100, cost: 60, rent: 12000, units: 10 }).profit,
    0,
  );
});
test("custom lab inputs survive backup and appear as assumptions in the passport", () => {
  let s = reducer(initialState(), {
    type: "LAB",
    id: "pricing",
    value: {
      product: "Meal box",
      price: 100,
      cost: 60,
      demand: 1000,
      sensitivity: 2,
    },
  });
  s = reducer(s, {
    type: "LAB",
    id: "problem-finder",
    value: { names: ["Long queue", "Cold food", "Late delivery"] },
  });
  s = reducer(s, {
    type: "LAB",
    id: "persona",
    value: { name: "Office workers", pain: "Only 20 minutes for lunch" },
  });
  const restored = validateImport(JSON.parse(JSON.stringify(s)));
  assert.match(
    labSummaries(restored).find((l) => l.id === "pricing").detail,
    /Meal box.*₹100.*₹60/,
  );
  assert.match(
    labSummaries(restored).find((l) => l.id === "problem-finder").detail,
    /Cold food/,
  );
  assert.equal(company(restored).cash, 1000000);
  assert.throws(() =>
    validateImport({ ...s, labs: { pricing: { cost: -1 } } }),
  );
  assert.throws(() =>
    validateImport({
      ...s,
      labs: { "problem-finder": { names: ["Only one"] } },
    }),
  );
});
test("every unit, lab, and glossary term has additional worked examples", () => {
  assert.equal(unitGuides.length, modules.length);
  for (const m of modules) {
    const guide = unitGuides.find((g) => g.id === m.id);
    assert.ok(guide.output);
    assert.ok(guide.prompt);
    assert.ok(guide.examples.length >= 2);
    assert.ok(labLinks.some((l) => l[0] === guide.lab));
  }
  for (const [id] of labLinks) assert.ok(labGuides[id].examples.length >= 2);
  for (const term of glossary) assert.ok(glossaryExamples[term.term]);
});
const complete = (s, l) =>
  reducer(s, {
    type: "LESSON",
    id: l.id,
    value: { choice: l.correct, quiz: l.quizCorrect, step: 6, complete: true },
  });
const submit = (s, m) =>
  reducer(s, {
    type: "MISSION",
    id: m.id,
    value: {
      evidence: m.proof.map((p) => "Real evidence: " + p),
      reflection: "We learned that actual customers value reliable delivery.",
      honest: true,
      submitted: true,
    },
  });
test("all nine modules have three complete lessons and a real mission", () => {
  assert.equal(lessons.length, 27);
  assert.equal(missions.length, 9);
  for (const m of modules) {
    assert.equal(lessons.filter((l) => l.moduleId === m.id).length, 3);
    for (const l of lessons.filter((l) => l.moduleId === m.id)) {
      assert.ok(l.choices[l.correct]);
      assert.ok(l.answers[l.quizCorrect]);
      assert.ok(l.proof.length >= 3);
      assert.ok(l.task);
    }
  }
});
test("decisions update shared company once and changes replace the original event", () => {
  let s = initialState();
  const l = lessons[0];
  s = reducer(s, { type: "LESSON", id: l.id, value: { choice: l.correct } });
  const goodCash = company(s).cash;
  assert.ok(goodCash < 1000000);
  assert.equal(goodCash, 995000);
  assert.equal(company(s).proof, 12);
  s = reducer(s, { type: "LESSON", id: l.id, value: { choice: l.correct } });
  assert.equal(company(s).cash, goodCash);
  s = reducer(s, { type: "LESSON", id: l.id, value: { choice: 0 } });
  assert.equal(company(s).cash, 880000);
  assert.equal(company(s).burn, 93333);
  assert.equal(Object.keys(s.ledger).length, 1);
});
test("completion requires a choice and correct quiz; module badge is derived", () => {
  let s = initialState();
  s = reducer(s, {
    type: "LESSON",
    id: lessons[0].id,
    value: { complete: true },
  });
  assert.equal(finishedLessons(s).length, 0);
  for (const l of lessons.slice(0, 3)) s = complete(s, l);
  assert.equal(finishedLessons(s).length, 3);
  assert.equal(earnedBadges(s).length, 1);
  assert.equal(earnedBadges(s)[0].id, "module-1");
});
test("missions require evidence; reward is idempotent and is removed while editing", () => {
  let s = initialState();
  const m = missions[0];
  s = reducer(s, { type: "MISSION", id: m.id, value: { submitted: true } });
  assert.equal(s.missions[m.id], undefined);
  s = submit(s, m);
  assert.equal(company(s).proof, 15);
  s = submit(s, m);
  assert.equal(company(s).proof, 15);
  s = reducer(s, { type: "MISSION", id: m.id, value: { submitted: false } });
  assert.equal(company(s).proof, 0);
  assert.equal(earnedBadges(s).length, 0);
});
test("passport and demo readiness reflect actual saved work", () => {
  let s = initialState();
  assert.equal(readiness(s), 0);
  assert.ok(passportSections(s).every((x) => x.status === "empty"));
  s = reducer(s, {
    type: "PROFILE",
    value: { name: "Riya", idea: "Laundry", onboarded: true },
  });
  for (const l of lessons) s = complete(s, l);
  for (const m of missions) s = submit(s, m);
  s = reducer(s, {
    type: "ARENA",
    value: {
      pitch: [
        "Students",
        "Late laundry",
        "8 paid",
        "Reliable pickup",
        "A pilot",
      ],
    },
  });
  assert.equal(finishedLessons(s).length, 27);
  assert.equal(earnedBadges(s).length, 18);
  assert.ok(passportSections(s).every((x) => x.status === "done"));
  assert.equal(readiness(s), 100);
});
test("simulator charges monthly net outflow and prevents double applying a month", () => {
  let s = initialState();
  s = reducer(s, {
    type: "SIMULATE",
    month: 0,
    choice: 0,
    effect: { cash: -5000, customers: 8, revenue: 4000 },
  });
  assert.equal(company(s).cash, 915667);
  assert.equal(company(s).customers, 8);
  const again = reducer(s, {
    type: "SIMULATE",
    month: 0,
    choice: 0,
    effect: { cash: -5000 },
  });
  assert.deepEqual(again, s);
  assert.deepEqual(
    reducer(s, { type: "SIMULATE", month: 3, choice: 0, effect: {} }),
    s,
  );
  s = complete(s, lessons[0]);
  s = reducer(s, { type: "SIM_RESET" });
  assert.equal(company(s).customers, 0);
  assert.equal(
    company(s).cash,
    company(complete(initialState(), lessons[0])).cash,
  );
  assert.ok(s.lessons[lessons[0].id].complete);
});
test("runway accounts for income and handles positive cashflow and bankruptcy", () => {
  const s = initialState();
  s.ledger.example = { revenue: 100000 };
  assert.equal(company(s).runway, Infinity);
  s.ledger.example.cash = -1100000;
  assert.equal(company(s).runway, 0);
});
test("saved progress survives JSON roundtrip; malformed files are rejected", () => {
  let s = complete(initialState(), lessons[0]);
  s = submit(s, missions[0]);
  s = reducer(s, {
    type: "LAB",
    id: "persona",
    value: { tags: ["hostel resident"], budget: 3500 },
  });
  const restored = validateImport(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored, s);
  assert.deepEqual(company(restored), company(s));
  assert.throws(() => validateImport({ version: 2 }));
  assert.throws(() =>
    validateImport({ ...s, arena: { ...s.arena, pitch: [4] } }),
  );
  assert.throws(() =>
    validateImport({ ...s, labs: { "problem-finder": { scores: [1, 2, 3] } } }),
  );
  assert.throws(() =>
    validateImport({
      ...s,
      events: [{ id: "1", title: "test", start: "wrong", status: "scheduled" }],
    }),
  );
});
test("share links roundtrip Unicode without exposing evidence", () => {
  const card = {
    kind: "venturecraft-member",
    name: "Riyā 🌱",
    idea: "Chai ₹15",
  };
  assert.deepEqual(decodeShare(encodeShare(card)), card);
  assert.throws(() => decodeShare("%%%"));
  assert.throws(() => decodeShare("x".repeat(13000)));
});
test("partial modules and completed missions appear as started in passport", () => {
  let s = initialState();
  s = submit(s, missions[0]);
  assert.equal(passportSections(s)[1].status, "started");
  s = reducer(s, { type: "LESSON", id: lessons[3].id, value: { step: 1 } });
  assert.equal(passportSections(s)[2].status, "started");
});
test("pitch checklist remains valid after selecting a later item first", () => {
  const s = initialState();
  s.arena.checks[3] = true;
  const restored = validateImport(JSON.parse(JSON.stringify(s)));
  assert.deepEqual(restored.arena.checks, [false, false, false, true]);
});

test("existing lessons preserve the original wording, option order, and effects", () => {
  assert.equal(originals.length, 9);
  for (const original of originals) {
    const lesson = lessons.find((l) => l.id === original.id);
    const [story, decision, , insight, quiz, mission, summary] = original.steps;
    assert.equal(lesson.story, story.text);
    assert.equal(lesson.description, original.tagline);
    assert.deepEqual(
      lesson.choices,
      decision.options.map((x) => x.label),
    );
    assert.deepEqual(
      lesson.choiceFeedback,
      decision.options.map((x) => x.feedback),
    );
    assert.deepEqual(
      lesson.choiceEffects,
      decision.options.map((x) => x.effects),
    );
    assert.equal(lesson.insight, insight.text);
    assert.deepEqual(
      lesson.answers,
      quiz.options.map((x) => x.label),
    );
    assert.deepEqual(lesson.proof, mission.proof);
    assert.equal(lesson.remember, summary.remember);
    assert.deepEqual(lesson.learned, summary.learned);
  }
});
test("original scene artwork and fonts are present as valid local assets", () => {
  for (const name of [
    "observatory",
    "studio",
    "laboratory",
    "arena",
    "validation",
    "auction",
    "nova",
  ]) {
    const bytes = readFileSync(
      new URL(`../public/art/${name}.webp`, import.meta.url),
    );
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    assert.ok(bytes.length > 1000);
  }
  for (const name of ["bricolage-grotesque", "plus-jakarta-sans"]) {
    const bytes = readFileSync(
      new URL(`../public/fonts/${name}.woff2`, import.meta.url),
    );
    assert.equal(bytes.toString("ascii", 0, 4), "wOF2");
  }
});
