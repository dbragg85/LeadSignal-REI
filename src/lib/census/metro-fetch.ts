/**
 * US Census Bureau ACS 2022 5-year estimates for ZCTAs (ZIP Code Tabulation Areas).
 * API docs: https://www.census.gov/data/developers/data-sets/acs-5year.html
 * Optional env CENSUS_API_KEY — recommended for production / higher volume.
 */

import { DEMO_ZIP_CODES, getDemoZipPlacement } from "@/data/demo-seed";
import { ACS_DATASET_LABEL } from "@/lib/census/constants";
import type { ZipArea, ZipMetrics } from "@/lib/types";

const ACS_YEAR = 2022;
const DETAIL_VARS =
  "NAME,B01002_001E,B19013_001E,B23025_003E,B23025_005E,B25002_001E,B25002_003E,B25035_001E";
const SUBJECT_VARS = "NAME,S1701_C03_001E";
const CHUNK = 45;

export { ACS_DATASET_LABEL };

function parseEstimate(v: string | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  // Census suppression / missing
  if (n < -1e8 || n > 1e12) return null;
  return n;
}

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`Census HTTP ${res.status}: ${t.slice(0, 200)}`);
  }
  return res.json();
}

function tableToMap(rows: string[][], zipCol: string): Map<string, string[]> {
  const m = new Map<string, string[]>();
  if (!rows.length) return m;
  const header = rows[0]!;
  const zi = header.indexOf(zipCol);
  if (zi === -1) return m;
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r]!;
    const zip = row[zi];
    if (zip) m.set(zip, row);
  }
  return m;
}

function buildRowsForZip(zip: string, detailRow: string[] | undefined, povPct: number | null, now: string) {
  const place = getDemoZipPlacement(zip);
  if (!place) return null;

  const median_age = detailRow ? parseEstimate(detailRow[1]) : null;
  const median_income = detailRow ? parseEstimate(detailRow[2]) : null;
  const labor = detailRow ? parseEstimate(detailRow[3]) : null;
  const unemployed = detailRow ? parseEstimate(detailRow[4]) : null;
  const hu_total = detailRow ? parseEstimate(detailRow[5]) : null;
  const hu_vacant = detailRow ? parseEstimate(detailRow[6]) : null;
  const med_year = detailRow ? parseEstimate(detailRow[7]) : null;

  let unemployment_rate: number | null = null;
  if (labor != null && labor > 0 && unemployed != null) {
    unemployment_rate = Math.min(1, Math.max(0, unemployed / labor));
  }

  let vacancy_rate: number | null = null;
  if (hu_total != null && hu_total > 0 && hu_vacant != null) {
    vacancy_rate = Math.min(1, Math.max(0, hu_vacant / hu_total));
  }

  const poverty_rate = povPct != null ? Math.min(1, Math.max(0, povPct / 100)) : null;

  const area: ZipArea = {
    id: `zip-${zip}`,
    zip_code: zip,
    city: place.city,
    state: place.state,
    latitude: place.latitude,
    longitude: place.longitude,
    county_fips: place.county_fips,
    county_name: place.county_name,
    geojson_reference: null,
    market_id: "mkt-cvg",
    created_at: now,
  };

  const metrics: ZipMetrics = {
    id: `metrics-${zip}`,
    zip_area_id: area.id,
    median_age,
    median_income,
    unemployment_rate,
    poverty_rate,
    vacancy_rate,
    foreclosure_count: null,
    foreclosure_rate: null,
    absentee_owner_rate: null,
    tax_delinquency_rate: null,
    code_violation_count: null,
    housing_stock_median_year: med_year != null ? Math.round(med_year) : null,
    population_change_pct: null,
    affordability_stress_score: null,
    raw_source_date: `${ACS_YEAR}-12 (ACS 5yr est.)`,
    created_at: now,
    updated_at: now,
  };

  return { area, metrics };
}

export type CensusMetroResult =
  | { ok: true; rows: { area: ZipArea; metrics: ZipMetrics }[]; warnings: string[] }
  | { ok: false; error: string };

/**
 * Pull ACS detail + poverty subject for ZCTAs. Only ZIPs with `getDemoZipPlacement` are returned.
 */
export async function fetchCensusMetroZctas(
  zips: string[] = DEMO_ZIP_CODES,
  apiKey?: string,
): Promise<CensusMetroResult> {
  const warnings: string[] = [];
  const keySuffix = apiKey ? `&key=${encodeURIComponent(apiKey)}` : "";
  const uniq = [...new Set(zips.filter((z) => /^\d{5}$/.test(z)))];
  const withPlacement = uniq.filter((z) => getDemoZipPlacement(z));
  if (!withPlacement.length) {
    return { ok: false, error: "No valid ZIPs with placement metadata." };
  }

  const detailMap = new Map<string, string[]>();
  const povMap = new Map<string, number | null>();

  try {
    for (const group of chunk(withPlacement, CHUNK)) {
      const forParam = encodeURIComponent(group.join(","));
      const detailUrl = `https://api.census.gov/data/${ACS_YEAR}/acs/acs5?get=${DETAIL_VARS}&for=zip%20code%20tabulation%20area:${forParam}${keySuffix}`;
      const subjUrl = `https://api.census.gov/data/${ACS_YEAR}/acs/acs5/subject?get=${SUBJECT_VARS}&for=zip%20code%20tabulation%20area:${forParam}${keySuffix}`;

      const [detailRaw, subjRaw] = await Promise.all([fetchJson(detailUrl), fetchJson(subjUrl)]);

      if (!Array.isArray(detailRaw) || !Array.isArray(subjRaw)) {
        return { ok: false, error: "Unexpected Census API response shape." };
      }

      const dRows = detailRaw as string[][];
      const sRows = subjRaw as string[][];

      for (const [zip, row] of tableToMap(dRows, "zip code tabulation area")) {
        detailMap.set(zip, row);
      }
      for (const [zip, row] of tableToMap(sRows, "zip code tabulation area")) {
        const p = parseEstimate(row[1]);
        povMap.set(zip, p);
      }
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: msg };
  }

  const now = new Date().toISOString();
  const rows: { area: ZipArea; metrics: ZipMetrics }[] = [];

  for (const zip of withPlacement) {
    const d = detailMap.get(zip);
    if (!d) {
      warnings.push(`No ACS detail row for ZCTA ${zip} (may be insufficient sample).`);
      continue;
    }
    const pov = povMap.get(zip);
    const row = buildRowsForZip(zip, d, pov ?? null, now);
    if (row) rows.push(row);
  }

  if (!rows.length) {
    return { ok: false, error: "Census returned no usable rows for the requested ZIPs." };
  }

  return { ok: true, rows, warnings };
}
