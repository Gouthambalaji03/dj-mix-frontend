# DJ Mix — Frontend

React + Vite + TypeScript client for the DJ Mix app. Browser-side Web Audio mixing via Tone.js: dual-deck crossfades, EQ swaps, high-pass sweeps, Camelot-aware transitions.

## Stack
- React 18 + Vite 5 + TypeScript
- TailwindCSS
- Zustand (state) + TanStack Query (server state)
- Tone.js (Web Audio DSP)

## Setup

```bash
npm install
cp .env.example .env
# point VITE_API_URL at your running backend
npm run dev
```

App runs on `http://localhost:5173`.

## Scripts
- `npm run dev` — Vite dev server
- `npm run build` — typecheck + production build to `dist/`
- `npm run preview` — serve the production build locally

## Environment variables
- `VITE_API_URL` — backend base URL including `/api`. Example: `https://dj-mix-backend.onrender.com/api`.

## Deploy
Vercel auto-detects Vite. Set `VITE_API_URL` in project settings before the first build.
