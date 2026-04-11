import { getDemoZipMetricsPrototype } from "@/data/demo-seed";
import { normalizeWeights } from "@/lib/app-config";
import { buildDatasetStats, computeZipScore } from "@/lib/scoring";
import type { AppSettings, ZipEnriched, ZipMetrics } from "@/lib/types";

const FILL_KEYS: (keyof ZipMetrics)[] = [
  "median_age",
  "median_income",
  "unemployment_rate",
  "poverty_rate",
  "vacancy_rate",
  "foreclosure_count",
  "foreclosure_rate",
  "absentee_owner_rate",
  "tax_delinquency_rate",
  "code_violation_count",
  "housing_stock_median_year",
  "population_change_pct",
  "affordability_stress_score",
  "raw_source_date",
];

/**
 * For ZIPs in the bundled demo list: fill null metric fields from the demo prototype so Micro-market
 * can show distress/ownership scores and full peer percentiles. Does not change persisted app data.
 */
export function mergeZipMetricsWithDemoPrototype(metrics: ZipMetrics, zipCode: string): ZipMetrics {
  const demo = getDemoZipMetricsPrototype(zipCode);
  if (!demo) return metrics;
  const out: ZipMetrics = { ...metrics };
  for (const k of FILL_KEYS) {
    const cur = out[k];
    const dv = demo[k];
    if (cur == null && dv != null) {
      (out as Record<string, unknown>)[k as string] = dv as unknown;
    }
  }
  return out;
}

export function rescoredZipEnrichedList(
  peers: ZipEnriched[],
  settings: AppSettings,
  useMockMetricFill: boolean,
): ZipEnriched[] {
  if (!useMockMetricFill) return peers;
  const merged = peers.map((row) => ({
    ...row,
    metrics: mergeZipMetricsWithDemoPrototype(row.metrics, row.area.zip_code),
  }));
  const stats = buildDatasetStats(merged.map((r) => r.metrics));
  const w = normalizeWeights(settings.scoringWeights);
  const now = new Date().toISOString();
  return merged.map((row) => ({
    ...row,
    score: computeZipScore(row.area, row.metrics, w, stats, settings.thresholds, now),
  }));
}
