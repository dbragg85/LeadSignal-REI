import type {
  ScoringWeights,
  ThresholdConfig,
  ZipArea,
  ZipMetrics,
  ZipScoreRow,
} from "@/lib/types";

/** Percentile-friendly bounds for mock normalization (ACS-style ranges). */
export type DatasetStats = {
  median_age: { min: number; max: number };
  median_income: { min: number; max: number };
  unemployment_rate: { min: number; max: number };
  poverty_rate: { min: number; max: number };
  vacancy_rate: { min: number; max: number };
  foreclosure_rate: { min: number; max: number };
  absentee_owner_rate: { min: number; max: number };
  tax_delinquency_rate: { min: number; max: number };
  code_violation_count: { min: number; max: number };
  housing_stock_median_year: { min: number; max: number };
  affordability_stress_score: { min: number; max: number };
};

function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

/**
 * Linear normalize to 0–1 using dataset min/max. Returns null if value missing or degenerate range.
 */
export function normalizeMetric(
  value: number | null | undefined,
  min: number,
  max: number,
  invert = false,
): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (max <= min) return 0.5;
  let t = (value - min) / (max - min);
  if (invert) t = 1 - t;
  return clamp01(t);
}

function weightedAverage(pairs: { value: number | null; weight: number }[]) {
  let num = 0;
  let den = 0;
  for (const p of pairs) {
    if (p.value == null) continue;
    num += p.value * p.weight;
    den += p.weight;
  }
  if (den === 0) return null;
  return num / den;
}

export function buildDatasetStats(metricsList: ZipMetrics[]): DatasetStats {
  const pick = (key: keyof ZipMetrics) =>
    metricsList
      .map((m) => m[key])
      .filter((v): v is number => typeof v === "number" && Number.isFinite(v));

  const bounds = (vals: number[], fallback: [number, number]): { min: number; max: number } => {
    if (!vals.length) return { min: fallback[0], max: fallback[1] };
    return { min: Math.min(...vals), max: Math.max(...vals) };
  };

  return {
    median_age: bounds(pick("median_age"), [30, 55]),
    median_income: bounds(pick("median_income"), [35_000, 120_000]),
    unemployment_rate: bounds(pick("unemployment_rate"), [0.02, 0.18]),
    poverty_rate: bounds(pick("poverty_rate"), [0.05, 0.35]),
    vacancy_rate: bounds(pick("vacancy_rate"), [0.03, 0.22]),
    foreclosure_rate: bounds(pick("foreclosure_rate"), [0, 0.08]),
    absentee_owner_rate: bounds(pick("absentee_owner_rate"), [0.1, 0.55]),
    tax_delinquency_rate: bounds(pick("tax_delinquency_rate"), [0, 0.12]),
    code_violation_count: bounds(pick("code_violation_count"), [0, 400]),
    housing_stock_median_year: bounds(pick("housing_stock_median_year"), [1940, 2005]),
    affordability_stress_score: bounds(pick("affordability_stress_score"), [0, 100]),
  };
}

/**
 * Component scores 0–100 for transparency. Final score is weighted blend of components
 * where each component itself is a 0–100 blend of related normalized metrics.
 */
