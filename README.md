# LeadSignal REI (MVP)

Next.js dashboard for **ZIP-level** stress signals: configurable scoring, map, ranked table, CSV import, and a data-source registry — built to shortlist geographies where a fair as-is purchase might help sellers out of a rough spot.

**Proof of Concept Coverage:** Ohio (OH), Kentucky (KY), Indiana (IN) — 300 counties total.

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

## Data Sources

### Real Data (US Census Bureau ACS 2022 5-Year Estimates)

The following metrics are available from public Census data:

| Metric | Census Variable | Description |
|--------|-----------------|-------------|
| Median Age | B01002_001E | Median age of population |
| Median Income | B19013_001E | Median household income (dollars) |
| Unemployment Rate | B23025 | Calculated from labor force and unemployed |
| Poverty Rate | S1701_C03_001E | Percent below poverty level |
| Vacancy Rate | B25002 | Calculated from housing units |
| Median Year Built | B25035_001E | Median year structure built |
| Population | B01003_001E | Total population |

### Data NOT Available from Free Public Sources

These metrics require proprietary or local government data:

- **Foreclosure Rate** — Requires ATTOM, CoreLogic, or similar vendor data
- **Absentee Owner Rate** — Requires county assessor records
- **Tax Delinquency Rate** — County-specific, not standardized nationally
- **Code Violation Count** — Local government data, not centralized

### Populating Census Data

To fetch real Census data for OH, KY, IN counties:

```bash
# Get an API key from https://api.census.gov/data/key_signup.html
CENSUS_API_KEY=your_key node scripts/fetch-census-county-data.mjs
```

This generates `public/data/census-county-data.json` with real Census metrics.

## App routes

| Route | Purpose |
|--------|---------|
| `/` | Summary cards, top-ZIP chart, filter stats |
| `/map` | **Drill-down heat map:** US states → counties → ZIP centroids |
| `/counties` | Searchable table of OH, KY, IN counties with Census data |
| `/opportunities` | Sortable/searchable table, favorites (local), CSV export, ZIP compare |
| `/micro-market` | ZIP vs peers, optional demo metric fill-in, sample comps table, field checklist |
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
