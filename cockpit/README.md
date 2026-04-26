# Cockpit – Click-Dummy

Static Next.js mock-up of the personal Opportunity-Cockpit.
**Mobile-first.** Open in a phone viewport (≤ 440 px) to feel right.

No DB, no auth, no real AI – all flows are visual stand-ins:

- The mic in `/capture` simulates a transcription by inserting a sample sentence.
- Saving from `/capture` shows a fake "AI denkt…" delay and routes to `/review`.
- "Übernehmen" in `/review` routes back to `/`.

## Run

```bash
cd cockpit
npm install
npm run dev
```

Open http://localhost:3000 (use Chrome DevTools mobile emulation).

## Screens

| Route              | Screen          |
| ------------------ | --------------- |
| `/`                | Heute           |
| `/capture`         | Neue Situation  |
| `/capture?for=ID`  | Update erfassen |
| `/review`          | AI-Vorschlag    |
| `/review?for=ID`   | Update-Diff     |
| `/pipeline`        | Pipeline        |
| `/opp/[id]`        | Opportunity     |

## Deploy

`vercel` or push to a Vercel-connected branch.
