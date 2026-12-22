import { lessons, missions, modules, glossary } from "./data.js";
export const STORAGE_KEY = "venturecraft:v1";
export const initialState = () => ({
  version: 1,
  profile: { name: "", idea: "", onboarded: false },
  lessons: {},
  missions: {},
  labs: {},
  plan: {},
  wordbook: { saved: [], known: [] },
  arena: {
    pitch: ["", "", "", "", ""],
    checks: [false, false, false, false],
    coach: ["", "", "", "", ""],
    chat: [],
  },
  ledger: {},
  cohort: { name: "My founder circle", members: [], reviews: [] },
  events: [],
});
export function company(state) {
  const stats = {
    cash: 1000000,
    burn: 83333,
    revenue: 0,
    customers: 0,
    morale: 70,
    proof: 0,
    valuation: 0,
    conversion: 0,
    churn: 0,
  };
  Object.values(state.ledger).forEach((event) =>
    Object.keys(stats).forEach((key) => {
      stats[key] += Number(event[key] || 0);
    }),
  );
  stats.cash = Math.round(stats.cash);
  stats.burn = Math.max(0, stats.burn);
  stats.revenue = Math.max(0, stats.revenue);
  stats.customers = Math.max(0, stats.customers);
  stats.morale = Math.min(100, Math.max(0, stats.morale));
  stats.proof = Math.max(0, stats.proof);
  stats.valuation = Math.max(0, stats.valuation);
  stats.conversion = Math.max(0, Math.min(100, stats.conversion));
  stats.churn = Math.max(0, Math.min(100, stats.churn));
  stats.netBurn = stats.burn - stats.revenue;
  stats.runway =
    stats.cash <= 0
      ? 0
      : stats.netBurn <= 0
        ? Infinity
        : stats.cash / stats.netBurn;
  return stats;
}
export function lessonEffect(lesson, choice) {
  if (lesson.choiceEffects?.[choice]) {
    const mapping = {
      cashDelta: "cash",
      burnDelta: "burn",
      revenueDelta: "revenue",
      customersDelta: "customers",
      moraleDelta: "morale",
      evidenceDelta: "proof",
      valuationDelta: "valuation",
      conversionDelta: "conversion",
      churnDelta: "churn",
    };
    return Object.fromEntries(
      Object.entries(lesson.choiceEffects[choice])
        .filter(([key]) => mapping[key])
        .map(([key, value]) => [mapping[key], value]),
    );
  }
  const good = choice === lesson.correct;
  return {
    cash: good ? -2000 - (lesson.moduleId % 3) * 1000 : -12000,
    proof: good ? 8 : 2,
    morale: good ? 1 : -2,
    ...(good && lesson.moduleId >= 4
      ? { customers: 2, revenue: 500, valuation: 5000 }
      : {}),
  };
}
export const finishedLessons = (s) =>
  lessons.filter((l) => s.lessons[l.id]?.complete);
export const earnedBadges = (s) =>
  modules
    .filter((m) =>
      lessons
        .filter((l) => l.moduleId === m.id)
        .every((l) => s.lessons[l.id]?.complete),
    )
    .map((m) => ({ id: `module-${m.id}`, label: m.badge, icon: m.icon }))
    .concat(
      missions
        .filter((m) => s.missions[m.id]?.submitted)
        .map((m) => ({ id: m.id, label: `Mission: ${m.title}`, icon: "🏅" })),
    );
