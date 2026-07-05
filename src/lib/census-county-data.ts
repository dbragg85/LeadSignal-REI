/**
 * County-level Census data interface and loader.
 * 
 * IMPORTANT: This module is designed to use REAL Census Bureau ACS data.
 * 
 * Data that IS available from Census Bureau (free, public):
 * - Median age (B01002_001E)
 * - Median household income (B19013_001E)
 * - Unemployment rate (calculated from B23025)
 * - Poverty rate (S1701_C03_001E)
 * - Vacancy rate (calculated from B25002)
 * - Housing median year built (B25035_001E)
 * - Population (B01003_001E)
 * 
 * Data that is NOT available from free public sources:
 * - Foreclosure rate (requires ATTOM, CoreLogic, or similar proprietary data)
 * - Absentee owner rate (requires county assessor data)
 * - Tax delinquency rate (county-specific, not standardized)
 * - Code violation count (local government data)
 * - "Opportunity score" (this would be a calculated composite)
 * 
 * To populate with real data:
 * 1. Get a Census API key from https://api.census.gov/data/key_signup.html
 * 2. Run: CENSUS_API_KEY=your_key node scripts/fetch-census-county-data.mjs
 * 3. The script will generate public/data/census-county-data.json
 */

export interface CensusCountyData {
  fips: string;
  name: string;
  state_fips: string;
  state_abbrev: string;
  median_age: number | null;
  median_income: number | null;
  unemployment_rate: number | null;
  poverty_rate: number | null;
  vacancy_rate: number | null;
  median_year_built: number | null;
  population: number | null;
}

export interface CensusCountyDataset {
  source: string;
  generated_at: string;
  states: string[];
  county_count: number;
  counties: CensusCountyData[];
}

let cachedData: Map<string, CensusCountyData> | null = null;
let dataLoadPromise: Promise<void> | null = null;

async function loadCensusCountyData(): Promise<Map<string, CensusCountyData>> {
  if (cachedData) return cachedData;
  
  try {
    const response = await fetch('/data/census-county-data.json');
    if (!response.ok) {
      console.warn('Census county data not found. Run scripts/fetch-census-county-data.mjs to generate.');
      return new Map();
    }
    const dataset = await response.json() as CensusCountyDataset;
    
    cachedData = new Map();
    for (const county of dataset.counties) {
      cachedData.set(county.fips, county);
    }
    return cachedData;
  } catch (err) {
    console.warn('Failed to load Census county data:', err);
    return new Map();
  }
}

export function getCensusCountyData(fips: string): CensusCountyData | null {
  if (!cachedData) return null;
  const normalized = String(fips).replace(/\D/g, "").padStart(5, "0").slice(-5);
  return cachedData.get(normalized) ?? null;
}

export async function ensureCensusCountyDataLoaded(): Promise<void> {
  if (cachedData) return;
  if (!dataLoadPromise) {
    dataLoadPromise = loadCensusCountyData().then(data => {
      cachedData = data;
    });
  }
  await dataLoadPromise;
}

export function getCensusCountyDataSync(fips: string): CensusCountyData | null {
  return getCensusCountyData(fips);
}

export function isCensusDataLoaded(): boolean {
  return cachedData !== null && cachedData.size > 0;
}

export const CENSUS_DATA_SOURCE = "US Census Bureau ACS 2022 5-Year Estimates";

export const UNAVAILABLE_FIELDS_EXPLANATION = {
  foreclosure_rate: "Requires proprietary data (ATTOM, CoreLogic)",
  absentee_owner_rate: "Requires county assessor records",
  tax_delinquency_rate: "County-specific, not standardized nationally",
  code_violation_count: "Local government data, not centralized",
  opportunity_score: "Calculated metric - requires complete data inputs",
};
