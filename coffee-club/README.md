# Coffee Club – Onepage

Astro + Tailwind, statisch generiert. Stil: warm & cozy.

## Entwicklung

```bash
cd coffee-club
npm install
npm run dev      # http://localhost:4321
npm run build    # statisches Build nach dist/
npm run preview  # Production-Build lokal anschauen
```

Node 20 LTS (siehe `.nvmrc`).

## Inhalte pflegen

- Texte und Kontakt: `src/content/site.ts`
- Termine: `src/data/events.ts`
- Rechtliches: `src/pages/impressum.astro`, `src/pages/datenschutz.astro`
- Bilder: `src/assets/` (über `astro:assets`) oder `public/`

## Deployment

Empfohlen: Cloudflare Pages oder Netlify.

- Build-Command: `npm run build`
- Output-Verzeichnis: `dist`
- Node-Version: 20

## Struktur

```
coffee-club/
├── src/
│   ├── components/    # Hero, About, Events, Signup, Footer, Nav
│   ├── content/       # site.ts (zentrale Texte)
│   ├── data/          # events.ts
│   ├── layouts/       # BaseLayout.astro
│   ├── pages/         # index, impressum, datenschutz
│   └── styles/        # global.css mit Tailwind-Layern
├── public/            # favicon, robots.txt, OG-Bild
└── astro.config.mjs
```
