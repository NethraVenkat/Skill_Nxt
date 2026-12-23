# Hook Studio

Hook Studio is a Grade 4 speaking and writing lesson for practising creative story openings. It includes eight activities, classroom and pair modes, separate saved drafts for each partner, a teacher guide, and a printable hook sheet.

## Run locally

Use Node.js 22.9 or newer.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the static site in `dist/`, then use `npm run preview` to preview it. The Vercel project uses the Vite framework preset and builds without environment variables.

## Use the lesson

- Switch among seven illustrated objects and open their practice examples from the stage.
- Use the object microphone to repeat a spoken line with the browser's English voice, or type and edit a line before playing it. Browser support and microphone permissions vary. The full lesson also works without a microphone.
- Open Character Studio to customize the guide or Learning Progress to see completed examples. Drafts, timers, and example progress are stored in the current browser.
- Use the Teacher guide to run the original 33-minute lesson or the additional speaking and listening practice.

The [artwork gallery](public/page-designs/index.html) shows the generated design references. The live pages use separate artwork and interactive controls.

## Check the project

Run `npm test` for curriculum, session, and practice checks. To run the browser suite, start Vite with `npm run dev -- --port 5180` and run `npm run test:browser` in another terminal. The browser suite defaults to Microsoft Edge. Set `PLAYWRIGHT_CHANNEL` or `PLAYWRIGHT_BASE_URL` to use another browser channel or server.
