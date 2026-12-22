# VentureCraft — React JS

A React JS implementation of the supplied VentureCraft deployment with the requested functional fixes and a single-screen homepage. The original repository was not present, so the application is implemented locally while preserving the deployment's actual public artwork, bundled fonts, visual tokens, route-specific scenes, original nine lessons, and page layout patterns. The supplied blueprint PDF is preserved.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Node.js 22.12+ or 24 is supported.

```sh
npm test
npm run build
npm run preview
```

## Implemented

- A single-screen landing page, including compact mobile and landscape layouts.
- Compact shared navigation with a motivational quote on every application page, reduced top spacing, and slightly more visible page artwork. See [control audit](docs/control-audit.md) for verification scope.
- Venture HQ styled after the approved image: dim observatory artwork, Nova, interactive module checkpoints, next lesson, and three live company/progress stats. See [design and asset notes](docs/hq-design.md).
- All original linked route patterns and nine complete modules with 27 seven-screen lessons.
- Nine unit outcomes with worked examples and startup-plan drafts that save to Passport; shared startup-idea editing and nearby workspace links.
- Custom product/cost/demand inputs, editable problem names and customer groups, and saved lab summaries in Passport. Planning assumptions do not create ledger rewards.
- Additional examples across units, labs, missions, practice tools, simulator, Passport, cohort, Demo Day, and every glossary term; stronger answer/result contrast.
- Cash and Runway explanations use native top-layer popovers with viewport-aware positioning, wrapped text, outside-click dismissal, and Escape support.
- One persistent company ledger shared by dashboard, header, lesson results, and simulator. Revisiting decisions cannot duplicate their effect.
- Nine mission workspaces with draft saving, evidence text, optional image/PDF attachments, reflection, self-reported completion, and badges.
- Seven saved, interactive labs and three practice tools.
- Leaky Funnel has proportional stage bars, stage-specific experiments, saved baseline comparisons, and an experiment plan. Idea Map has guided sections, missing-answer navigation, a draft pitch preview, copying, and JSON export.
- Word Book has category/search filters, saved words, persistent understood marks, revealable flashcards, and a feedback quiz with a session score.
- Passport and Demo Day readiness calculated from actual progress, rather than example scores.
- Cohort invitation links, founder-card snapshots, peer-feedback import/export, and manually recorded peers.
- Demo scheduling, edit/completion controls, and downloadable calendar invites.
- Progress backup, validated import with replacement confirmation, name changes, and confirmed reset.
- Searchable glossary, keyboard-accessible term explanations, mobile navigation, and printable passport.

## Storage and collaboration

There is no remote backend, account service, or database requirement. Data saves to browser localStorage under `venturecraft:v1`; tabs on the same origin receive storage updates. Download progress backups to move between devices. The final JSON backup includes mission evidence and attachments; keep it private.

Cohort links exchange **snapshots**, not live shared rooms. Only a founder's name, idea, and readiness are included in a founder card/invitation. Peers exchange updates and reviews by importing files. Demo calendar files can be shared in a normal calendar application. Automatic email sending, cloud evidence upload, and online meeting hosting would require backend services and credentials.

Attachments accept PNG, JPEG, WebP, and PDF, limited to 400 KB each, five files and 1.2 MB per mission. Browser storage limits vary; a save failure is shown visibly, and the in-memory journey can still be backed up. Evidence completion is self-reported and is not represented as mentor verification.

## Structure

- `src/data.js`: modules, lessons, mission requirements, glossary, and practice content.
- `src/original-lessons.js`: the nine existing lessons preserved from the supplied deployment; their stories, choices, effects, quizzes, and summaries take precedence over new-course defaults.
- `src/engine.js`: state transitions, company calculations, completion, import validation, and sharing.
- `src/store.jsx`: persistent React state and cross-tab updates.
- `src/App.jsx`: landing, onboarding, layout, profile tools, and dashboard.
- `src/Learning.jsx`: curriculum, lessons, missions, simulator, passport, glossary.
- `src/Labs.jsx`: seven interactive business labs.
- `src/Community.jsx`: Arena, cohort records, and Demo Day.
- `src/styles.css`: responsive site styles and print layout.
- `src/original-theme.css`: the original site's fonts, colours, glass panels, typography, navigation, and cinematic single-screen hero.
- `src/SceneBackground.jsx`: original scene selection and restrained pointer parallax, respecting reduced-motion preferences.
- `public/art` and `public/fonts`: original public assets from the website supplied by the user, served locally without hotlinking or Google Fonts requests.
- `tests/engine.test.js`: meaningful state/progress regression checks.

## Deploy

Build command: `npm run build`. Output directory: `dist`. `vercel.json` includes the SPA fallback so direct links to lessons and other pages work after deployment. Deployment is not automatic.
