import type { Market, ZipArea, ZipMetrics } from "@/lib/types";

export const DEMO_LAST_REFRESH = "2026-04-01";

const T = "2026-04-01T12:00:00.000Z";

export const DEMO_MARKETS: Market[] = [
  {
    id: "mkt-cvg",
    city: "Cincinnati",
    state: "OH",
    market_name: "Cincinnati MSA (demo)",
    created_at: T,
  },
];

type SeedZip = {
  zip: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  median_age: number;
  median_income: number;
  unemployment_rate: number;
  poverty_rate: number;
  vacancy_rate: number;
  foreclosure_count: number;
  foreclosure_rate: number;
  absentee_owner_rate: number;
  tax_delinquency_rate: number;
  code_violation_count: number;
  housing_stock_median_year: number;
  population_change_pct: number;
  affordability_stress_score: number;
  note?: string;
};

/**
 * @deprecated DEMO DATA ONLY - NOT FOR PRODUCTION USE
 * 
 * These are SYNTHETIC values created for demonstration purposes.
 * They do NOT represent real Census Bureau or official data.
 * 
 * For real data:
 * - ZIP-level: Use the Census ACS API via /api/census/metro
 * - County-level: See src/lib/census-county-data.ts
 * 
 * To transition to real data:
 * 1. Disable "Use bundled demo data" in Settings
 * 2. Import real data via CSV or Census API refresh
 */