export function computeZipScore(
  area: ZipArea,
  metrics: ZipMetrics,
  weights: ScoringWeights,
  stats: DatasetStats,
  thresholds: ThresholdConfig,
  nowIso: string,
): ZipScoreRow {
  const n = {
    foreclosure: normalizeMetric(metrics.foreclosure_rate, stats.foreclosure_rate.min, stats.foreclosure_rate.max),
    tax: normalizeMetric(
      metrics.tax_delinquency_rate,
      stats.tax_delinquency_rate.min,
      stats.tax_delinquency_rate.max,
    ),
    code: normalizeMetric(
      metrics.code_violation_count,
      stats.code_violation_count.min,
      stats.code_violation_count.max,
    ),
    absentee: normalizeMetric(
      metrics.absentee_owner_rate,
      stats.absentee_owner_rate.min,
      stats.absentee_owner_rate.max,
    ),
    vacancy: normalizeMetric(metrics.vacancy_rate, stats.vacancy_rate.min, stats.vacancy_rate.max),
    unemployment: normalizeMetric(
      metrics.unemployment_rate,
      stats.unemployment_rate.min,
      stats.unemployment_rate.max,
    ),
    poverty: normalizeMetric(metrics.poverty_rate, stats.poverty_rate.min, stats.poverty_rate.max),
    incomeStress: (() => {
      if (metrics.median_income == null) return null;
      // Lower median household income (market-level) → higher structural stress signal (bounded).
      const t =
        (thresholds.income_stress_ceiling - metrics.median_income) / thresholds.income_stress_ceiling;
      return clamp01(t);
    })(),
    housingAge: (() => {
      if (metrics.housing_stock_median_year == null) return null;
      const t =
        (thresholds.housing_old_before_year - metrics.housing_stock_median_year) /
        (thresholds.housing_old_before_year - 1930);
      return clamp01(t);
    })(),
    medianAgeStructure: normalizeMetric(metrics.median_age, stats.median_age.min, stats.median_age.max),
    affordability: normalizeMetric(
      metrics.affordability_stress_score,
      stats.affordability_stress_score.min,
      stats.affordability_stress_score.max,
    ),
  };

  const distressSignal = weightedAverage([
    { value: n.foreclosure, weight: 0.45 },
    { value: n.tax, weight: 0.3 },
    { value: n.code, weight: 0.25 },
  ]);
  const taxCodeOnly = weightedAverage([
    { value: n.tax, weight: 0.55 },
    { value: n.code, weight: 0.45 },
  ]);

  const ownershipTransition = weightedAverage([{ value: n.absentee, weight: 1 }]);

  const incomeBandStress = weightedAverage([
    { value: n.poverty, weight: 0.35 },
    { value: n.incomeStress, weight: 0.45 },
    { value: n.affordability, weight: 0.2 },
  ]);

  /** Display-only blend for the dashboard “economic pressure” card */
  const economicPressure = weightedAverage([
    { value: n.unemployment, weight: 0.5 },
    { value: incomeBandStress, weight: 0.5 },
  ]);

  const housingCondition = weightedAverage([
    { value: n.vacancy, weight: 0.45 },
    { value: n.housingAge, weight: 0.55 },
  ]);

  const demographicStructure = n.medianAgeStructure;

  const componentPairs: { key: keyof ScoringWeights; value: number | null; groupScale: number }[] = [
    { key: "foreclosure_distress", value: distressSignal, groupScale: 100 },
    { key: "absentee_ownership", value: ownershipTransition, groupScale: 100 },
    { key: "vacancy", value: n.vacancy, groupScale: 100 },
    { key: "unemployment", value: n.unemployment, groupScale: 100 },
    { key: "income_band_stress", value: incomeBandStress, groupScale: 100 },
    { key: "housing_stock_age", value: n.housingAge, groupScale: 100 },
    { key: "demographic_structure", value: demographicStructure, groupScale: 100 },
    { key: "tax_code_signals", value: taxCodeOnly, groupScale: 100 },
  ];

  let total = 0;
  let wsum = 0;
  for (const c of componentPairs) {
    const w = weights[c.key];
    if (c.value == null || w === 0) continue;
    total += w * c.value * c.groupScale;
    wsum += w;
  }
  const totalScore = wsum === 0 ? 0 : Math.round(total / wsum);

  const distress_score =
    distressSignal == null ? null : Math.round(distressSignal * 100);
  const ownership_transition_score =
    ownershipTransition == null ? null : Math.round(ownershipTransition * 100);
  const economic_pressure_score = Math.round((economicPressure ?? 0) * 100);
  const housing_condition_score = Math.round((housingCondition ?? 0) * 100);

  const rationale_summary = buildRationale({
    n,
    weights,
    distress_score,
    ownership_transition_score,
    economic_pressure_score,
    housing_condition_score,
    area,
  });

  return {
    id: `score-${area.id}`,
    zip_area_id: area.id,
    total_score: totalScore,
    distress_score,
    ownership_transition_score,
    economic_pressure_score,
    housing_condition_score,
    rationale_summary,
    created_at: nowIso,
    updated_at: nowIso,
  };
}

type RationaleCtx = {
  n: Record<string, number | null>;
  weights: ScoringWeights;
  distress_score: number | null;
  ownership_transition_score: number | null;
  economic_pressure_score: number;
  housing_condition_score: number;
  area: ZipArea;
};

/**
 * Plain-English, market-level copy only (no personal targeting language).
 */
export function buildRationale(ctx: RationaleCtx): string {
  const factors: { label: string; score: number; weight: number; hasData: boolean }[] = [
    {
      label: "distress and filing activity (market-level)",
      score: ctx.distress_score ?? 0,
      weight: ctx.weights.foreclosure_distress,
      hasData: ctx.distress_score != null,
    },
    {
      label: "absentee ownership concentration",
      score: ctx.ownership_transition_score ?? 0,
      weight: ctx.weights.absentee_ownership,
      hasData: ctx.ownership_transition_score != null,
    },
    {
      label: "housing vacancy",
      score: Math.round((ctx.n.vacancy ?? 0) * 100),
      weight: ctx.weights.vacancy,
      hasData: ctx.n.vacancy != null,
    },
    {
      label: "unemployment (market stress)",
      score: Math.round((ctx.n.unemployment ?? 0) * 100),
      weight: ctx.weights.unemployment,
      hasData: ctx.n.unemployment != null,
    },
    {
      label: "economic and affordability pressure",
      score: ctx.economic_pressure_score,
      weight: ctx.weights.income_band_stress,
      hasData: true,
    },
    {
      label: "older housing stock (structural renewal signal)",
      score: Math.round((ctx.n.housingAge ?? 0) * 100),
      weight: ctx.weights.housing_stock_age,
      hasData: ctx.n.housingAge != null,
    },
    {
      label: "age structure of residents (context only)",
      score: Math.round((ctx.n.medianAgeStructure ?? 0) * 100),
      weight: ctx.weights.demographic_structure,
      hasData: ctx.n.medianAgeStructure != null,
    },
    {
      label: "tax delinquency and code enforcement activity",
      score: Math.round(((ctx.n.tax ?? 0) * 0.55 + (ctx.n.code ?? 0) * 0.45) * 100),
      weight: ctx.weights.tax_code_signals,
      hasData: ctx.n.tax != null || ctx.n.code != null,
    },
  ];

  const ranked = factors
    .filter((f) => f.weight > 0 && f.hasData)
    .sort((a, b) => b.score * b.weight - a.score * a.weight)
    .slice(0, 3)
    .map((f) => f.label);

  const loc = `${ctx.area.city}, ${ctx.area.state} ${ctx.area.zip_code}`;
  if (!ranked.length) {
    return `${loc}: Insufficient overlapping indicators to summarize — verify imported coverage for this ZIP.`;
  }
  return `${loc} ranks based on market structure: elevated signals around ${ranked.join(", ")}. Use as a screening layer before parcel-level research and outreach planning.`;
}
