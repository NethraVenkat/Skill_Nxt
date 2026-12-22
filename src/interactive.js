import { glossary } from "./data.js";

export function funnelModel({ reach = 1000, rates = [20, 40, 30] } = {}) {
  const counts = [reach];
  rates.forEach((rate) =>
    counts.push(Math.round((counts.at(-1) * rate) / 100)),
  );
  const losses = counts.slice(0, 3).map((n, i) => n - counts[i + 1]);
  const maxLoss = Math.max(...losses);
  const opportunities = rates.map((rate, i) => {
    const improved = [...rates];
    improved[i] = Math.min(100, rate + 10);
    let count = reach;
    improved.forEach((r) => (count = Math.round((count * r) / 100)));
    return count - counts[3];
  });
  return {
    counts,
    losses,
    conversion: reach ? (counts[3] / reach) * 100 : 0,
    leak: maxLoss > 0 ? losses.indexOf(maxLoss) : null,
    opportunities,
  };
}
export const mapFields = [
  {
    key: "customer",
    label: "Who is it for?",
    hint: "Name a specific group and the moment they need help.",
    example:
      "Hostel students with early Monday classes who need a clean uniform.",
  },
  {
    key: "problem",
    label: "What problem do they have?",
    hint: "Describe a real incident, its frequency, and the current workaround.",
    example:
      "Laundry comes back late twice a month; students borrow uniforms or miss class.",
  },
  {
    key: "solution",
    label: "How do you help?",
    hint: "Describe the smallest useful service you can deliver.",
    example:
      "A scheduled Sunday pickup with numbered bags and a Monday 7 am return.",
  },
  {
    key: "channel",
    label: "How will they find you?",
    hint: "Pick one place where you can reach this customer group.",
    example:
      "A pilot invitation in the hostel WhatsApp group, followed by referrals.",
  },
  {
    key: "revenue",
    label: "How do you earn money?",
    hint: "State who pays, the price, and the unit of purchase.",
    example:
      "Students pay ₹199 for a trial pickup. Track delivery costs before setting the ongoing price.",
  },
  {
    key: "evidence",
    label: "What proof do you have?",
    hint: "Record real observations, dates, payments, and repeat orders. Label assumptions.",
    example:
      "Example only: 5 of 20 invited students paid for the pilot; 3 ordered again. Replace with your real results.",
  },
];
export function mapProgress(value) {
  const answered = mapFields.filter((f) => value[f.key]?.trim()).length;
  const detailed = mapFields.filter(
    (f) => (value[f.key] || "").trim().length >= 25,
  ).length;
  return {
    answered,
    detailed,
    next:
      mapFields.find((f) => !value[f.key]?.trim()) ||
      mapFields.find((f) => (value[f.key] || "").trim().length < 25) ||
      null,
  };
}
export function mapPitch(value) {
  return `We help ${value.customer?.trim() || "[customer group]"} with ${value.problem?.trim() || "[problem]"}. Our solution: ${value.solution?.trim() || "[smallest useful solution]"}. We reach customers through ${value.channel?.trim() || "[channel]"}. We earn money through ${value.revenue?.trim() || "[revenue model]"}. Evidence so far: ${value.evidence?.trim() || "[real evidence still needed]"}`;
}
export const wordCategories = {
  Money: [
    "Break-even",
    "Burn",
    "Cash",
    "Cost",
    "Investor",
    "Price",
    "Profit",
    "Revenue",
    "Runway",
    "Valuation",
  ],
  Customers: [
    "Churn",
    "Conversion rate",
    "Customer",
    "Customer interview",
    "Persona",
  ],
  "Build & test": [
    "Evidence",
    "MVP",
    "Problem",
    "Real mission",
    "Solution",
    "Startup",
    "Validation",
  ],
  "Team & pitch": ["Pitch", "Team morale"],
};
export function wordQuestion(term, index = 0) {
  const correct = glossary.find((g) => g.term === term);
  if (!correct) return null;
  const others = glossary.filter((g) => g.term !== term);
  const options = [
    correct,
    ...[0, 1, 2].map((n) => others[(index * 3 + n) % others.length]),
  ];
  const rotate = index % 4;
  return {
    term,
    options: [...options.slice(rotate), ...options.slice(0, rotate)],
  };
}