const SEED_ZIPS: SeedZip[] = [
  { zip: "45202", city: "Cincinnati", state: "OH", lat: 39.103, lng: -84.512, median_age: 32, median_income: 48000, unemployment_rate: 0.06, poverty_rate: 0.24, vacancy_rate: 0.18, foreclosure_count: 42, foreclosure_rate: 0.045, absentee_owner_rate: 0.38, tax_delinquency_rate: 0.06, code_violation_count: 280, housing_stock_median_year: 1938, population_change_pct: 0.8, affordability_stress_score: 72, note: "Urban core — mixed tenure, older stock." },
  { zip: "45203", city: "Cincinnati", state: "OH", lat: 39.11, lng: -84.52, median_age: 36, median_income: 52000, unemployment_rate: 0.055, poverty_rate: 0.2, vacancy_rate: 0.14, foreclosure_count: 28, foreclosure_rate: 0.032, absentee_owner_rate: 0.33, tax_delinquency_rate: 0.045, code_violation_count: 190, housing_stock_median_year: 1948, population_change_pct: 0.4, affordability_stress_score: 65 },
  { zip: "45204", city: "Cincinnati", state: "OH", lat: 39.105, lng: -84.558, median_age: 34, median_income: 41000, unemployment_rate: 0.08, poverty_rate: 0.28, vacancy_rate: 0.16, foreclosure_count: 55, foreclosure_rate: 0.052, absentee_owner_rate: 0.41, tax_delinquency_rate: 0.07, code_violation_count: 310, housing_stock_median_year: 1935, population_change_pct: -0.3, affordability_stress_score: 78 },
  { zip: "45205", city: "Cincinnati", state: "OH", lat: 39.145, lng: -84.485, median_age: 38, median_income: 46000, unemployment_rate: 0.065, poverty_rate: 0.22, vacancy_rate: 0.12, foreclosure_count: 38, foreclosure_rate: 0.038, absentee_owner_rate: 0.36, tax_delinquency_rate: 0.055, code_violation_count: 220, housing_stock_median_year: 1952, population_change_pct: 0.2, affordability_stress_score: 68 },
  { zip: "45206", city: "Cincinnati", state: "OH", lat: 39.125, lng: -84.425, median_age: 33, median_income: 39000, unemployment_rate: 0.09, poverty_rate: 0.3, vacancy_rate: 0.17, foreclosure_count: 48, foreclosure_rate: 0.048, absentee_owner_rate: 0.44, tax_delinquency_rate: 0.08, code_violation_count: 260, housing_stock_median_year: 1928, population_change_pct: 0.1, affordability_stress_score: 82 },
  { zip: "45207", city: "Cincinnati", state: "OH", lat: 39.185, lng: -84.52, median_age: 40, median_income: 54000, unemployment_rate: 0.05, poverty_rate: 0.16, vacancy_rate: 0.09, foreclosure_count: 22, foreclosure_rate: 0.025, absentee_owner_rate: 0.28, tax_delinquency_rate: 0.035, code_violation_count: 140, housing_stock_median_year: 1962, population_change_pct: 0.5, affordability_stress_score: 52 },
  { zip: "45208", city: "Cincinnati", state: "OH", lat: 39.135, lng: -84.405, median_age: 37, median_income: 61000, unemployment_rate: 0.045, poverty_rate: 0.12, vacancy_rate: 0.08, foreclosure_count: 18, foreclosure_rate: 0.02, absentee_owner_rate: 0.24, tax_delinquency_rate: 0.028, code_violation_count: 95, housing_stock_median_year: 1968, population_change_pct: 0.6, affordability_stress_score: 44 },
  { zip: "45209", city: "Cincinnati", state: "OH", lat: 39.155, lng: -84.42, median_age: 39, median_income: 67000, unemployment_rate: 0.04, poverty_rate: 0.1, vacancy_rate: 0.07, foreclosure_count: 14, foreclosure_rate: 0.016, absentee_owner_rate: 0.22, tax_delinquency_rate: 0.022, code_violation_count: 80, housing_stock_median_year: 1972, population_change_pct: 0.7, affordability_stress_score: 38 },
  { zip: "45211", city: "Cincinnati", state: "OH", lat: 39.175, lng: -84.598, median_age: 36, median_income: 47000, unemployment_rate: 0.07, poverty_rate: 0.21, vacancy_rate: 0.11, foreclosure_count: 35, foreclosure_rate: 0.034, absentee_owner_rate: 0.34, tax_delinquency_rate: 0.05, code_violation_count: 175, housing_stock_median_year: 1956, population_change_pct: 0.15, affordability_stress_score: 62 },
  { zip: "45212", city: "Cincinnati", state: "OH", lat: 39.155, lng: -84.54, median_age: 35, median_income: 43000, unemployment_rate: 0.075, poverty_rate: 0.23, vacancy_rate: 0.13, foreclosure_count: 40, foreclosure_rate: 0.04, absentee_owner_rate: 0.37, tax_delinquency_rate: 0.058, code_violation_count: 205, housing_stock_median_year: 1944, population_change_pct: 0.25, affordability_stress_score: 70 },
  { zip: "45214", city: "Cincinnati", state: "OH", lat: 39.115, lng: -84.548, median_age: 33, median_income: 36000, unemployment_rate: 0.095, poverty_rate: 0.32, vacancy_rate: 0.19, foreclosure_count: 52, foreclosure_rate: 0.05, absentee_owner_rate: 0.46, tax_delinquency_rate: 0.09, code_violation_count: 290, housing_stock_median_year: 1918, population_change_pct: -0.5, affordability_stress_score: 88 },
  { zip: "45215", city: "Cincinnati", state: "OH", lat: 39.22, lng: -84.46, median_age: 41, median_income: 58000, unemployment_rate: 0.048, poverty_rate: 0.14, vacancy_rate: 0.09, foreclosure_count: 24, foreclosure_rate: 0.028, absentee_owner_rate: 0.29, tax_delinquency_rate: 0.04, code_violation_count: 130, housing_stock_median_year: 1964, population_change_pct: 0.35, affordability_stress_score: 48 },
  { zip: "45217", city: "Cincinnati", state: "OH", lat: 39.165, lng: -84.55, median_age: 22, median_income: 34000, unemployment_rate: 0.07, poverty_rate: 0.35, vacancy_rate: 0.21, foreclosure_count: 30, foreclosure_rate: 0.035, absentee_owner_rate: 0.52, tax_delinquency_rate: 0.055, code_violation_count: 240, housing_stock_median_year: 1960, population_change_pct: 1.2, affordability_stress_score: 76, note: "Student-heavy — interpret age structure carefully." },
  { zip: "45219", city: "Cincinnati", state: "OH", lat: 39.14, lng: -84.51, median_age: 30, median_income: 40000, unemployment_rate: 0.065, poverty_rate: 0.27, vacancy_rate: 0.15, foreclosure_count: 26, foreclosure_rate: 0.03, absentee_owner_rate: 0.4, tax_delinquency_rate: 0.048, code_violation_count: 210, housing_stock_median_year: 1925, population_change_pct: 0.9, affordability_stress_score: 74 },
  { zip: "45220", city: "Cincinnati", state: "OH", lat: 39.165, lng: -84.585, median_age: 38, median_income: 72000, unemployment_rate: 0.038, poverty_rate: 0.09, vacancy_rate: 0.06, foreclosure_count: 12, foreclosure_rate: 0.014, absentee_owner_rate: 0.2, tax_delinquency_rate: 0.018, code_violation_count: 60, housing_stock_median_year: 1978, population_change_pct: 0.45, affordability_stress_score: 32 },
  { zip: "45223", city: "Cincinnati", state: "OH", lat: 39.195, lng: -84.55, median_age: 42, median_income: 51000, unemployment_rate: 0.055, poverty_rate: 0.17, vacancy_rate: 0.1, foreclosure_count: 30, foreclosure_rate: 0.03, absentee_owner_rate: 0.31, tax_delinquency_rate: 0.042, code_violation_count: 150, housing_stock_median_year: 1950, population_change_pct: -0.1, affordability_stress_score: 58 },
  { zip: "45224", city: "Cincinnati", state: "OH", lat: 39.205, lng: -84.52, median_age: 43, median_income: 56000, unemployment_rate: 0.05, poverty_rate: 0.13, vacancy_rate: 0.08, foreclosure_count: 20, foreclosure_rate: 0.022, absentee_owner_rate: 0.26, tax_delinquency_rate: 0.032, code_violation_count: 110, housing_stock_median_year: 1960, population_change_pct: 0.05, affordability_stress_score: 46 },
  { zip: "45225", city: "Cincinnati", state: "OH", lat: 39.18, lng: -84.58, median_age: 39, median_income: 44000, unemployment_rate: 0.072, poverty_rate: 0.22, vacancy_rate: 0.13, foreclosure_count: 36, foreclosure_rate: 0.036, absentee_owner_rate: 0.35, tax_delinquency_rate: 0.052, code_violation_count: 185, housing_stock_median_year: 1942, population_change_pct: -0.2, affordability_stress_score: 66 },
  { zip: "45226", city: "Cincinnati", state: "OH", lat: 39.125, lng: -84.445, median_age: 34, median_income: 62000, unemployment_rate: 0.042, poverty_rate: 0.11, vacancy_rate: 0.07, foreclosure_count: 16, foreclosure_rate: 0.018, absentee_owner_rate: 0.25, tax_delinquency_rate: 0.025, code_violation_count: 88, housing_stock_median_year: 1970, population_change_pct: 0.55, affordability_stress_score: 40 },
  { zip: "45227", city: "Cincinnati", state: "OH", lat: 39.165, lng: -84.395, median_age: 45, median_income: 78000, unemployment_rate: 0.035, poverty_rate: 0.07, vacancy_rate: 0.05, foreclosure_count: 10, foreclosure_rate: 0.012, absentee_owner_rate: 0.18, tax_delinquency_rate: 0.015, code_violation_count: 45, housing_stock_median_year: 1982, population_change_pct: 0.3, affordability_stress_score: 28 },
  { zip: "45229", city: "Cincinnati", state: "OH", lat: 39.155, lng: -84.475, median_age: 37, median_income: 35000, unemployment_rate: 0.11, poverty_rate: 0.33, vacancy_rate: 0.2, foreclosure_count: 58, foreclosure_rate: 0.055, absentee_owner_rate: 0.43, tax_delinquency_rate: 0.095, code_violation_count: 320, housing_stock_median_year: 1932, population_change_pct: -0.8, affordability_stress_score: 90 },
  { zip: "45230", city: "Cincinnati", state: "OH", lat: 39.095, lng: -84.395, median_age: 44, median_income: 68000, unemployment_rate: 0.04, poverty_rate: 0.09, vacancy_rate: 0.06, foreclosure_count: 14, foreclosure_rate: 0.015, absentee_owner_rate: 0.21, tax_delinquency_rate: 0.02, code_violation_count: 70, housing_stock_median_year: 1975, population_change_pct: 0.25, affordability_stress_score: 36 },
  { zip: "45232", city: "Cincinnati", state: "OH", lat: 39.235, lng: -84.52, median_age: 36, median_income: 49000, unemployment_rate: 0.06, poverty_rate: 0.19, vacancy_rate: 0.11, foreclosure_count: 32, foreclosure_rate: 0.031, absentee_owner_rate: 0.32, tax_delinquency_rate: 0.046, code_violation_count: 165, housing_stock_median_year: 1968, population_change_pct: 0.2, affordability_stress_score: 60 },
  { zip: "45233", city: "Cincinnati", state: "OH", lat: 39.105, lng: -84.62, median_age: 41, median_income: 88000, unemployment_rate: 0.032, poverty_rate: 0.05, vacancy_rate: 0.04, foreclosure_count: 8, foreclosure_rate: 0.009, absentee_owner_rate: 0.15, tax_delinquency_rate: 0.012, code_violation_count: 35, housing_stock_median_year: 1988, population_change_pct: 0.4, affordability_stress_score: 22 },
  { zip: "45236", city: "Cincinnati", state: "OH", lat: 39.205, lng: -84.38, median_age: 46, median_income: 92000, unemployment_rate: 0.03, poverty_rate: 0.04, vacancy_rate: 0.035, foreclosure_count: 6, foreclosure_rate: 0.007, absentee_owner_rate: 0.14, tax_delinquency_rate: 0.01, code_violation_count: 28, housing_stock_median_year: 1992, population_change_pct: 0.5, affordability_stress_score: 18 },
  { zip: "45237", city: "Cincinnati", state: "OH", lat: 39.215, lng: -84.58, median_age: 40, median_income: 57000, unemployment_rate: 0.052, poverty_rate: 0.15, vacancy_rate: 0.09, foreclosure_count: 22, foreclosure_rate: 0.024, absentee_owner_rate: 0.27, tax_delinquency_rate: 0.038, code_violation_count: 120, housing_stock_median_year: 1965, population_change_pct: 0.1, affordability_stress_score: 50 },
  { zip: "45238", city: "Cincinnati", state: "OH", lat: 39.12, lng: -84.62, median_age: 39, median_income: 64000, unemployment_rate: 0.045, poverty_rate: 0.11, vacancy_rate: 0.07, foreclosure_count: 18, foreclosure_rate: 0.019, absentee_owner_rate: 0.23, tax_delinquency_rate: 0.028, code_violation_count: 85, housing_stock_median_year: 1974, population_change_pct: 0.35, affordability_stress_score: 42 },
  { zip: "45248", city: "Cincinnati", state: "OH", lat: 39.15, lng: -84.655, median_age: 42, median_income: 102000, unemployment_rate: 0.028, poverty_rate: 0.04, vacancy_rate: 0.04, foreclosure_count: 7, foreclosure_rate: 0.008, absentee_owner_rate: 0.12, tax_delinquency_rate: 0.01, code_violation_count: 40, housing_stock_median_year: 1995, population_change_pct: 0.55, affordability_stress_score: 15 },
  { zip: "45251", city: "Cincinnati", state: "OH", lat: 39.265, lng: -84.6, median_age: 38, median_income: 76000, unemployment_rate: 0.038, poverty_rate: 0.08, vacancy_rate: 0.055, foreclosure_count: 12, foreclosure_rate: 0.013, absentee_owner_rate: 0.19, tax_delinquency_rate: 0.02, code_violation_count: 55, housing_stock_median_year: 1985, population_change_pct: 0.65, affordability_stress_score: 30 },
  { zip: "45255", city: "Cincinnati", state: "OH", lat: 39.065, lng: -84.345, median_age: 37, median_income: 71000, unemployment_rate: 0.04, poverty_rate: 0.09, vacancy_rate: 0.065, foreclosure_count: 15, foreclosure_rate: 0.017, absentee_owner_rate: 0.22, tax_delinquency_rate: 0.022, code_violation_count: 72, housing_stock_median_year: 1980, population_change_pct: 0.5, affordability_stress_score: 34 },
  { zip: "41071", city: "Newport", state: "KY", lat: 39.09, lng: -84.495, median_age: 35, median_income: 47000, unemployment_rate: 0.065, poverty_rate: 0.21, vacancy_rate: 0.12, foreclosure_count: 25, foreclosure_rate: 0.029, absentee_owner_rate: 0.36, tax_delinquency_rate: 0.048, code_violation_count: 155, housing_stock_median_year: 1945, population_change_pct: 0.8, affordability_stress_score: 64 },
  { zip: "41073", city: "Bellevue", state: "KY", lat: 39.105, lng: -84.48, median_age: 40, median_income: 55000, unemployment_rate: 0.052, poverty_rate: 0.14, vacancy_rate: 0.09, foreclosure_count: 18, foreclosure_rate: 0.021, absentee_owner_rate: 0.28, tax_delinquency_rate: 0.035, code_violation_count: 98, housing_stock_median_year: 1958, population_change_pct: 0.2, affordability_stress_score: 48 },
  { zip: "45040", city: "Mason", state: "OH", lat: 39.36, lng: -84.31, median_age: 39, median_income: 105000, unemployment_rate: 0.03, poverty_rate: 0.04, vacancy_rate: 0.045, foreclosure_count: 9, foreclosure_rate: 0.009, absentee_owner_rate: 0.16, tax_delinquency_rate: 0.012, code_violation_count: 42, housing_stock_median_year: 1998, population_change_pct: 1.1, affordability_stress_score: 18 },
  { zip: "45069", city: "West Chester", state: "OH", lat: 39.33, lng: -84.41, median_age: 38, median_income: 98000, unemployment_rate: 0.032, poverty_rate: 0.05, vacancy_rate: 0.05, foreclosure_count: 11, foreclosure_rate: 0.011, absentee_owner_rate: 0.17, tax_delinquency_rate: 0.014, code_violation_count: 48, housing_stock_median_year: 1994, population_change_pct: 0.9, affordability_stress_score: 20 },
  { zip: "47025", city: "Lawrenceburg", state: "IN", lat: 39.095, lng: -84.87, median_age: 41, median_income: 58000, unemployment_rate: 0.048, poverty_rate: 0.13, vacancy_rate: 0.085, foreclosure_count: 20, foreclosure_rate: 0.023, absentee_owner_rate: 0.27, tax_delinquency_rate: 0.034, code_violation_count: 105, housing_stock_median_year: 1972, population_change_pct: 0.35, affordability_stress_score: 46 },
  /* —— Additional Cincinnati / NKY / Butler corridor (still demo fiction) —— */
  { zip: "45213", city: "Cincinnati", state: "OH", lat: 39.162, lng: -84.424, median_age: 37, median_income: 54000, unemployment_rate: 0.058, poverty_rate: 0.19, vacancy_rate: 0.12, foreclosure_count: 31, foreclosure_rate: 0.034, absentee_owner_rate: 0.32, tax_delinquency_rate: 0.05, code_violation_count: 168, housing_stock_median_year: 1954, population_change_pct: 0.15, affordability_stress_score: 58 },
  { zip: "45216", city: "Cincinnati", state: "OH", lat: 39.128, lng: -84.548, median_age: 36, median_income: 44000, unemployment_rate: 0.072, poverty_rate: 0.24, vacancy_rate: 0.14, foreclosure_count: 41, foreclosure_rate: 0.041, absentee_owner_rate: 0.39, tax_delinquency_rate: 0.062, code_violation_count: 228, housing_stock_median_year: 1936, population_change_pct: -0.15, affordability_stress_score: 72 },
  { zip: "45218", city: "Cincinnati", state: "OH", lat: 39.198, lng: -84.52, median_age: 39, median_income: 62000, unemployment_rate: 0.048, poverty_rate: 0.13, vacancy_rate: 0.09, foreclosure_count: 21, foreclosure_rate: 0.024, absentee_owner_rate: 0.27, tax_delinquency_rate: 0.036, code_violation_count: 118, housing_stock_median_year: 1966, population_change_pct: 0.4, affordability_stress_score: 46 },
  { zip: "45222", city: "Cincinnati", state: "OH", lat: 39.138, lng: -84.536, median_age: 34, median_income: 37000, unemployment_rate: 0.088, poverty_rate: 0.29, vacancy_rate: 0.17, foreclosure_count: 46, foreclosure_rate: 0.046, absentee_owner_rate: 0.42, tax_delinquency_rate: 0.078, code_violation_count: 265, housing_stock_median_year: 1922, population_change_pct: -0.2, affordability_stress_score: 84 },
  { zip: "45231", city: "Cincinnati", state: "OH", lat: 39.248, lng: -84.562, median_age: 41, median_income: 53000, unemployment_rate: 0.056, poverty_rate: 0.18, vacancy_rate: 0.1, foreclosure_count: 29, foreclosure_rate: 0.029, absentee_owner_rate: 0.3, tax_delinquency_rate: 0.044, code_violation_count: 152, housing_stock_median_year: 1958, population_change_pct: 0.05, affordability_stress_score: 56 },
  { zip: "45239", city: "Cincinnati", state: "OH", lat: 39.218, lng: -84.548, median_age: 40, median_income: 50000, unemployment_rate: 0.06, poverty_rate: 0.2, vacancy_rate: 0.11, foreclosure_count: 33, foreclosure_rate: 0.032, absentee_owner_rate: 0.33, tax_delinquency_rate: 0.049, code_violation_count: 178, housing_stock_median_year: 1962, population_change_pct: 0.1, affordability_stress_score: 62 },
  { zip: "45240", city: "Cincinnati", state: "OH", lat: 39.278, lng: -84.598, median_age: 38, median_income: 58000, unemployment_rate: 0.05, poverty_rate: 0.14, vacancy_rate: 0.085, foreclosure_count: 24, foreclosure_rate: 0.026, absentee_owner_rate: 0.28, tax_delinquency_rate: 0.038, code_violation_count: 128, housing_stock_median_year: 1970, population_change_pct: 0.45, affordability_stress_score: 48 },
  { zip: "45241", city: "Cincinnati", state: "OH", lat: 39.252, lng: -84.412, median_age: 43, median_income: 74000, unemployment_rate: 0.04, poverty_rate: 0.09, vacancy_rate: 0.065, foreclosure_count: 16, foreclosure_rate: 0.018, absentee_owner_rate: 0.22, tax_delinquency_rate: 0.026, code_violation_count: 88, housing_stock_median_year: 1980, population_change_pct: 0.35, affordability_stress_score: 36 },
  { zip: "45242", city: "Cincinnati", state: "OH", lat: 39.228, lng: -84.352, median_age: 44, median_income: 82000, unemployment_rate: 0.036, poverty_rate: 0.07, vacancy_rate: 0.055, foreclosure_count: 13, foreclosure_rate: 0.015, absentee_owner_rate: 0.2, tax_delinquency_rate: 0.022, code_violation_count: 72, housing_stock_median_year: 1986, population_change_pct: 0.5, affordability_stress_score: 30 },
  { zip: "45243", city: "Cincinnati", state: "OH", lat: 39.198, lng: -84.328, median_age: 45, median_income: 88000, unemployment_rate: 0.032, poverty_rate: 0.06, vacancy_rate: 0.048, foreclosure_count: 11, foreclosure_rate: 0.012, absentee_owner_rate: 0.18, tax_delinquency_rate: 0.018, code_violation_count: 58, housing_stock_median_year: 1990, population_change_pct: 0.55, affordability_stress_score: 26 },
  { zip: "45244", city: "Cincinnati", state: "OH", lat: 39.128, lng: -84.328, median_age: 42, median_income: 76000, unemployment_rate: 0.042, poverty_rate: 0.1, vacancy_rate: 0.07, foreclosure_count: 19, foreclosure_rate: 0.021, absentee_owner_rate: 0.25, tax_delinquency_rate: 0.03, code_violation_count: 98, housing_stock_median_year: 1976, population_change_pct: 0.4, affordability_stress_score: 38 },
  { zip: "45245", city: "Cincinnati", state: "OH", lat: 39.088, lng: -84.278, median_age: 36, median_income: 69000, unemployment_rate: 0.045, poverty_rate: 0.11, vacancy_rate: 0.075, foreclosure_count: 17, foreclosure_rate: 0.019, absentee_owner_rate: 0.24, tax_delinquency_rate: 0.028, code_violation_count: 92, housing_stock_median_year: 1984, population_change_pct: 0.55, affordability_stress_score: 34 },
  { zip: "45246", city: "Cincinnati", state: "OH", lat: 39.068, lng: -84.318, median_age: 39, median_income: 72000, unemployment_rate: 0.041, poverty_rate: 0.095, vacancy_rate: 0.068, foreclosure_count: 15, foreclosure_rate: 0.017, absentee_owner_rate: 0.23, tax_delinquency_rate: 0.025, code_violation_count: 84, housing_stock_median_year: 1982, population_change_pct: 0.48, affordability_stress_score: 32 },
  { zip: "45247", city: "Cincinnati", state: "OH", lat: 39.248, lng: -84.638, median_age: 41, median_income: 61000, unemployment_rate: 0.049, poverty_rate: 0.15, vacancy_rate: 0.09, foreclosure_count: 23, foreclosure_rate: 0.025, absentee_owner_rate: 0.29, tax_delinquency_rate: 0.04, code_violation_count: 132, housing_stock_median_year: 1968, population_change_pct: 0.2, affordability_stress_score: 52 },
  { zip: "45249", city: "Cincinnati", state: "OH", lat: 39.268, lng: -84.322, median_age: 41, median_income: 95000, unemployment_rate: 0.03, poverty_rate: 0.05, vacancy_rate: 0.045, foreclosure_count: 10, foreclosure_rate: 0.011, absentee_owner_rate: 0.16, tax_delinquency_rate: 0.016, code_violation_count: 46, housing_stock_median_year: 1993, population_change_pct: 0.75, affordability_stress_score: 22 },
  { zip: "45252", city: "Cincinnati", state: "OH", lat: 39.288, lng: -84.382, median_age: 40, median_income: 89000, unemployment_rate: 0.033, poverty_rate: 0.055, vacancy_rate: 0.05, foreclosure_count: 12, foreclosure_rate: 0.013, absentee_owner_rate: 0.17, tax_delinquency_rate: 0.019, code_violation_count: 52, housing_stock_median_year: 1991, population_change_pct: 0.65, affordability_stress_score: 24 },
  { zip: "41011", city: "Covington", state: "KY", lat: 39.084, lng: -84.509, median_age: 36, median_income: 45000, unemployment_rate: 0.068, poverty_rate: 0.22, vacancy_rate: 0.13, foreclosure_count: 34, foreclosure_rate: 0.033, absentee_owner_rate: 0.35, tax_delinquency_rate: 0.055, code_violation_count: 198, housing_stock_median_year: 1942, population_change_pct: 0.35, affordability_stress_score: 68 },
  { zip: "45011", city: "Hamilton", state: "OH", lat: 39.4, lng: -84.56, median_age: 38, median_income: 56000, unemployment_rate: 0.052, poverty_rate: 0.16, vacancy_rate: 0.095, foreclosure_count: 27, foreclosure_rate: 0.028, absentee_owner_rate: 0.3, tax_delinquency_rate: 0.042, code_violation_count: 142, housing_stock_median_year: 1964, population_change_pct: 0.25, affordability_stress_score: 54 },
  { zip: "45013", city: "Fairfield", state: "OH", lat: 39.33, lng: -84.55, median_age: 39, median_income: 72000, unemployment_rate: 0.044, poverty_rate: 0.1, vacancy_rate: 0.07, foreclosure_count: 18, foreclosure_rate: 0.02, absentee_owner_rate: 0.24, tax_delinquency_rate: 0.03, code_violation_count: 96, housing_stock_median_year: 1988, population_change_pct: 0.55, affordability_stress_score: 36 },
  { zip: "45015", city: "Hamilton", state: "OH", lat: 39.37, lng: -84.52, median_age: 37, median_income: 51000, unemployment_rate: 0.057, poverty_rate: 0.19, vacancy_rate: 0.11, foreclosure_count: 30, foreclosure_rate: 0.031, absentee_owner_rate: 0.32, tax_delinquency_rate: 0.047, code_violation_count: 168, housing_stock_median_year: 1972, population_change_pct: 0.15, affordability_stress_score: 58 },
  { zip: "45044", city: "Middletown", state: "OH", lat: 39.515, lng: -84.398, median_age: 40, median_income: 48000, unemployment_rate: 0.062, poverty_rate: 0.2, vacancy_rate: 0.12, foreclosure_count: 36, foreclosure_rate: 0.036, absentee_owner_rate: 0.34, tax_delinquency_rate: 0.052, code_violation_count: 188, housing_stock_median_year: 1960, population_change_pct: 0.05, affordability_stress_score: 62 },
];

