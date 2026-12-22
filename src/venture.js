// Each unit produces a different part of the learner's startup plan.
export const unitGuides = [
  {
    id: 1,
    output: "A clear problem statement",
    lab: "problem-finder",
    prompt:
      "Who faces the problem, when does it happen, and what does it cost them?",
    examples: [
      [
        "Laundry pickup",
        "Five hostel students missed an early class after late laundry. Record the last incident, delay, and current workaround.",
      ],
      [
        "Lunch delivery",
        "Office workers spend 25 minutes queuing at lunch. Observe three lunch breaks before proposing an app.",
      ],
    ],
  },
  {
    id: 2,
    output: "A researched customer card",
    lab: "persona",
    prompt:
      "Describe your first customer group, their painful moment, budget, and current alternative.",
    examples: [
      [
        "Student customer",
        "First-year hostel residents with 8 am classes need uniforms returned by Sunday evening. Interview five residents.",
      ],
      [
        "Home bakery customer",
        "Parents ordering birthday cakes need reliable delivery and clear allergy information. Ask about their most recent order.",
      ],
    ],
  },
  {
    id: 3,
    output: "A small validation test",
    lab: "validation",
    prompt:
      "Write your offer, audience, test budget, deadline, and the paid response that would count as a useful signal.",
    examples: [
      [
        "Laundry pilot",
        "Offer 20 students a ₹199 trial. If 5 pay by Friday, deliver the pilot and measure whether they return.",
      ],
      [
        "Tutoring pilot",
        "Invite 15 parents to a paid ₹200 trial lesson. Track bookings and attendance, rather than likes on the invitation.",
      ],
    ],
  },
  {
    id: 4,
    output: "A first-version plan",
    lab: "canvas",
    prompt:
      "What is the smallest useful version you can deliver, and what will you deliberately leave out?",
    examples: [
      [
        "Manual laundry service",
        "Use a WhatsApp order form, numbered bags, and a pickup sheet. Add tracking software only after the manual process works.",
      ],
      [
        "Local food directory",
        "Share one verified menu sheet for five kitchens. Test real orders before building a marketplace.",
      ],
    ],
  },
  {
    id: 5,
    output: "A price and cost plan",
    lab: "pricing",
    prompt:
      "Record price per sale, variable cost, fixed monthly costs, expected sales, and break-even volume.",
    examples: [
      [
        "Chai stall",
        "100 cups at ₹15 earn ₹1,500. At ₹8 per cup, variable costs are ₹800: ₹700 contribution before rent and other fixed costs.",
      ],
      [
        "Meal box",
        "At ₹100 per box and ₹60 variable cost, contribution is ₹40. With ₹12,000 monthly fixed costs, break-even is 300 boxes.",
      ],
    ],
  },
  {
    id: 6,
    output: "A customer acquisition experiment",
    lab: "funnel",
    prompt:
      "Choose one channel. Define reach, enquiries, first purchases, repeat purchases, and your next improvement.",
    examples: [
      [
        "Campus referral",
        "200 students see an offer, 40 enquire, 10 try, and 4 return. The repeat-customer conversion is 2%. Ask the six non-returners why.",
      ],
      [
        "Bakery promotion",
        "100 menu views lead to 20 enquiries and 5 orders. Test clearer delivery times and compare the enquiry-to-order conversion.",
      ],
    ],
  },
  {
    id: 7,
    output: "A simple team agreement",
    lab: "canvas",
    prompt:
      "Who owns customer support, delivery, and money? Write a handoff checklist and a realistic workload.",
    examples: [
      [
        "Two-founder service",
        "One founder confirms orders; the other runs pickup. Both check the bag count before handoff and review missed orders daily.",
      ],
      [
        "Student studio",
        "One designer owns drafts and another checks accessibility. Limit work to two active projects per person.",
      ],
    ],
  },
  {
    id: 8,
    output: "A pitch supported by evidence",
    lab: "canvas",
    prompt:
      "Explain the customer, problem, solution, evidence, business model, and the specific help you need.",
    examples: [
      [
        "Laundry pitch",
        "We help hostel students get uniforms before Monday class. Our pilot served 10 paying students; 6 returned. We need ₹20,000 for bags and pickup.",
      ],
      [
        "Tutoring pitch",
        "Eight parents paid for a trial and five booked a second class. Explain lesson delivery costs before asking for expansion funding.",
      ],
    ],
  },
  {
    id: 9,
    output: "A measured growth plan",
    lab: "funnel",
    prompt:
      "What must stay reliable as you grow? Set a small growth target, quality measure, budget, and stop condition.",
    examples: [
      [
        "Second hostel",
        "Expand from 20 to 30 weekly orders only after 95% arrive on time for three weeks. Pause growth if on-time delivery falls below 90%.",
      ],
      [
        "Meal delivery area",
        "Add one street, cap the pilot at 15 orders daily, and track food waste and delivery time before adding another area.",
      ],
    ],
  },
];

