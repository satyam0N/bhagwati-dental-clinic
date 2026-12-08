# Bhagwati Dental Clinic — Website

A single-page website for **Bhagwati Dental Clinic**, Haridwar, Uttarakhand. Built for phones, tablets and desktops, with treatments, clinic standards, patient reviews, an interactive Google Maps location, and an appointment request form.

## Live site

Deployed with GitHub Pages: `https://<your-username>.github.io/bhagwati-dental-clinic/`

## Features

- **Responsive by design** — single-column on phones, two-column composition from 768px (iPad portrait), wider gutters and typography from 1024px.
- **Treatments slider** — horizontal scroll-snap carousel with swipe, mouse drag, arrow buttons, keyboard support, category filters and a scroll progress bar.
- **Live Google Maps data (optional)** — with `VITE_GOOGLE_MAPS_API_KEY` set, the page pulls the clinic's live rating, opening hours and reviews from the Maps JavaScript and Places APIs. Without a key it falls back to curated static content and links to Google Maps.
- **Appointment requests** — client-side validated form (phone normalization, preferred day/visit window, booking reference) that saves to `localStorage` and offers an email handoff. No patient data leaves the browser.
- **Accessibility** — semantic landmarks, 44px touch targets, visible focus rings, reduced-motion support, and `aria-live` status messaging.
- **Resilient images** — every photo has a graceful placeholder if it fails to load.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build tool | Vite 8 |
| Styling | Tailwind CSS 4 |
| Maps | `@vis.gl/react-google-maps`, Google Maps JS + Places API (New) |
| Icons / motion | `lucide-react`, `motion` |
| Tests | Node test runner via `tsx` |

## Run locally

```bash
npm install --legacy-peer-deps
npm run dev
```

The dev server runs at `http://localhost:3000`.

> `--legacy-peer-deps` is needed because the project pins `esbuild@^0.25` while `vite@8` declares a peer range of `^0.27 || ^0.28`.

### Optional: live Maps data

Copy `.env.example` to `.env.local` and set:

```
VITE_GOOGLE_MAPS_API_KEY="your-key"
```

Use a browser-referrer-restricted key — Vite inlines `VITE_*` variables into the public bundle, so the key is visible to anyone visiting the site. The site is fully usable without it.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npx tsx --test src/utils/clinicLogic.test.ts` | Run the unit tests |

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which type-checks, builds with `GITHUB_PAGES=true` (so Vite emits the `/bhagwati-dental-clinic/` base path) and publishes `dist/` to GitHub Pages.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

To host under a different repository name, update the base path in `vite.config.ts` and the workflow's `GITHUB_PAGES` build.

## Project structure

```
src/
├── components/       # Page sections (hero, treatments slider, reviews, map, booking)
├── data/             # Clinic info, treatments and image sources
├── hooks/            # Live Google Maps place data
├── utils/            # Pure logic (validation, hours, reviews) + unit tests
└── index.css         # Tailwind entry, theme tokens, touch/tablet rules
```

## Clinic content

Clinic name, address, coordinates, Maps URL and directions link all live in `src/data/clinicData.ts`. Update that file to point the site at a different location.
