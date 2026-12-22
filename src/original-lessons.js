// Existing nine lessons preserved from the supplied deployment.
export default [
  {
    id: "module-1-lesson-1",
    module: 1,
    order: 1,
    title: "Spot a real problem",
    shortTitle: "Spot a real problem",
    emoji: "🧺",
    tagline: "Before you build anything, find out if the problem is real.",
    estimatedMinutes: 8,
    objective: [
      "Tell the difference between a small complaint and a real problem.",
      "Know why you should talk to people before building anything.",
      "Pick a cheap first step to learn the truth.",
    ],
    conceptTags: ["problem-framing", "evidence", "customer-voice"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: 'Three students in your hostel say: "The laundry always comes back late!" You have ₹10,00,000 in your pretend company. But no product yet.',
        nova: "Hi, I'm Nova! 👋 Let's see what a smart founder would do first.",
      },
      {
        type: "decision",
        title: "What would you do first?",
        text: "Pick one. There is no penalty — you learn either way.",
        options: [
          {
            id: "build-app",
            label: "📱 Build a laundry app right away (₹1,20,000)",
            feedback:
              "Good try! But that is a lot of money spent on a guess. We don't know yet if many people really have this problem.",
            misconceptionId: "solution-before-problem",
            effects: {
              cashDelta: -120000,
              burnDelta: 10000,
              moraleDelta: 2,
            },
          },
          {
            id: "interview-five",
            label: "🎤 Talk to 5 students about the last time laundry was late",
            feedback:
              "Great choice! Talking to people costs almost nothing, and you learn what really happens.",
            misconceptionId: "complaint-is-market",
            correct: true,
            effects: {
              cashDelta: -5000,
              evidenceDelta: 12,
              moraleDelta: 1,
            },
          },
          {
            id: "poll-group",
            label:
              '📊 Post "Would you use a laundry app?" in the college group',
            feedback:
              'Nice idea, but people often say "yes" just to be polite. A poll tells you what people think, not what they really do.',
            misconceptionId: "interest-is-demand",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 3,
              conversionDelta: 0.2,
            },
          },
          {
            id: "sell-now",
            label: "🧺 Start a pickup service tomorrow without asking anything",
            feedback:
              "Brave! You might get a few customers, but you still won't know if the problem is big enough to build a business on.",
            misconceptionId: "early-sale-is-validation",
            effects: {
              cashDelta: 4000,
              revenueDelta: 4000,
              customersDelta: 2,
              churnDelta: 1,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: "The students who talked to people learned the real story for very little money. The students who built an app first spent a lot — and still didn't know if anyone needed it.",
        consequence:
          "Talking to 5 people: 💵 −₹5,000 · 🔍 Proof +12 · 😊 Team happy +1",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "A complaint is something people say. A [[problem]] is something that happens again and again and costs people time, money or stress.",
        simple:
          "First find out if the problem is real. Then build. Talking to people is the cheapest way to find out.",
        example:
          "Ravi wanted to open a chai stall near a college. Before buying anything, he stood there for 2 mornings and counted how many students were looking for tea. 120 people asked! Now he knew the problem was real.",
        insight:
          "Try sorting a few problems below — which ones are real pain, and which are just small complaints?",
        labId: "problem-finder",
        nova: "Remember: an idea is just a guess until real people show you it's true. 🔍",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Two people complain about laundry. Who should you talk to first?",
        options: [
          {
            id: "exam-only",
            label: 'Priya: "It\'s a bit annoying, but only during exams."',
            feedback:
              "Not quite. Priya's problem is small and only happens sometimes.",
          },
          {
            id: "costly",
            label:
              'Arjun: "Late laundry made me miss a job interview last week!"',
            feedback:
              "Yes! 🎉 Arjun's problem happens often and really costs him. That is a real problem.",
            correct: true,
          },
        ],
        successMessage:
          "A real problem happens often and costs people something.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Talk to 5 people who faced a problem recently. Ask: What happened? What did you do? How often does it happen?",
        proof: [
          "Short notes from each chat (no names needed)",
          "3 exact things people said",
          "How many times it happened to them",
          'One sentence: "The problem is…"',
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Don't build first. Talk to people first.",
        summary:
          "The first step is not building something. It is finding proof that a real problem exists.",
        learned: [
          "A complaint is not always a real problem.",
          "A real problem happens often and costs time, money or stress.",
          "Talking to 5 people is cheap and teaches you a lot.",
        ],
      },
    ],
  },
  {
    id: "module-1-lesson-2",
    module: 1,
    order: 2,
    title: "Pick one group of people",
    shortTitle: "Pick one group",
    emoji: "🎯",
    tagline: "You can't help everyone at once. Start with one clear group.",
    estimatedMinutes: 8,
    objective: [
      'Understand why "everyone" is a bad first customer.',
      "Choose a small group that shares the same problem.",
      "Make sure you can actually reach that group.",
    ],
    conceptTags: ["segmentation", "evidence"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "Your laundry idea could help students, parents or restaurants. But this week you only have time to study ONE group.",
        nova: "Choosing is hard! Let's think about who is easiest to learn from. 🤔",
      },
      {
        type: "decision",
        title: "Which group would you pick?",
        text: "Choose the group you can learn from the fastest.",
        options: [
          {
            id: "everyone",
            label: "🌍 Everyone who washes clothes",
            feedback:
              'Good try! But "everyone" is too big. Their lives are all different, so you can\'t learn anything clear.',
            misconceptionId: "broad-market",
            effects: {
              cashDelta: -12000,
              evidenceDelta: -2,
              conversionDelta: -1,
            },
          },
          {
            id: "hostel-students",
            label: "🏫 Hostel students on 2 campuses",
            feedback:
              "Great choice! They live in the same place, have similar budgets and the same laundry routine. Easy to meet and learn from.",
            misconceptionId: "segment-weakly-defined",
            correct: true,
            effects: {
              cashDelta: -6000,
              evidenceDelta: 10,
              conversionDelta: 0.5,
            },
          },
          {
            id: "working-parents",
            label: "👨‍👩‍👧 Working parents in one apartment building",
            feedback:
              "Not bad! But it's harder to find a common moment when they all feel the problem. Students are easier to start with.",
            misconceptionId: "no-shared-context",
            effects: {
              cashDelta: -9000,
              evidenceDelta: 5,
            },
          },
          {
            id: "restaurants",
            label: "🍽️ All restaurants in the city",
            feedback:
              "Big idea! But restaurants are all very different and busy. It would take a long time to learn anything clear.",
            misconceptionId: "too-many-variables",
            effects: {
              cashDelta: -15000,
              evidenceDelta: 2,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: "With one small group, you got clear answers fast. With a huge group, the answers were mixed up and confusing.",
        consequence:
          "Hostel students: 💵 −₹6,000 · 🔍 Proof +10 · 🎯 More people say yes",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "Your first [[customer]] group should share the same place, the same problem and be easy for you to reach.",
        simple:
          "Small and clear beats big and messy. Start with one group you can meet this week.",
        example:
          'A tuition teacher doesn\'t start by teaching "all students in India". She starts with Class 10 maths students in her colony. Once that works, she grows.',
        nova: "Think small first. You can always grow later! 🌱",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which is the better first group to study?",
        options: [
          {
            id: "city",
            label: "50 random people across the city",
            feedback:
              "Not quite. They have nothing in common, so their answers won't line up.",
          },
          {
            id: "campus",
            label: "35 students on one campus who use the same laundry",
            feedback:
              "Yes! 🎉 Same place, same routine — you'll learn much faster.",
            correct: true,
          },
        ],
        successMessage:
          "A good first group shares the same place and the same problem.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Write down who is IN your group and who is NOT. Then find 5 people who match.",
        proof: [
          "3 rules for who is in your group",
          "3 rules for who is not",
          "5 people who match (no full names)",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Start with one small group you can actually meet.",
        summary:
          "A good first group is clear, easy to reach, and really has the problem.",
        learned: [
          '"Everyone" is not a customer group.',
          "Pick people who share the same place and problem.",
          "You can grow to more groups later.",
        ],
      },
    ],
  },
  {
    id: "module-1-lesson-3",
    module: 1,
    order: 3,
    title: "How big is the problem?",
    shortTitle: "How big is the problem?",
    emoji: "📏",
    tagline:
      "Some problems are small. Some are huge. Learn to tell the difference.",
    estimatedMinutes: 8,
    objective: [
      "Check how often a problem happens.",
      "Check how much it hurts.",
      "Choose which problem to work on first.",
    ],
    conceptTags: ["problem-scoring", "evidence"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "You heard 4 different complaints. You have ₹20,000 to test ONE of them. Which one deserves your money?",
        nova: "Let's be a detective and find the problem that really hurts. 🕵️",
      },
      {
        type: "decision",
        title: "Which problem would you test?",
        text: "Pick the one that is the biggest real problem.",
        options: [
          {
            id: "frequent-but-mild",
            label:
              "⏰ Laundry is 10 minutes late every day (a little annoying)",
            feedback:
              "Good try! It happens often, but it doesn't really hurt anyone. People won't pay much to fix it.",
            misconceptionId: "frequency-alone",
            effects: {
              cashDelta: -5000,
              evidenceDelta: 3,
            },
          },
          {
            id: "rare-costly",
            label:
              "😰 Laundry gets lost once a month (students lose their uniform)",
            feedback:
              "Great choice! It doesn't happen every day, but when it does, it really costs students. That's a big problem.",
            misconceptionId: "severity-neglected",
            correct: true,
            effects: {
              cashDelta: -6000,
              evidenceDelta: 11,
              moraleDelta: 2,
            },
          },
          {
            id: "easy-feature",
            label: '📱 "It would be nice to track laundry on my phone"',
            feedback:
              "Nice to have! But easy to build doesn't mean people need it. That's an idea, not a problem.",
            misconceptionId: "solution-ease",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 1,
            },
          },
          {
            id: "loudest-complaint",
            label: "📢 The angriest post in the college WhatsApp group",
            feedback:
              "Loud doesn't mean big! One angry post might just be one bad day.",
            misconceptionId: "online-volume-is-demand",
            effects: {
              cashDelta: -4000,
              evidenceDelta: 2,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: "The lost-uniform problem was the one people really wanted fixed. The loud or easy ideas got attention, but nobody was ready to pay.",
        consequence:
          "Lost-uniform problem: 💵 −₹6,000 · 🔍 Proof +11 · 😊 Team happy +2",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "To measure a [[problem]], ask 3 questions: How often does it happen? How much does it hurt? What do people do today to fix it?",
        simple:
          "A big problem happens often OR hurts a lot. If people already spend time or money fixing it, that's a great sign.",
        example:
          "Your mobile charger breaking once a month is annoying. Your phone breaking once a month is a BIG problem — you'd pay a lot to stop that.",
        nova: "Score each problem from 1 to 5. The highest total wins! 🏆",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Problem A: happens a lot (5), hurts a little (2), easy to fix today (1). Problem B: happens sometimes (2), hurts a lot (5), hard to fix today (5). Which is bigger?",
        options: [
          {
            id: "a",
            label: "Problem A (total 8)",
            feedback:
              "Not quite. It happens a lot, but it barely hurts and is easy to fix.",
          },
          {
            id: "b",
            label: "Problem B (total 12)",
            feedback:
              "Yes! 🎉 Problem B hurts a lot and is hard to fix. People will want help with it.",
            correct: true,
          },
        ],
        successMessage:
          "Add up how often + how much it hurts + how hard it is to fix today.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Ask 5 people to score their problem from 1 to 5 on: how often, how much it hurts, and how hard it is to fix today.",
        proof: [
          "A small table with the scores",
          "Which problem got the highest total",
          "One sentence about why",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember:
          "Loud is not big. Look for problems that happen often or really hurt.",
        summary:
          "A real problem happens again and again, or costs people a lot when it happens.",
        learned: [
          "Measure problems by how often and how much they hurt.",
          "If people already spend money fixing it, that's a good sign.",
          "Easy ideas and loud complaints can trick you.",
        ],
      },
    ],
  },
  {
    id: "module-2-lesson-1",
    module: 2,
    order: 1,
    title: "Meet your customer",
    shortTitle: "Meet your customer",
    emoji: "🧑‍🎓",
    tagline:
      "Describe one real type of person — not a guess about a whole age group.",
    estimatedMinutes: 8,
    objective: [
      "Describe a customer by their daily life, not just their age.",
      "Make a simple persona card.",
      "Avoid guessing about people.",
    ],
    conceptTags: ["segmentation", "persona"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: 'Someone says: "Young people hate doing chores!" Should you believe that and target ALL young people?',
        nova: "Let's describe people by what they actually do — not by guesses. 🙂",
      },
      {
        type: "decision",
        title: "Who would you test first?",
        text: "Pick the group you understand best.",
        options: [
          {
            id: "all-young-people",
            label: "🧑 All young people in the city",
            feedback:
              "Good try! But young people are all different. A college student and a young doctor have very different days.",
            misconceptionId: "broad-segment",
            effects: {
              cashDelta: -10000,
              evidenceDelta: -1,
            },
          },
          {
            id: "hostel-students",
            label: "🏫 Hostel students with the same laundry routine",
            feedback:
              "Great choice! You know where they live, when they do laundry and what they can pay.",
            misconceptionId: "stereotype-over-context",
            correct: true,
            effects: {
              cashDelta: -6000,
              evidenceDelta: 10,
              conversionDelta: 0.5,
            },
          },
          {
            id: "all-renters",
            label: "🏠 Everyone who rents a house",
            feedback:
              "Close, but still too wide. Renters have many different needs and budgets.",
            misconceptionId: "too-broad",
            effects: {
              cashDelta: -8000,
              evidenceDelta: 2,
            },
          },
          {
            id: "young-working-people",
            label: "💼 Young office workers in one area",
            feedback:
              "Could work! But you'd need to check if they really share the same laundry problem first.",
            misconceptionId: "confusing-need-with-identity",
            effects: {
              cashDelta: -7000,
              evidenceDelta: 4,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: 'The hostel group was easy to meet and gave clear answers. "All young people" gave mixed answers that didn\'t help.',
        consequence:
          "Hostel students: 💵 −₹6,000 · 🔍 Proof +10 · 🎯 More people say yes",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "A [[persona]] is a simple picture of ONE type of customer: who they are, their daily routine, their budget and what bugs them.",
        simple:
          "Describe what people DO, not just their age. Same routine + same problem = a good customer group.",
        example:
          "Riya, 19, lives in a hostel. Gets ₹3,000 pocket money a month. Has 8 am classes. Laundry comes back late on Mondays, so she has no clean uniform.",
        insight:
          "Build your own persona card below. Mix and match the details!",
        labId: "persona-builder",
        nova: "When you can picture one real person, it's much easier to help them. 💡",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which description helps you more?",
        options: [
          {
            id: "chores",
            label: '"People who don\'t like chores"',
            feedback:
              "Not quite. That's almost everyone! It doesn't tell you where to find them.",
          },
          {
            id: "hostel",
            label:
              '"Hostel students with one shared laundry and a ₹3,000 monthly budget"',
            feedback:
              "Yes! 🎉 Now you know who they are, where they are and what they can pay.",
            correct: true,
          },
        ],
        successMessage:
          "Good customer descriptions are specific: place, routine and budget.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Make a persona card for your own idea. Then write 3 things that make someone fit your group, and 3 things that don't.",
        proof: [
          "One persona card (name, age, routine, budget, problem)",
          '3 "fits" rules',
          '3 "doesn\'t fit" rules',
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Describe what people do, not just who they are.",
        summary:
          "A good customer group shares a routine and a problem you can see.",
        learned: [
          "Age alone is not a customer group.",
          "A persona is a picture of one real type of customer.",
          "Place + routine + budget makes it clear.",
        ],
      },
    ],
  },
  {
    id: "module-2-lesson-2",
    module: 2,
    order: 2,
    title: "When does it hurt most?",
    shortTitle: "When does it hurt?",
    emoji: "⏰",
    tagline: "Find the exact moment your customer feels the problem.",
    estimatedMinutes: 8,
    objective: [
      "Find the moment when the problem hurts most.",
      "See what people do today to fix it.",
      "Use that moment to plan your idea.",
    ],
    conceptTags: ["customer-journey", "trigger"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "Think about a hostel student's day. At which moment do they feel the laundry problem the MOST?",
        nova: 'Every problem has a "ouch!" moment. Let\'s find it. 🔎',
      },
      {
        type: "decision",
        title: 'Pick the "ouch" moment',
        text: "When does the problem really hurt?",
        options: [
          {
            id: "monday-morning",
            label: "😩 Monday morning, clothes still piled up",
            feedback:
              'Good thinking! It is a stressful moment. But the bigger "ouch" is when it actually stops them from doing something.',
            misconceptionId: "vague-time-of-day",
            effects: {
              cashDelta: -4000,
              evidenceDelta: 6,
            },
          },
          {
            id: "when-they-run-out-of-clothes",
            label: "👕 When they have no clean uniform for class",
            feedback:
              'Great choice! That\'s the exact "ouch" moment — the problem is real, urgent and easy to see.',
            misconceptionId: "not-looking-for-trigger",
            correct: true,
            effects: {
              cashDelta: -4000,
              evidenceDelta: 11,
              moraleDelta: 1,
            },
          },
          {
            id: "after-market-hours",
            label: "🌙 Late at night when shops are closed",
            feedback:
              "Maybe! But we don't have proof yet that this is when it hurts most.",
            misconceptionId: "weak-context",
            effects: {
              cashDelta: -5000,
              evidenceDelta: 2,
            },
          },
          {
            id: "during-booking",
            label: "📱 When they open a laundry app",
            feedback:
              "Hmm, that's about your idea, not their problem. Find the pain first, then think about apps.",
            misconceptionId: "solution-first",
            effects: {
              cashDelta: -6000,
              evidenceDelta: 1,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: 'When you focused on the "no clean uniform" moment, students immediately said "Yes, that\'s exactly it!" Now you know when your help matters most.',
        consequence:
          "Ouch moment found: 💵 −₹4,000 · 🔍 Proof +11 · 😊 Team happy +1",
      },
      {
        type: "insight",
        title: "The big idea",
        text: 'The "ouch" moment is when the problem really hurts. The workaround is what people do today to get by. Your idea should help right at the ouch moment.',
        simple:
          "Find WHEN it hurts and WHAT people do about it today. Then make that moment easier.",
        example:
          "At a college canteen, the ouch moment is the 10-minute lunch break with a long queue. The workaround is skipping lunch. A pre-order counter fixes exactly that moment.",
        nova: "If you know the ouch moment, you know exactly when to help. ⏰",
      },
      {
        type: "retry",
        title: "Quick check",
        text: 'Which is the stronger "ouch" moment?',
        options: [
          {
            id: "class",
            label: '"I have no clean clothes and class starts in 10 minutes!"',
            feedback:
              "Yes! 🎉 Urgent, real and easy to see. That's the ouch moment.",
            correct: true,
          },
          {
            id: "app",
            label: '"I don\'t like how the laundry app looks."',
            feedback:
              "Not quite. That's about an app design, not the real problem.",
          },
        ],
        successMessage:
          "The best moment is urgent and clearly connected to the problem.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "In 5 chats, ask: When did this problem last happen? What did you do? What happened next?",
        proof: [
          "The ouch moment for each person",
          "What they did to get by",
          "One pattern you saw again and again",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Help people at the exact moment it hurts.",
        summary:
          "The best chance to help is the moment the customer feels the problem and has to find a workaround.",
        learned: [
          "Every problem has an ouch moment.",
          "A workaround is what people do today to get by.",
          "Your idea should fix the ouch moment.",
        ],
      },
    ],
  },
  {
    id: "module-2-lesson-3",
    module: 2,
    order: 3,
    title: "Ask good questions",
    shortTitle: "Ask good questions",
    emoji: "🎤",
    tagline:
      "The right question gets you the truth. The wrong one gets polite lies.",
    estimatedMinutes: 8,
    objective: [
      "Ask open questions about real past events.",
      'Avoid questions that push people to say "yes".',
      "Listen more than you talk.",
    ],
    conceptTags: ["interviewing", "customer-voice"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "You want to learn about the laundry problem. You get to ask a student ONE question. Which one teaches you the most?",
        nova: "People are kind — they often say what you want to hear. Good questions get the real story! 🎤",
      },
      {
        type: "decision",
        title: "Pick your question",
        text: "Which question will get you the real truth?",
        options: [
          {
            id: "leading-question",
            label: '💬 "Would you pay ₹200 for a laundry app?"',
            feedback:
              'Good try! But most people say "yes" to be nice. Saying yes is easy — paying is not.',
            misconceptionId: "leading-question",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 2,
            },
          },
          {
            id: "neutral-open",
            label:
              '💬 "Tell me about the last time your laundry was late. What did you do?"',
            feedback:
              "Great choice! This asks about a real past event. People will tell you a true story.",
            misconceptionId: "closed-question",
            correct: true,
            effects: {
              cashDelta: -2000,
              evidenceDelta: 12,
              moraleDelta: 1,
            },
          },
          {
            id: "feature-question",
            label: '💬 "Do you want live tracking and notifications?"',
            feedback:
              "Hmm, that's asking them to design your app. First learn about their problem.",
            misconceptionId: "solution-first",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 3,
            },
          },
          {
            id: "market-question",
            label: '💬 "Everyone hates dirty clothes, right?"',
            feedback:
              "That question already has the answer inside it! People will just agree with you.",
            misconceptionId: "assumption-led-research",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 1,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: 'The open question got a real story: "I had to borrow a friend\'s shirt and was late for class." The other questions only got polite yes-answers.',
        consequence:
          "Open question: 💵 −₹2,000 · 🔍 Proof +12 · 😊 Team happy +1",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "In a [[interview|customer interview]], ask about what really happened in the past — not what people might do in the future.",
        simple:
          'Ask "Tell me about the last time…" Don\'t ask "Would you…?" Then listen more than you talk.',
        example:
          'Bad: "Would you buy healthy snacks?" (Everyone says yes!) Good: "What did you eat between classes yesterday? How much did it cost?"',
        nova: "Past stories = truth. Future promises = guesses. 📖",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which question is better?",
        options: [
          {
            id: "would",
            label: '"Would you use a tiffin service?"',
            feedback:
              "Not quite. It's about the future, and people will just be polite.",
          },
          {
            id: "last-time",
            label:
              '"What did you eat for lunch yesterday, and where did you get it?"',
            feedback:
              "Yes! 🎉 It's about a real past event. You'll hear the truth.",
            correct: true,
          },
        ],
        successMessage:
          "Good questions ask about real things that already happened.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Have one 10-minute chat with a real person. Only ask open questions about the past. Don't talk about your idea!",
        proof: [
          "Your list of questions",
          "3 things they said that surprised you",
          "1 thing you now want to test",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: 'Ask "Tell me about the last time…" and then listen.',
        summary:
          "Good interviews let people tell their real story in their own words.",
        learned: [
          'People often say "yes" just to be polite.',
          "Ask about the past, not the future.",
          "Don't talk about your idea during the chat.",
        ],
      },
    ],
  },
  {
    id: "module-3-lesson-1",
    module: 3,
    order: 1,
    title: "Find your biggest guess",
    shortTitle: "Your biggest guess",
    emoji: "🎲",
    tagline: "Every idea rests on guesses. Test the scariest one first.",
    estimatedMinutes: 8,
    objective: [
      "List the guesses your idea depends on.",
      "Find the one guess that could sink your idea.",
      "Write it as a clear sentence you can test.",
    ],
    conceptTags: ["assumptions", "validation"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "You found a real problem and a clear group of students. Before spending more money, what is the BIGGEST guess you should check?",
        nova: "Every idea is built on guesses. Let's find the one that matters most. 🎲",
      },
      {
        type: "decision",
        title: "Pick the biggest guess",
        text: "Which guess, if it's wrong, would end your idea?",
        options: [
          {
            id: "people-want-laundry",
            label: '🧺 "People want better laundry."',
            feedback:
              "Good try! But that's too vague to test. Better how? By how much?",
            misconceptionId: "broad-assumption",
            effects: {
              cashDelta: -3000,
              evidenceDelta: 1,
            },
          },
          {
            id: "students-will-pay",
            label: '💰 "Students will pay ₹250 a month for on-time pickup."',
            feedback:
              "Great choice! If nobody pays, nothing else matters. And it's clear enough to test.",
            misconceptionId: "vague-willingness",
            correct: true,
            effects: {
              cashDelta: -3000,
              evidenceDelta: 12,
              moraleDelta: 1,
            },
          },
          {
            id: "lack-of-technology",
            label: '📱 "Building the app will be the hardest part."',
            feedback:
              "Building matters later. First check that people want it and will pay.",
            misconceptionId: "solution-first-risk",
            effects: {
              cashDelta: -8000,
              evidenceDelta: 1,
            },
          },
          {
            id: "brands-need-identity",
            label: '🎨 "People will love our logo and brand name."',
            feedback:
              "A nice brand helps, but it won't save an idea nobody pays for.",
            misconceptionId: "creative-vs-risk",
            effects: {
              cashDelta: -5000,
              evidenceDelta: 0,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: 'Testing "will students pay?" gave you a clear answer quickly. Teams who worked on logos or apps first still didn\'t know if anyone would pay.',
        consequence:
          "Testing payment: 💵 −₹3,000 · 🔍 Proof +12 · 😊 Team happy +1",
      },
      {
        type: "insight",
        title: "The big idea",
        text: 'Your biggest guess is the one that would end your idea if it\'s wrong. Usually it is: "Will people really pay for this?"',
        simple:
          "Test your scariest guess first. Write it as one clear sentence: who, what, how much.",
        example:
          'A momo stall owner\'s biggest guess isn\'t "Will people like my sign board?" It\'s "Will 50 people a day buy momos at ₹60 here?"',
        nova: "Scary guess first, fun stuff later! 💪",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which guess is clear enough to test?",
        options: [
          {
            id: "vague",
            label: '"People will like our tiffin."',
            feedback:
              'Not quite. "Like" is hard to measure. Who? How many? For how much?',
          },
          {
            id: "clear",
            label:
              '"20 hostel students will pay ₹1,500 for a month of tiffin."',
            feedback:
              "Yes! 🎉 It says who, how many and how much. You can test that this week.",
            correct: true,
          },
        ],
        successMessage: "A testable guess says who, how many, and how much.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Write down your biggest guess in one sentence. Then plan a tiny test: who you'll ask, what you'll offer, and how many \"yes\" answers you need.",
        proof: [
          "Your biggest guess (one sentence)",
          "Who you'll test with",
          'The number that means "it works"',
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Test the guess that could sink your idea — first.",
        summary:
          "Check the scariest guess before building everything around it.",
        learned: [
          "Every idea depends on guesses.",
          'The biggest guess is usually "Will people pay?"',
          "Write guesses as: who + what + how much.",
        ],
      },
    ],
  },
  {
    id: "module-3-lesson-2",
    module: 3,
    order: 2,
    title: "Run a fair test",
    shortTitle: "Run a fair test",
    emoji: "🧪",
    tagline: 'Decide what "success" means BEFORE you see the results.',
    estimatedMinutes: 8,
    objective: [
      "Set a goal number before you start a test.",
      "Test with the right people, not just friends.",
      "Keep tests small and cheap.",
    ],
    conceptTags: ["validation", "experiment-design"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "You want to check if students will pay for on-time laundry pickup. How do you run a fair test?",
        nova: "A fair test is like a cricket match — you agree on the rules BEFORE you play! 🏏",
      },
      {
        type: "decision",
        title: "How would you test it?",
        text: "Choose the fairest way.",
        options: [
          {
            id: "redefine-threshold",
            label:
              '📉 Start, then decide what counts as "good" after seeing results',
            feedback:
              "Good try! But then you can always call it a win. That's like moving the goalpost after the ball is kicked.",
            misconceptionId: "moving-goalposts",
            effects: {
              cashDelta: -4000,
              evidenceDelta: 1,
            },
          },
          {
            id: "predeclare-threshold",
            label: '🎯 Decide first: "If 20 students pay in 7 days, it works"',
            feedback:
              "Great choice! You set the goal first, so the result is honest.",
            misconceptionId: "post-hoc-judgement",
            correct: true,
            effects: {
              cashDelta: -4000,
              evidenceDelta: 12,
              moraleDelta: 1,
            },
          },
          {
            id: "test-everyone",
            label: "👨‍👩‍👧 Ask friends and family",
            feedback:
              "They love you, so they'll say yes! But they aren't your real customers.",
            misconceptionId: "easy-sample",
            effects: {
              cashDelta: -2000,
              evidenceDelta: 2,
            },
          },
          {
            id: "run-ads-immediately",
            label: "💸 Spend ₹50,000 on ads straight away",
            feedback:
              "That's expensive! Test small and cheap first. Ads can come later.",
            misconceptionId: "spend-before-proof",
            effects: {
              cashDelta: -50000,
              evidenceDelta: 4,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: "Setting the goal first gave you an honest answer you could trust. Other tests either cost too much or gave answers that only felt good.",
        consequence: "Fair test: 💵 −₹4,000 · 🔍 Proof +12 · 😊 Team happy +1",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "A fair [[validation]] test has 4 parts: WHO you test with, WHAT you offer, HOW LONG it runs, and the NUMBER that means success.",
        simple:
          "Write your goal number down before you start. Then stick to it — even if the result is disappointing.",
        example:
          'Before opening for a week, a juice stall owner says: "If I sell 40 glasses a day, I\'ll keep the stall." On day 7, she checks honestly.',
        nova: "Honest tests save you lots of money later. 🙌",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which plan is a fair test?",
        options: [
          {
            id: "vibe",
            label: '"Let\'s see how it goes and decide later."',
            feedback:
              "Not quite. Without a goal number, you can't know if it worked.",
          },
          {
            id: "rule",
            label:
              '"If 15 hostel students pay ₹99 within 5 days, we continue."',
            feedback:
              "Yes! 🎉 Who, what, how long and the goal number — all clear.",
            correct: true,
          },
        ],
        successMessage:
          "Fair test = who + what + how long + goal number (decided first).",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Run a tiny test for your idea: a poster, a WhatsApp message or a simple form. Write your goal number BEFORE you start.",
        proof: [
          "Your test plan with the goal number",
          "The real result",
          "Your decision: continue, change or stop",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: "Set the goal number first. Then test.",
        summary:
          "A test is only honest if you decide what success means before the results come in.",
        learned: [
          "Decide the goal number before you start.",
          "Test with real customers, not friends.",
          "Start small and cheap.",
        ],
      },
    ],
  },
  {
    id: "module-3-lesson-3",
    module: 3,
    order: 3,
    title: "Read the results",
    shortTitle: "Read the results",
    emoji: "📊",
    tagline: '"I like it" and "I paid for it" are very different answers.',
    estimatedMinutes: 8,
    objective: [
      "Know which signals are strong and which are weak.",
      "Don't get fooled by big numbers that don't mean much.",
      "Decide what to do next: continue, change or stop.",
    ],
    conceptTags: ["validation", "signals"],
    steps: [
      {
        type: "challenge",
        title: "The story",
        text: "Your sign-up page got 80 sign-ups! 🎉 But only 3 people said they would actually pay. Your team is super excited. What now?",
        nova: "Big numbers feel great. But let's check what they really mean. 🧐",
      },
      {
        type: "decision",
        title: "What would you do?",
        text: "Choose the smartest next step.",
        options: [
          {
            id: "celebrate-interest",
            label: "🎉 Celebrate! 80 sign-ups means it's working",
            feedback:
              "Fun, but careful! Signing up is free and easy. Only 3 people wanted to pay — that's the real number.",
            misconceptionId: "interest-equals-demand",
            effects: {
              cashDelta: -10000,
              evidenceDelta: 1,
              moraleDelta: 3,
            },
          },
          {
            id: "treat-as-noise",
            label: "🧪 Run a small paid trial and see who really pays",
            feedback:
              "Great choice! Money is the strongest signal. Now you'll learn who truly wants it.",
            misconceptionId: "vanity-metric",
            correct: true,
            effects: {
              cashDelta: -5000,
              evidenceDelta: 12,
              revenueDelta: 3000,
              customersDelta: 3,
            },
          },
          {
            id: "stop-totally",
            label: "🛑 Give up — the idea failed",
            feedback:
              'Too fast! A weak signal means "test better", not always "give up".',
            misconceptionId: "premature-shutdown",
            effects: {
              moraleDelta: -6,
            },
          },
          {
            id: "change-the-goal",
            label: "🙈 Quietly change the goal so it looks like a success",
            feedback:
              "That hides the truth from yourself. Honest results help you more than nice-looking ones.",
            misconceptionId: "pivot-by-avoidance",
            effects: {
              cashDelta: -4000,
              evidenceDelta: -3,
            },
          },
        ],
      },
      {
        type: "consequence",
        title: "What happened",
        text: "The paid trial showed which students really cared. 3 paid and 2 came back again — that's real proof you can build on.",
        consequence:
          "Paid trial: 💵 −₹5,000 · 💰 +₹3,000 earned · 🙋 3 paying customers · 🔍 Proof +12",
      },
      {
        type: "insight",
        title: "The big idea",
        text: "Not all signals are equal. A like, a sign-up and a payment tell you very different things. Payment is the strongest [[evidence|proof]].",
        simple:
          'Weak: "I like it." Medium: "Sign me up." Strong: "Here\'s my money." Strongest: "I paid AND came back."',
        example:
          "100 people say your samosas smell great. 10 people buy one. 5 come back tomorrow. The 5 who came back are your real customers!",
        nova: "Follow the money — it tells the truth. 💰",
      },
      {
        type: "retry",
        title: "Quick check",
        text: "Which signal is the STRONGEST?",
        options: [
          {
            id: "like",
            label: '"I like the idea!"',
            feedback: "Not quite. Liking is free. It's the weakest signal.",
          },
          {
            id: "signup",
            label: '"I signed up for updates."',
            feedback: "Better, but still free and easy to do.",
          },
          {
            id: "paid",
            label: '"I paid and came back twice."',
            feedback:
              "Yes! 🎉 They paid AND returned. That's the strongest proof there is.",
            correct: true,
          },
        ],
        successMessage: "Paying and coming back is the strongest signal.",
      },
      {
        type: "mission",
        title: "Try it in real life",
        text: "Look at the results of your test. Sort each response into: liked it, signed up, or paid. Then decide: continue, change or stop.",
        proof: [
          "Your goal number from before",
          "How many liked / signed up / paid",
          "Your decision and why",
        ],
      },
      {
        type: "summary",
        title: "Remember this",
        remember: '"I like it" is nice. "I paid" is proof.',
        summary:
          "The strongest feedback is not the loudest. It's the one where people pay and come back.",
        learned: [
          "Sign-ups and likes are weak signals.",
          "Paying (and coming back) is the strongest proof.",
          "Use honest results to decide: continue, change or stop.",
        ],
      },
    ],
  },
];