export const labGuides = {
  "problem-finder": {
    title: "Compare real problems",
    unit: 1,
    output:
      "Rank three problems using frequency, pain, willingness to pay, and difficulty of the current workaround.",
    examples: [
      [
        "Late pickup",
        "Scores 4 + 5 + 4 + 3 give 16/20. A high score is a research priority, not proof of demand.",
      ],
      [
        "Long lunch queue",
        "Scores 5 + 3 + 3 + 2 give 13/20. Interview customers before deciding which problem to solve.",
      ],
    ],
  },
  persona: {
    title: "Build your customer card",
    unit: 2,
    output:
      "A specific customer group, budget, painful moment, and current workaround.",
    examples: [
      [
        "Hostel resident",
        "Has early classes, a ₹3,000 monthly budget, and borrows a uniform when laundry is late.",
      ],
      [
        "Busy parent",
        "Needs a cake by 4 pm, has a ₹1,500 event budget, and currently orders from an unreliable local shop.",
      ],
    ],
  },
  validation: {
    title: "Test your offer",
    unit: 3,
    output:
      "An offer and predicted funnel; record real payments separately in your mission.",
    examples: [
      [
        "Laundry offer",
        "Invite 20 hostel residents to a ₹199 pickup pilot; count paid orders by Friday.",
      ],
      [
        "Tutoring offer",
        "Invite 15 parents to one ₹200 trial class. A message expressing interest is not a payment.",
      ],
    ],
  },
  canvas: {
    title: "Map your startup",
    unit: 4,
    output:
      "Six connected answers: customer, problem, solution, channel, revenue, and evidence.",
    examples: [
      [
        "Laundry map",
        "Customer: hostel students. Problem: late uniforms. Solution: scheduled pickup. Channel: campus referrals. Revenue: paid orders. Evidence: pilot receipts.",
      ],
      [
        "Meal-box map",
        "Customer: office workers. Problem: slow lunches. Solution: preordered meals. Channel: office groups. Revenue: per-box sales. Evidence: repeat orders.",
      ],
    ],
  },
  pricing: {
    title: "Explore price and demand",
    unit: 5,
    output:
      "Compare contribution after variable costs at different prices. This practice model assumes demand falls as price rises.",
    examples: [
      [
        "Chai at ₹15",
        "120 cups × ₹15 = ₹1,800 revenue. At ₹8 per cup, costs are ₹960 and contribution is ₹840, before fixed costs.",
      ],
      [
        "Chai at ₹20",
        "80 cups × ₹20 = ₹1,600 revenue. Costs are ₹640 and contribution is ₹960. Fewer sales can still produce more contribution.",
      ],
    ],
  },
  "break-even": {
    title: "Cover your monthly costs",
    unit: 5,
    output:
      "The sales needed to cover fixed costs after variable costs. Assumes 30 selling days per month.",
    examples: [
      [
        "Chai stall",
        "₹9,000 rent ÷ (₹15 − ₹8) ÷ 30 = 42.86: round up to 43 cups a day.",
      ],
      [
        "Below-cost offer",
        "At ₹7 price and ₹8 variable cost, each sale loses ₹1. Selling more cannot cover rent.",
      ],
    ],
  },
  funnel: {
    title: "Find the biggest customer leak",
    unit: 6,
    output:
      "A conversion funnel with the largest absolute drop and a specific improvement to test.",
    examples: [
      [
        "Campus service",
        "1,000 views → 200 enquiries → 80 trials → 24 repeat customers gives 2.4% overall conversion.",
      ],
      [
        "Bakery campaign",
        "500 views → 100 enquiries → 40 orders → 12 repeat buyers also gives 2.4%. Compare the cost and quality of each channel.",
      ],
    ],
  },
};

export function priceModel({
  price = 12,
  cost = 8,
  demand = 240,
  sensitivity = 8,
} = {}) {
  const units = Math.max(0, Math.round(demand - price * sensitivity));
  return {
    units,
    revenue: price * units,
    costs: cost * units,
    contribution: (price - cost) * units,
  };
}
export function breakEvenModel({
  price = 15,
  cost = 8,
  rent = 9000,
  units = 40,
} = {}) {
  const margin = price - cost;
  return {
    margin,
    target: margin > 0 ? Math.ceil(rent / (margin * 30)) : Infinity,
    profit: units * 30 * margin - rent,
  };
}
export const ventureIdea = (state) =>
  state.profile.idea?.trim() || "Your startup idea";

