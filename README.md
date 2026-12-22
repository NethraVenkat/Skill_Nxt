# Money Quest

A teacher-led Grade 3 lesson about money, barter, coins, notes, and denominations. Built with React and Vite.

## Run locally

```sh
npm ci
npm run dev
```

## Production build

```sh
npm run build
npm run preview
```

The production files are generated in `dist/`.

## Pages

- `#/` — Home
- `#/learn` — Learning journey
- `#/learn/1` through `#/learn/18` — Lesson scenes
- `#/play` — Money games
- `#/explore` — Currency explorer

Scenes advance using **Next** or by clicking an empty part of the scene. Interactive objects and answers keep their own controls. Progress is saved locally in the browser.

## Deployment

Deploy the repository root to Vercel as a Vite project. `vercel.json` sets the install command, build command, and output directory. No environment variables are required.

Source code and supplied artwork live in `src/`. Local dependencies, build output, environment files, deployment metadata, and AI tool configuration are excluded from Git.