/** How many ZCTAs ship in the bundled demo (shown in UI; grows when SEED_ZIPS grows). */
export const DEMO_BUNDLED_ZIP_COUNT = SEED_ZIPS.length;

/** ZIPs included in the bundled Cincinnati demo (also the default ACS metro pull list). */
export const DEMO_ZIP_CODES: string[] = SEED_ZIPS.map((z) => z.zip);

/** Lat/lng, city, state, county for a demo ZIP — reused when hydrating Census ACS rows. */
export function getDemoZipPlacement(zip: string): {
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  county_fips: string;
  county_name: string;
} | null {
  const row = SEED_ZIPS.find((z) => z.zip === zip);
  if (!row) return null;
  const c = countyForZip(zip);
  return {
    city: row.city,
    state: row.state,
    latitude: row.lat,
    longitude: row.lng,
    county_fips: c.fips,
    county_name: c.name,
  };
}

/** Demo county assignment for Cincinnati-area ZIPs (approximate for choropleth rollups). */
function countyForZip(zip: string): { fips: string; name: string } {
  if (zip === "45040") return { fips: "39165", name: "Warren" };
  if (zip === "45069") return { fips: "39017", name: "Butler" };
  if (["45011", "45013", "45015", "45044"].includes(zip)) return { fips: "39017", name: "Butler" };
  if (zip === "45255") return { fips: "39025", name: "Clermont" };
  if (zip === "41071" || zip === "41073") return { fips: "21037", name: "Campbell" };
  if (zip === "41011") return { fips: "21117", name: "Kenton" };
  if (zip === "47025") return { fips: "18029", name: "Dearborn" };
  return { fips: "39061", name: "Hamilton" };
}