export const glossaryExamples = {
  "Break-even":
    "A meal box sells for ₹100 and costs ₹60 to make. ₹12,000 fixed costs need 300 boxes to break even.",
  Burn: "A tutoring studio spends ₹5,000 rent and ₹15,000 on staff each month: gross burn is ₹20,000.",
  Cash: "A bakery has ₹30,000 in its account. Buying a ₹5,000 oven leaves ₹25,000 cash.",
  Churn:
    "If 2 of 20 subscribers do not renew this month, monthly churn is 10%.",
  "Conversion rate":
    "Five bookings from 50 enquiries give a 10% enquiry-to-booking conversion rate.",
  Cost: "A ₹100 meal box might cost ₹40 in ingredients, ₹10 packaging, and ₹10 delivery.",
  Customer:
    "For tutoring, a parent may pay while the student uses the service. Research both roles.",
  "Customer interview":
    "Ask a parent: “What happened the last time you looked for a tutor?” rather than “Would you use my app?”",
  Evidence:
    "Dated receipts from five paid cake orders support demand more strongly than five social-media likes.",
  Investor:
    "Someone offering ₹1 lakh for 10% ownership is asking for a share of the business, not buying ten products.",
  MVP: "Teach one paid trial class over a video call before building a tutoring platform.",
  Persona:
    "A working parent orders dinner after 7 pm, needs allergy information, and has a ₹150 meal budget.",
  Pitch:
    "“We deliver preordered lunches to office workers in 15 minutes; 12 customers reordered last week.”",
  Price:
    "A parent pays ₹200 for one trial tutoring session. That ₹200 is the session price.",
  Problem:
    "Office workers lose half their lunch break waiting in queues three days a week.",
  Profit:
    "A bakery earns ₹10,000, spends ₹6,000 on orders and ₹2,000 on rent: total profit is ₹2,000.",
  "Real mission":
    "Run a five-order meal pilot and record delivery times, payments, and customer feedback.",
  Revenue:
    "Ten paid lessons at ₹200 each generate ₹2,000 revenue before teaching and platform costs.",
  Runway:
    "₹90,000 cash with ₹30,000 costs and ₹20,000 income gives ₹10,000 net outflow and 9 months of runway.",
  Solution:
    "A preorder form and a fixed delivery slot can address a slow lunch queue without a full app.",
  Startup:
    "A tutor tests paid weekend classes with five families before opening a permanent centre.",
  "Team morale":
    "A clear handoff checklist and a fair shift schedule reduce stress during a busy delivery week.",
  Validation:
    "Five parents paying for a trial class is a stronger signal than saying they might attend later.",
  Valuation:
    "₹1 lakh invested for 10% implies a ₹10 lakh post-investment valuation; it is not cash already earned.",
};

export function labSummaries(state) {
  const labs = state.labs;
  return Object.entries(labGuides)
    .filter(([id]) => labs[id] && Object.keys(labs[id]).length)
    .map(([id, guide]) => {
      const v = labs[id];
      let detail = "";
      if (id === "pricing") {
        const m = priceModel(v);
        detail = `${v.product || "Chai cup"}: ₹${v.price ?? 12} per sale; ₹${v.cost ?? 8} variable cost; ${m.units} modelled daily sales; ₹${m.contribution} contribution before fixed costs.`;
      }
      if (id === "break-even") {
        const m = breakEvenModel({ ...v, units: v.cups ?? 40 });
        detail = `${v.product || "Chai cup"}: ${Number.isFinite(m.target) ? m.target + " sales a day" : "No break-even at this price"}; ₹${m.profit} modelled monthly profit/loss.`;
      }
      if (id === "problem-finder")
        detail = (
          v.names || [
            "Late laundry pickup",
            "No clean clothes before class",
            "Hard to find a trusted service",
          ]
        )
          .map(
            (name, i) =>
              `${name || "Unnamed problem"}: ${(v.scores || [
                [4, 5, 4, 3],
                [3, 5, 4, 4],
                [5, 3, 3, 2],
              ])[i].reduce((a, b) => a + b, 0)}/20`,
          )
          .join(" · ");
      if (id === "persona")
        detail = [
          v.name || "Customer group",
          v.pain,
          v.workaround,
          v.budget != null ? `₹${v.budget} monthly budget` : null,
        ]
          .filter(Boolean)
          .join(" · ");
      if (id === "validation")
        detail = [
          v.message,
          v.channel,
          v.price != null ? `₹${v.price} trial price` : null,
          v.budget != null ? `₹${v.budget} test budget` : null,
        ]
          .filter(Boolean)
          .join(" · ");
      if (id === "canvas")
        detail = Object.entries(v)
          .filter(([, value]) => typeof value === "string" && value.trim())
          .map(([key, value]) => `${key}: ${value}`)
          .join("\n");
      if (id === "funnel") {
        let n = v.reach ?? 1000;
        const start = n;
        (v.rates || [20, 40, 30]).forEach(
          (r) => (n = Math.round((n * r) / 100)),
        );
        detail = `${start} people reached → ${n} repeat customers (${start ? ((100 * n) / start).toFixed(1) : "0.0"}% overall conversion).`;
        if (v.experiment?.trim())
          detail += `\nNext experiment: ${v.experiment}`;
      }
      return { id, title: guide.title, detail };
    });
}