export function passportSections(s) {
  const done = (m) =>
    lessons
      .filter((l) => l.moduleId === m)
      .every((l) => s.lessons[l.id]?.complete);
  const touched = (m) =>
    lessons.some((l) => l.moduleId === m && s.lessons[l.id]);
  const mission = (m) =>
    !!s.missions[missions.find((x) => x.moduleId === m).id]?.submitted;
  const canvas = s.labs.canvas || {};
  const filled = (keys) => keys.some((k) => String(canvas[k] || "").trim());
  return [
    {
      title: "About you",
      icon: "👤",
      status: s.profile.onboarded
        ? "done"
        : s.profile.name || s.profile.idea
          ? "started"
          : "empty",
      detail: s.profile.idea || "Add your idea during setup.",
      link: "/onboarding",
    },
    {
      title: "The problem",
      icon: "🧩",
      status:
        done(1) && mission(1)
          ? "done"
          : touched(1) ||
              mission(1) ||
              filled(["problem"]) ||
              s.plan?.[1]?.trim()
            ? "started"
            : "empty",
      detail:
        canvas.problem ||
        s.missions[missions[0].id]?.evidence?.[1] ||
        "Lessons and evidence from Module 1.",
      link: "/missions/" + missions[0].id,
    },
    {
      title: "Your customer",
      icon: "🙋",
      status:
        done(2) && mission(2)
          ? "done"
          : touched(2) || mission(2) || s.labs.persona || s.plan?.[2]?.trim()
            ? "started"
            : "empty",
      detail:
        canvas.customer ||
        s.labs.persona?.name ||
        s.labs.persona?.pain ||
        s.plan?.[2] ||
        "Your researched customer group and persona.",
      link: "/labs/persona",
    },
    {
      title: "Test results",
      icon: "✅",
      status:
        done(3) && mission(3)
          ? "done"
          : touched(3) || mission(3) || s.labs.validation || s.plan?.[3]?.trim()
            ? "started"
            : "empty",
      detail:
        s.missions[missions[2].id]?.evidence?.[1] ||
        "Record actual numbers in your validation mission.",
      link: "/missions/" + missions[2].id,
    },
    {
      title: "Price & money",
      icon: "💰",
      status:
        done(5) && mission(5)
          ? "done"
          : touched(5) || mission(5) || s.labs.pricing || s.plan?.[5]?.trim()
            ? "started"
            : "empty",
      detail: s.labs.pricing
        ? `Planned price: ₹${s.labs.pricing.price ?? 12}; variable cost: ₹${s.labs.pricing.cost ?? 8} per sale. Practice assumptions, not recorded sales.`
        : "Save a price and cost plan.",
      link: "/labs/pricing",
    },
    {
      title: "What you guessed vs what was true",
      icon: "🔍",
      status:
        mission(3) && mission(9)
          ? "done"
          : Object.values(s.missions).some((m) => m.submitted)
            ? "started"
            : "empty",
      detail:
        s.missions[missions[8].id]?.reflection ||
        "Compare your assumptions with real evidence.",
      link: "/missions/" + missions[8].id,
    },
  ];
}
export const readiness = (s) =>
  Math.round(
    100 *
      ((finishedLessons(s).length / lessons.length) * 0.5 +
        (missions.filter((m) => s.missions[m.id]?.submitted).length /
          missions.length) *
          0.3 +
        (s.arena.pitch.filter((x) => x.trim()).length / 5) * 0.2),
  );
