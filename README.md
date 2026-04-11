# LeadSignal REI (MVP)

Next.js dashboard for **ZIP-level** stress signals: configurable scoring, map, ranked table, CSV import, and a data-source registry — built to shortlist geographies where a fair as-is purchase might help sellers out of a rough spot. **Demo data** simulates Cincinnati metro + NKY + nearby OH/IN ZIPs; add Census, county, or vendor feeds when ready.

**Branding:** product strings live in `src/lib/branding.ts` for easy rename.

## Stack

- Next.js 15 (App Router) · TypeScript · Tailwind CSS  
- Radix-based UI primitives (`src/components/ui/*`)  
- Recharts (dashboard bar chart)  
- react-leaflet + OpenStreetMap tiles (centroid markers; polygons later)  
- Papa Parse (CSV) · next-themes (light/dark)  
- Optional backend: SQL schema draft in `supabase/migrations/20260411000000_leadsignal_rei.sql`

## Run locally

```bash
cd Leadsignal_REI
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**If the browser shows “This page isn’t working” / connection errors:** the dev server is not running or port 3000 is in use. In the project folder run `npm run dev`, wait for “Ready”, then reload. To avoid Turbopack issues on some machines, try `npm run dev:webpack` or another port: `npx next dev --turbopack -p 3001`.

```bash
npm run build   # production build
npm start       # run production server
```

## App routes

| Route | Purpose |
|--------|---------|
| `/` | Summary cards, top-ZIP chart, filter stats |
| `/map` | **Drill-down heat map:** US states → counties → ZIP centroids; nationwide **mock** county/state fill when no ZIPs loaded (FIPS-seeded) |
| `/counties` | Searchable table of **all** atlas counties with synthetic metrics (same generator as map fallback) |
| `/opportunities` | Sortable/searchable table, favorites (local), CSV export, ZIP compare |
| `/micro-market` | ZIP vs peers, optional demo metric fill-in, mock sample comps table, field checklist |
| `/prospects` | Imported seller leads (your CSV); export; optional ZIP screening score |
| `/data-sources` | Source registry table (seed + CSV imports) |
| `/strategy` | Operational notes (informational) |
| `/settings` | Scoring weights, thresholds, map colors, demo toggle, Census refresh, CSV import |
| `POST /api/census/metro` | Server route: ACS 2022 5yr ZCTA batch for bundled ZIP list |

## Replace demo data

1. Turn off **Use bundled demo data** in Settings (or import CSV — imports disable demo mode).  
2. Use **CSV import** with headers from `src/lib/csv-import.ts` (`ZIP_METRICS_CSV_TEMPLATE_HEADERS`, etc.).  
3. For full control, swap `src/data/demo-seed.ts` for API loaders that return the same `ZipArea` / `ZipMetrics` shapes.

Rates in CSV should be **decimals** (e.g. `0.12` = 12%).

## Scoring model

- Logic: `src/lib/scoring.ts` (normalize per dataset min/max, missing-safe weighting, 0–100 composite).  
- Weights & thresholds: **Settings** UI, persisted in `localStorage` under `leadsignal:settings:v1`.  
- Copy is intentionally **market-level** (no personal targeting language).

## Connect Supabase later

1. Apply `supabase/migrations/20260411000000_leadsignal_rei.sql` in your Supabase project.  
2. Add `@supabase/supabase-js`, server or client loaders, and replace `AppDataProvider` initialization with fetches / subscriptions.  
3. Keep CSV import as an admin path or migrate to edge functions.

## Deploy

**Production (Vercel):** [https://leadsignal-rei.vercel.app](https://leadsignal-rei.vercel.app) — GitHub `main` is linked; pushes redeploy automatically.

Optional Vercel env vars (Project → Settings → Environment Variables):

- `CENSUS_API_KEY` — higher Census API limits for `/api/census/metro`
- `NEXT_PUBLIC_CENSUS_AUTOLOAD` — set to `true` to load ACS once on first visit (see `.env.example`)

**Netlify / other:** `npm run build`; note `POST /api/census/metro` needs a Node runtime (not static export only).

**GitHub Pages:** would require `output: "export"` and dropping or proxying dynamic API routes — not recommended for this app as-is.

## Git remote

[github.com/dbragg85/LeadSignal-REI](https://github.com/dbragg85/LeadSignal-REI)

## Assumptions & next steps

- **Assumptions:** ZIP metrics are aggregate; unemployment and some fields may be MSA/county allocated in production; demo lat/lng are approximate centroids.  
- **Next steps:** ingest TIGER/Line GeoJSON for true choropleths; parcel-level tables; optional Supabase RLS; webhook/ETL from county open data; compliance review before any outreach automation.

## Publishing script

See `scripts/publish-to-github.sh` for PAT-based push (optional).
