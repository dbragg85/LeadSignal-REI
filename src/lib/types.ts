/** Domain types aligned with the planned Supabase schema (MVP uses in-memory + localStorage). */

export type Market = {
  id: string;
  city: string;
  state: string;
  market_name: string;
  created_at: string;
};

export type ZipArea = {
  id: string;
  zip_code: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  /** Five-digit county FIPS (when known) — used for county choropleth rollups. */
  county_fips?: string | null;
  county_name?: string | null;
  geojson_reference?: string | null;
  market_id?: string | null;
  created_at: string;
};

export type ZipMetrics = {
  id: string;
  zip_area_id: string;
  median_age: number | null;
  median_income: number | null;
  unemployment_rate: number | null;
  poverty_rate: number | null;
  vacancy_rate: number | null;
  foreclosure_count: number | null;
  foreclosure_rate: number | null;
  absentee_owner_rate: number | null;
  tax_delinquency_rate: number | null;
  code_violation_count: number | null;
  housing_stock_median_year: number | null;
  population_change_pct: number | null;
  affordability_stress_score: number | null;
  raw_source_date: string | null;
  created_at: string;
  updated_at: string;
};

export type ZipScoreRow = {
  id: string;
  zip_area_id: string;
  total_score: number;
  /** Null when foreclosure / tax / code inputs are all missing (not the same as “zero distress”). */
  distress_score: number | null;
  /** Null when absentee-owner rate is missing. */
  ownership_transition_score: number | null;
  economic_pressure_score: number;
  housing_condition_score: number;
  rationale_summary: string;
  created_at: string;
  updated_at: string;
};

export type SourceRegistryEntry = {
  id: string;
  source_name: string;
  source_type: string;
  access_type: "free" | "paid" | "mixed";
  coverage_area: string;
  fields_supported: string;
  update_method: string;
  status: "active" | "planned" | "optional";
  notes: string;
};

export type Note = {
  id: string;
  related_zip_area_id: string;
  title: string;
  body: string;
  created_at: string;
};

/**
 * Seller / property contact rows **you** import (inbound lead, mail reply, licensed list export, etc.).
 * LeadSignal does not fetch, verify, or append owner identity from third parties.
 */
export type ProspectLead = {
  id: string;
  address_line1: string;
  city: string;
  state: string;
  zip_code: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  /** How you obtained the row (your record-keeping). */
  lead_source: string | null;
  notes: string | null;
  created_at: string;
};

/** Adjustable scoring weights (0–1 each; recomputed to sum to 1 when persisting). */
export type ScoringWeights = {
  foreclosure_distress: number;
  absentee_ownership: number;
  vacancy: number;
  unemployment: number;
  income_band_stress: number;
  housing_stock_age: number;
  demographic_structure: number;
  tax_code_signals: number;
};

export type MapColorScale = {
  low: string;
  mid: string;
  high: string;
};

export type ThresholdConfig = {
  /** Income below this (USD) contributes more to income_band_stress signal */
  income_stress_ceiling: number;
  /** Year built median before this year increases housing_stock_age signal */
  housing_old_before_year: number;
};

export type AppSettings = {
  scoringWeights: ScoringWeights;
  useDemoData: boolean;
  mapColors: MapColorScale;
  thresholds: ThresholdConfig;
  /** Toggle planned sources in scoring assumptions (documentation only for MVP) */
  sourceAvailability: Record<string, boolean>;
};

export type MetricFilters = {
  median_age: [number, number];
  median_income: [number, number];
  unemployment_rate: [number, number];
  vacancy_rate: [number, number];
  foreclosure_rate: [number, number];
  tax_delinquency_rate: [number, number];
  code_violation_count: [number, number];
  absentee_owner_rate: [number, number];
};

export type ZipEnriched = {
  area: ZipArea;
  metrics: ZipMetrics;
  score: ZipScoreRow;
};