export function reducer(s, a) {
  switch (a.type) {
    case "PROFILE":
      return { ...s, profile: { ...s.profile, ...a.value } };
    case "WORD_TOGGLE": {
      if (
        !["saved", "known"].includes(a.list) ||
        !glossary.some((g) => g.term === a.term)
      )
        return s;
      const list = s.wordbook?.[a.list] || [];
      return {
        ...s,
        wordbook: {
          saved: [],
          known: [],
          ...s.wordbook,
          [a.list]: list.includes(a.term)
            ? list.filter((term) => term !== a.term)
            : [...list, a.term],
        },
      };
    }
    case "UNIT_NOTE":
      if (
        !Number.isInteger(a.unit) ||
        a.unit < 1 ||
        a.unit > modules.length ||
        typeof a.value !== "string"
      )
        return s;
      return { ...s, plan: { ...s.plan, [a.unit]: a.value.slice(0, 3000) } };
    case "LESSON": {
      const l = lessons.find((x) => x.id === a.id);
      if (!l) return s;
      const old = s.lessons[a.id] || {};
      const value = { ...old, ...a.value };
      if (
        value.complete &&
        (value.choice == null || value.quiz !== l.quizCorrect)
      )
        return s;
      return {
        ...s,
        lessons: { ...s.lessons, [a.id]: value },
        ledger:
          value.choice == null
            ? s.ledger
            : {
                ...s.ledger,
                [`lesson:${a.id}`]: lessonEffect(l, value.choice),
              },
      };
    }
    case "MISSION": {
      const m = missions.find((x) => x.id === a.id);
      if (!m) return s;
      const value = { ...(s.missions[a.id] || {}), ...a.value };
      if (
        value.submitted &&
        (!m.proof.every(
          (_, i) => (value.evidence?.[i] || "").trim().length >= 10,
        ) ||
          (value.reflection || "").trim().length < 20 ||
          !value.honest)
      )
        return s;
      const ledger = { ...s.ledger };
      if (value.submitted)
        ledger[`mission:${a.id}`] = { proof: 15, valuation: 20000, morale: 1 };
      else delete ledger[`mission:${a.id}`];
      return { ...s, missions: { ...s.missions, [a.id]: value }, ledger };
    }
    case "LAB":
      return {
        ...s,
        labs: { ...s.labs, [a.id]: { ...(s.labs[a.id] || {}), ...a.value } },
      };
    case "ARENA":
      return { ...s, arena: { ...s.arena, ...a.value } };
    case "SIMULATE": {
      if (
        s.ledger[`sim:${a.month}`] ||
        a.month !== Object.keys(s.simulation || {}).length ||
        a.month < 0 ||
        a.month > 3 ||
        !Number.isInteger(a.choice) ||
        a.choice < 0 ||
        a.choice > 2
      )
        return s;
      const stats = company(s);
      const effect = a.effect;
      const net =
        stats.burn + (effect.burn || 0) - stats.revenue - (effect.revenue || 0);
      return {
        ...s,
        ledger: {
          ...s.ledger,
          [`sim:${a.month}`]: { ...effect, cash: (effect.cash || 0) - net },
        },
        simulation: { ...(s.simulation || {}), [a.month]: a.choice },
      };
    }
    case "SIM_RESET":
      return {
        ...s,
        ledger: Object.fromEntries(
          Object.entries(s.ledger).filter(([k]) => !k.startsWith("sim:")),
        ),
        simulation: {},
      };
    case "COHORT":
      return { ...s, cohort: { ...s.cohort, ...a.value } };
    case "EVENTS":
      return { ...s, events: a.value };
    case "IMPORT":
      return validateImport(a.value);
    case "RESET":
      return initialState();
    default:
      return s;
  }
}
const text = (v, max = 20000) => (typeof v === "string" ? v.slice(0, max) : "");
const record = (v) => v && typeof v === "object" && !Array.isArray(v);
function safePlain(v, depth = 0) {
  if (depth > 12) throw Error("Progress file is too deeply nested.");
  if (v === null || typeof v === "boolean") return v;
  if (typeof v === "number") {
    if (!Number.isFinite(v) || Math.abs(v) > 1e12)
      throw Error("Invalid number in progress file.");
    return v;
  }
  if (typeof v === "string") {
    if (v.length > 1000000) throw Error("A file attachment is too large.");
    return v;
  }
  if (Array.isArray(v)) {
    if (v.length > 500) throw Error("Too many entries in progress file.");
    return v.map((x) => safePlain(x, depth + 1));
  }
  if (record(v)) {
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      if (["__proto__", "constructor", "prototype"].includes(k))
        throw Error("Invalid progress property.");
      out[k] = safePlain(val, depth + 1);
    }
    return out;
  }
  throw Error("Invalid progress format.");
}
export function validateImport(input) {
  if (
    !record(input) ||
    input.version !== 1 ||
    !record(input.profile) ||
    !record(input.lessons) ||
    !record(input.missions) ||
    !record(input.labs) ||
    !record(input.arena) ||
    !record(input.ledger) ||
    !record(input.cohort) ||
    !Array.isArray(input.events)
  )
    throw Error("Choose a VentureCraft version 1 progress JSON file.");
  const s = { ...initialState(), ...safePlain(input) };
  if (
    !record(s.wordbook) ||
    ["saved", "known"].some(
      (key) =>
        !Array.isArray(s.wordbook[key]) ||
        new Set(s.wordbook[key]).size !== s.wordbook[key].length ||
        s.wordbook[key].some((term) => !glossary.some((g) => g.term === term)),
    )
  )
    throw Error("Invalid Word Book progress.");
  if (
    !record(s.plan) ||
    Object.entries(s.plan).some(
      ([key, value]) =>
        !/^[1-9]$/.test(key) ||
        typeof value !== "string" ||
        value.length > 3000,
    )
  )
    throw Error("Invalid unit plan notes.");
  if (
    !Array.isArray(s.arena.pitch) ||
    s.arena.pitch.length !== 5 ||
    !s.arena.pitch.every((x) => typeof x === "string") ||
    !Array.isArray(s.arena.coach) ||
    s.arena.coach.length !== 5 ||
    !s.arena.coach.every((x) => typeof x === "string") ||
    !Array.isArray(s.arena.chat) ||
    !s.arena.chat.every((x) => Number.isInteger(x) && x >= 0 && x < 8) ||
    !Array.isArray(s.arena.checks) ||
    !s.arena.checks.every((x) => typeof x === "boolean") ||
    !Array.isArray(s.cohort.members) ||
    !Array.isArray(s.cohort.reviews)
  )
    throw Error("Progress has invalid practice or cohort records.");
  s.profile = {
    name: text(s.profile.name, 80),
    idea: text(s.profile.idea, 500),
    onboarded: s.profile.onboarded === true,
  };
  for (const [id, value] of Object.entries(s.lessons)) {
    const l = lessons.find((x) => x.id === id);
    if (
      !l ||
      !record(value) ||
      (value.choice != null &&
        (!Number.isInteger(value.choice) ||
          value.choice < 0 ||
          value.choice >= l.choices.length)) ||
      (value.quiz != null &&
        (!Number.isInteger(value.quiz) ||
          value.quiz < 0 ||
          value.quiz >= l.answers.length)) ||
      !Number.isInteger(value.step ?? 0) ||
      (value.step ?? 0) < 0 ||
      (value.step ?? 0) > 6 ||
      (value.complete && (value.quiz !== l.quizCorrect || value.choice == null))
    )
      throw Error("Invalid lesson progress.");
  }
  for (const [id, value] of Object.entries(s.missions)) {
    const m = missions.find((x) => x.id === id);
    if (
      !m ||
      !record(value) ||
      (value.evidence && !Array.isArray(value.evidence)) ||
      (value.evidence && !value.evidence.every((x) => typeof x === "string")) ||
      (value.attachments &&
        (!Array.isArray(value.attachments) ||
          !value.attachments.every(
            (f) =>
              record(f) &&
              typeof f.name === "string" &&
              typeof f.data === "string" &&
              /^data:(image\/(png|jpeg|webp)|application\/pdf);base64,/.test(
                f.data,
              ),
          )))
    )
      throw Error("Invalid mission evidence.");
    if (
      value.submitted &&
      (!m.proof.every(
        (_, i) => (value.evidence?.[i] || "").trim().length >= 10,
      ) ||
        text(value.reflection).trim().length < 20 ||
        !value.honest)
    )
      throw Error("Submitted missions need complete evidence.");
  }
  for (const [id, effect] of Object.entries(s.ledger)) {
    if (
      !/^(lesson:module-[1-9]-lesson-[1-3]|mission:module-[1-9]-[a-z-]+|sim:[0-3])$/.test(
        id,
      ) ||
      !record(effect) ||
      Object.entries(effect).some(
        ([key, val]) =>
          ![
            "cash",
            "burn",
            "revenue",
            "customers",
            "morale",
            "proof",
            "valuation",
            "conversion",
            "churn",
          ].includes(key) || typeof val !== "number",
      )
    )
      throw Error("Invalid company ledger.");
  }
  if (
    typeof s.cohort.name !== "string" ||
    s.cohort.members.some(
      (m) =>
        !record(m) ||
        typeof m.id !== "string" ||
        typeof m.name !== "string" ||
        typeof m.idea !== "string" ||
        !Number.isFinite(m.readiness) ||
        m.readiness < 0 ||
        m.readiness > 100,
    ) ||
    s.cohort.reviews.some(
      (r) =>
        !record(r) ||
        typeof r.id !== "string" ||
        typeof r.memberId !== "string" ||
        typeof r.feedback !== "string" ||
        typeof r.action !== "string" ||
        (r.author != null && typeof r.author !== "string") ||
        !Number.isFinite(r.rating) ||
        r.rating < 1 ||
        r.rating > 5,
    ) ||
    s.events.some(
      (e) =>
        !record(e) ||
        typeof e.id !== "string" ||
        typeof e.title !== "string" ||
        typeof e.start !== "string" ||
        !Number.isFinite(Date.parse(e.start)) ||
        !Number.isFinite(e.duration) ||
        e.duration < 5 ||
        e.duration > 240 ||
        (e.notes != null && typeof e.notes !== "string") ||
        !["scheduled", "complete"].includes(e.status),
    )
  )
    throw Error("Invalid cohort or event records.");
  const stringKeys = {
    canvas: [
      "customer",
      "problem",
      "solution",
      "channel",
      "revenue",
      "evidence",
    ],
    persona: ["name", "pain", "workaround"],
    pricing: ["product"],
    "break-even": ["product"],
    validation: ["message", "channel"],
    funnel: ["experiment"],
  };
  for (const [id, v] of Object.entries(s.labs)) {
    if (
      ![
        "pricing",
        "break-even",
        "problem-finder",
        "persona",
        "validation",
        "canvas",
        "funnel",
      ].includes(id) ||
      !record(v)
    )
      throw Error("Invalid lab data.");
    for (const key of stringKeys[id] || [])
      if (v[key] != null && typeof v[key] !== "string")
        throw Error("Invalid lab text.");
    const ranges =
      {
        pricing: {
          price: [1, 5000],
          cost: [0, 5000],
          demand: [0, 10000],
          sensitivity: [0, 100],
        },
        "break-even": {
          rent: [0, 30000],
          price: [1, 5000],
          cost: [0, 5000],
          cups: [0, 10000],
        },
        persona: { budget: [500, 20000] },
        validation: { price: [49, 1499], budget: [0, 10000] },
        funnel: { reach: [0, 10000] },
      }[id] || {};
    for (const [k, [lo, hi]] of Object.entries(ranges))
      if (v[k] != null && (!Number.isFinite(v[k]) || v[k] < lo || v[k] > hi))
        throw Error("Lab values are outside the supported range.");
    if (
      id === "problem-finder" &&
      v.names &&
      (!Array.isArray(v.names) ||
        v.names.length !== 3 ||
        v.names.some((n) => typeof n !== "string" || n.length > 120))
    )
      throw Error("Invalid problem names.");
    if (
      id === "problem-finder" &&
      v.scores &&
      (!Array.isArray(v.scores) ||
        v.scores.length !== 3 ||
        v.scores.some(
          (row) =>
            !Array.isArray(row) ||
            row.length !== 4 ||
            row.some((n) => !Number.isInteger(n) || n < 1 || n > 5),
        ))
    )
      throw Error("Invalid problem scores.");
    if (
      id === "funnel" &&
      v.rates &&
      (!Array.isArray(v.rates) ||
        v.rates.length !== 3 ||
        v.rates.some((n) => !Number.isFinite(n) || n < 0 || n > 100))
    )
      throw Error("Invalid funnel rates.");
    if (id === "funnel" && v.experiment != null && v.experiment.length > 1200)
      throw Error("Funnel experiment is too long.");
    if (
      id === "funnel" &&
      v.baseline != null &&
      (!record(v.baseline) ||
        !Number.isFinite(v.baseline.reach) ||
        v.baseline.reach < 0 ||
        v.baseline.reach > 10000 ||
        !Array.isArray(v.baseline.rates) ||
        v.baseline.rates.length !== 3 ||
        v.baseline.rates.some(
          (rate) => !Number.isFinite(rate) || rate < 0 || rate > 100,
        ))
    )
      throw Error("Invalid funnel baseline.");
    if (
      id === "persona" &&
      v.tags &&
      (!Array.isArray(v.tags) || v.tags.some((t) => typeof t !== "string"))
    )
      throw Error("Invalid persona tags.");
  }
  if (
    s.simulation != null &&
    (!record(s.simulation) ||
      Object.entries(s.simulation).some(
        ([k, v]) =>
          !["0", "1", "2", "3"].includes(k) ||
          !Number.isInteger(v) ||
          v < 0 ||
          v > 2,
      ))
  )
    throw Error("Invalid simulator history.");
  return s;
}
export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const lakh = (n) =>
  `${n < 0 ? "-" : ""}₹${(Math.abs(n) / 100000).toFixed(2)}L`;
export function encodeShare(value) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function decodeShare(value) {
  if (!value || value.length > 12000)
    throw Error("This share link is invalid or too long.");
  try {
    return JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(
          atob(value.replaceAll("-", "+").replaceAll("_", "/")),
          (c) => c.charCodeAt(0),
        ),
      ),
    );
  } catch {
    throw Error("This share link is invalid.");
  }
}