function toArea(z: SeedZip): ZipArea {
  const c = countyForZip(z.zip);
  return {
    id: `zip-${z.zip}`,
    zip_code: z.zip,
    city: z.city,
    state: z.state,
    latitude: z.lat,
    longitude: z.lng,
    county_fips: c.fips,
    county_name: c.name,
    geojson_reference: null,
    market_id: DEMO_MARKETS[0]!.id,
    created_at: T,
  };
}

function toMetrics(areaId: string, z: SeedZip): ZipMetrics {
  return {
    id: `metrics-${z.zip}`,
    zip_area_id: areaId,
    median_age: z.median_age,
    median_income: z.median_income,
    unemployment_rate: z.unemployment_rate,
    poverty_rate: z.poverty_rate,
    vacancy_rate: z.vacancy_rate,
    foreclosure_count: z.foreclosure_count,
    foreclosure_rate: z.foreclosure_rate,
    absentee_owner_rate: z.absentee_owner_rate,
    tax_delinquency_rate: z.tax_delinquency_rate,
    code_violation_count: z.code_violation_count,
    housing_stock_median_year: z.housing_stock_median_year,
    population_change_pct: z.population_change_pct,
    affordability_stress_score: z.affordability_stress_score,
    raw_source_date: DEMO_LAST_REFRESH,
    created_at: T,
    updated_at: T,
  };
}

export const DEMO_ZIP_AREAS: ZipArea[] = SEED_ZIPS.map(toArea);

export const DEMO_ZIP_METRICS: ZipMetrics[] = SEED_ZIPS.map((z) => toMetrics(`zip-${z.zip}`, z));

/** Metrics row from the bundled Cincinnati demo for this ZIP, if any (used to fill gaps in Micro-market mock mode). */
export function getDemoZipMetricsPrototype(zip: string): ZipMetrics | null {
  const id = `zip-${zip.trim()}`;
  return DEMO_ZIP_METRICS.find((m) => m.zip_area_id === id) ?? null;
}

export const DEMO_NOTES_SEED = SEED_ZIPS.filter((z) => z.note)
  .map((z) => ({
    id: `note-${z.zip}`,
    related_zip_area_id: `zip-${z.zip}`,
    title: "Analyst note (demo)",
    body: z.note!,
    created_at: T,
  }));
