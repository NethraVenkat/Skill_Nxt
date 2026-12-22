# Verification

## Navigation and full-route audit

See [control audit](docs/control-audit.md). Direct project checks covered 93 button definitions, 39 link definitions, and 247 React renders across all 56 routes and lesson screens. No missing handlers, invalid static/generated routes, unnamed buttons, duplicate IDs, unmatched labels, or missing sidebar quotes were found. All 23 tests and the production build passed. Browser inspection was stopped by the user; no new visual-fit or system-dialog verification is claimed.

## Interactive labs and Word Book update

- `npm test`: 21 tests passed. New checks cover funnel stage counts, percentage-point comparisons, zero-reach and loss-free funnels, validated baseline backups, saved/understood word persistence, legacy-save migration, missing map answers, and unambiguous quiz options.
- Live Chrome checks: flashcards reveal meanings; answering the vocabulary quiz highlights the correct answer and updates its session score. Idea Map retains existing answers and generates a preview with placeholders for incomplete fields. Selecting a funnel stage changes the inspector and its conversion slider without altering saved rates.
- Existing user lab answers, company state, and saved vocabulary records were preserved during inspection. Baseline saving, exports, copying, and small-screen layouts were not manually exercised in this update.

## Startup learning and readability update

- `npm test`: 17 tests passed, including new coverage for unit-note persistence, legacy-save migration, unchanged ledger balances when planning, custom financial models, supported lab ranges, and example coverage for all units/labs/glossary terms.
- Production build passed after the learning-workspace changes.
- Live Chrome verification on the existing local development server: Cash and Runway popovers open above the header, with fully wrapped text and no horizontal clipping. Pricing Lab shows the new custom product/cost controls, contribution calculation, and both worked examples. Curriculum shows nine units; opening the first unit exposes both examples and its saved-plan field. Passport renders all nine draft sections and the saved lab results section.
- No user plan, company, or lesson records were changed during browser inspection. Browser checks covered the desktop window; mobile layouts and every individual lab interaction were not manually re-tested in this update.

## Original-design restoration

The design restoration uses the actual observatory, studio, laboratory, arena, validation, auction, and Nova artwork and the two font files from the user-supplied deployment. The first nine lesson data objects were extracted as static literals without executing downloaded application code. Their text, four choices, feedback, effects, quizzes, tasks, and summaries are preserved in `src/original-lessons.js`.

The sidebar, glass panels, palette, route-specific scenes, curriculum module rows, lesson tiles, dashboard order, mobile quick navigation, and passport grouping were restored using the original HTML/CSS as a reference. The original cinematic homepage was condensed to one screen as requested. New evidence, cohort, and scheduling controls remain because they implement the requested functionality.

The browser preview tool was unavailable during this restoration, so the earlier viewport measurements below describe the first implementation and are not a pixel-perfect screenshot comparison of the restored version.

## Browser checks completed

- Homepage: no horizontal or vertical document overflow at 1280×720, 390×844, 360×640, and 667×375. Primary controls and footer remain within the viewport.
- Onboarding: name, idea selection, warm-up answers, and entry into the personalised dashboard.
- Lesson: story, decision, consequences, explanation, quiz, saved field task, and completion.
- Shared company: the four-month simulator produced ₹6,70,668 cash and 26 paying customers after a lesson decision. HQ displayed the same results, including 8.1 months of runway, team mood 83/100, and ₹20,000 company value after a mission reward.
- Missions: all nine workspaces render with three evidence fields and a reflection. A synthetic local submission updated badges and completion counts and survived reload.
- Curriculum: all 27 lesson routes render with the expected title.
- Labs: all seven routes render. The pricing slider recalculated cups, revenue, costs, and profit; its saved setting survived navigation.
- Arena: all three practice pages render.
- Cohort: invitation opens a share-link dialog; adding a founder updates the circle and Demo Day count.
- Demo Day: dated session creation, next-review information, and completion/reopen controls.

Browser checks used synthetic records on the local preview, not real customer evidence. A final browser console/download check stalled; no console-clean or downloaded-file claim is made. Full attachment upload, peer-file exchange, and calendar-app interoperability were not manually exercised.

## Automated checks

`npm test` covers course completeness, ledger idempotency, quiz gating, badges, evidence requirements, editing rewards, passport/readiness, simulator costs/restart, runway edge cases, validated JSON round trips, Unicode share links, partial progress, and checklist persistence.

`npm run build` produces the deployable production bundle in `dist`.
