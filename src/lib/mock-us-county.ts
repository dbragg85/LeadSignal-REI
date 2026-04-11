import type { FeatureCollection } from "geojson";

/**
 * Deterministic **fictional** county-level metrics for nationwide map fill + browse UI.
 * Not Census or MLS data — procedural only from county FIPS.
 */

export function hashCountyFips(fips: string): number {
  const s = String(fips).replace(/\D/g, "").padStart(5, "0").slice(-5);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) >>> 0;
}

/** 0–100 style opportunity score for choropleth (mock). */
export function mockCountyOpportunityScore(countyFips: string): number {
  const h = hashCountyFips(countyFips);
  return 18 + (h % 74);
}

/** Average of mock county scores for all counties whose FIPS starts with this 2-digit state FIPS. */
export function mockStateAverageFromCounties(stateFips: string, countiesFc: FeatureCollection): number {
  const ss = String(stateFips).replace(/\D/g, "").padStart(2, "0").slice(-2);
  let sum = 0;
  let n = 0;
  for (const f of countiesFc.features) {
    const id = String(f.id ?? "")
      .replace(/\D/g, "")
      .padStart(5, "0")
      .slice(-5);
    if (id.length < 5) continue;
    if (id.slice(0, 2) !== ss) continue;
    sum += mockCountyOpportunityScore(id);
    n++;
  }
  if (!n) return 45;
  return Math.round(sum / n);
}

export type MockCountyFullPack = {
  opportunity_score: number;
  median_income_usd: number;
  unemployment_pct: number;
  poverty_pct: number;
  vacancy_pct: number;
  foreclosure_rate_proxy: number;
  absentee_proxy_pct: number;
  housing_median_year: number;
  population_band_k: string;
};

export function mockCountyFullPack(countyFips: string): MockCountyFullPack {
  const h = hashCountyFips(countyFips);
  const r1 = (x: number) => (h >> x) & 0xff;
  const income = 32_000 + (h % 140) * 1500;
  const unemp = 0.025 + (r1(8) / 255) * 0.12;
  const poverty = 0.06 + (r1(16) / 255) * 0.28;
  const vacancy = 0.04 + (r1(24) / 255) * 0.18;
  const fore = (r1(0) / 255) * 0.07;
  const absentee = 0.12 + (r1(4) / 255) * 0.42;
  const year = 1940 + (h % 55);
  const popK = 15 + (h % 500);
  return {
    opportunity_score: mockCountyOpportunityScore(countyFips),
    median_income_usd: income,
    unemployment_pct: Math.round(unemp * 1000) / 1000,
    poverty_pct: Math.round(poverty * 1000) / 1000,
    vacancy_pct: Math.round(vacancy * 1000) / 1000,
    foreclosure_rate_proxy: Math.round(fore * 1000) / 1000,
    absentee_proxy_pct: Math.round(absentee * 1000) / 1000,
    housing_median_year: year,
    population_band_k: `${popK}k–${popK + 35}k (mock band)`,
  };
}

export function mockCountyDisclaimer(): string {
  return "All county values are synthetic (derived from FIPS for stable demos). Do not use for offers or compliance.";
}
