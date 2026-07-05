#!/usr/bin/env node
/**
 * Fetches real US Census Bureau ACS 5-year estimates for counties in OH, KY, IN.
 * Outputs JSON for use in the app instead of mock data.
 * 
 * Usage: node scripts/fetch-census-county-data.mjs
 * 
 * Census API docs: https://www.census.gov/data/developers/data-sets/acs-5year.html
 */

import { writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";

const ACS_YEAR = 2022;

const TARGET_STATES = [
  { fips: "39", name: "Ohio", abbrev: "OH" },
  { fips: "21", name: "Kentucky", abbrev: "KY" },
  { fips: "18", name: "Indiana", abbrev: "IN" },
];

const DETAIL_VARS = [
  "NAME",
  "B01002_001E",  // Median age
  "B19013_001E",  // Median household income
  "B23025_003E",  // In labor force - civilian
  "B23025_005E",  // Unemployed
  "B25002_001E",  // Total housing units
  "B25002_003E",  // Vacant housing units
  "B25035_001E",  // Median year structure built
  "B01003_001E",  // Total population
].join(",");

const POVERTY_VARS = "NAME,S1701_C03_001E"; // Poverty rate percentage

const API_KEY = process.env.CENSUS_API_KEY || "";

function parseEstimate(v) {
  if (v == null || v === "" || v === "-") return null;
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  if (n < -1e8 || n > 1e12) return null;
  return n;
}

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Census HTTP ${res.status}: ${text.slice(0, 300)}`);
  }
  return res.json();
}

async function fetchCountyData(stateFips) {
  const keySuffix = API_KEY ? `&key=${encodeURIComponent(API_KEY)}` : "";
  
  const detailUrl = `https://api.census.gov/data/${ACS_YEAR}/acs/acs5?get=${DETAIL_VARS}&for=county:*&in=state:${stateFips}${keySuffix}`;
  const povertyUrl = `https://api.census.gov/data/${ACS_YEAR}/acs/acs5/subject?get=${POVERTY_VARS}&for=county:*&in=state:${stateFips}${keySuffix}`;

  console.log(`Fetching detail data for state ${stateFips}...`);
  const detailRows = await fetchJson(detailUrl);
  
  console.log(`Fetching poverty data for state ${stateFips}...`);
  const povertyRows = await fetchJson(povertyUrl);

  if (!Array.isArray(detailRows) || detailRows.length < 2) {
    throw new Error(`No detail data returned for state ${stateFips}`);
  }

  const detailHeader = detailRows[0];
  const stateIdx = detailHeader.indexOf("state");
  const countyIdx = detailHeader.indexOf("county");

  const povertyMap = new Map();
  if (Array.isArray(povertyRows) && povertyRows.length > 1) {
    const povHeader = povertyRows[0];
    const povStateIdx = povHeader.indexOf("state");
    const povCountyIdx = povHeader.indexOf("county");
    const povRateIdx = povHeader.indexOf("S1701_C03_001E");
    
    for (let i = 1; i < povertyRows.length; i++) {
      const row = povertyRows[i];
      const fips = row[povStateIdx] + row[povCountyIdx];
      povertyMap.set(fips, parseEstimate(row[povRateIdx]));
    }
  }

  const counties = [];
  for (let i = 1; i < detailRows.length; i++) {
    const row = detailRows[i];
    const fips = row[stateIdx] + row[countyIdx];
    const name = row[0]?.replace(/ County,.*$/, "").replace(/ Parish,.*$/, "") || fips;
    
    const median_age = parseEstimate(row[1]);
    const median_income = parseEstimate(row[2]);
    const labor_force = parseEstimate(row[3]);
    const unemployed = parseEstimate(row[4]);
    const housing_total = parseEstimate(row[5]);
    const housing_vacant = parseEstimate(row[6]);
    const median_year_built = parseEstimate(row[7]);
    const population = parseEstimate(row[8]);

    let unemployment_rate = null;
    if (labor_force && labor_force > 0 && unemployed != null) {
      unemployment_rate = Math.round((unemployed / labor_force) * 10000) / 10000;
    }

    let vacancy_rate = null;
    if (housing_total && housing_total > 0 && housing_vacant != null) {
      vacancy_rate = Math.round((housing_vacant / housing_total) * 10000) / 10000;
    }

    const poverty_pct_raw = povertyMap.get(fips);
    const poverty_rate = poverty_pct_raw != null ? Math.round(poverty_pct_raw * 100) / 10000 : null;

    counties.push({
      fips,
      name,
      state_fips: row[stateIdx],
      median_age,
      median_income,
      unemployment_rate,
      poverty_rate,
      vacancy_rate,
      median_year_built: median_year_built ? Math.round(median_year_built) : null,
      population,
    });
  }

  return counties;
}

async function main() {
  console.log(`Fetching Census ACS ${ACS_YEAR} 5-year county data for OH, KY, IN...\n`);

  const allCounties = [];
  
  for (const state of TARGET_STATES) {
    try {
      const counties = await fetchCountyData(state.fips);
      console.log(`  ${state.name}: ${counties.length} counties\n`);
      allCounties.push(...counties);
    } catch (err) {
      console.error(`Error fetching ${state.name}:`, err.message);
    }
    await new Promise(r => setTimeout(r, 500));
  }

  const output = {
    source: `US Census Bureau ACS ${ACS_YEAR} 5-Year Estimates`,
    generated_at: new Date().toISOString(),
    states: TARGET_STATES.map(s => s.abbrev),
    county_count: allCounties.length,
    fields: {
      median_age: "B01002_001E - Median age of population",
      median_income: "B19013_001E - Median household income (dollars)",
      unemployment_rate: "Calculated from B23025_003E (labor force) and B23025_005E (unemployed)",
      poverty_rate: "S1701_C03_001E - Percent below poverty level",
      vacancy_rate: "Calculated from B25002_001E (total units) and B25002_003E (vacant)",
      median_year_built: "B25035_001E - Median year structure built",
      population: "B01003_001E - Total population",
    },
    unavailable_fields: [
      "foreclosure_rate - Requires proprietary data (ATTOM, CoreLogic, etc.)",
      "absentee_owner_rate - Requires county assessor data",
      "tax_delinquency_rate - County-specific, not standardized",
      "code_violation_count - Local government data",
    ],
    counties: allCounties,
  };

  const outPath = "./public/data/census-county-data.json";
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify(output, null, 2));
  
  console.log(`\nWritten ${allCounties.length} counties to ${outPath}`);
  console.log("\nSample entry:");
  console.log(JSON.stringify(allCounties[0], null, 2));
}

main().catch(err => {
  console.error("Fatal error:", err);
  process.exit(1);
});
