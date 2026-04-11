import type {
  AppSettings,
  MapColorScale,
  ScoringWeights,
  ThresholdConfig,
} from "@/lib/types";

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  foreclosure_distress: 0.2,
  absentee_ownership: 0.15,
  vacancy: 0.15,
  unemployment: 0.1,
  income_band_stress: 0.1,
  housing_stock_age: 0.1,
  demographic_structure: 0.1,
  tax_code_signals: 0.1,
};

export const DEFAULT_MAP_COLORS: MapColorScale = {
  low: "#93c5fd",
  mid: "#3b82f6",
  high: "#1e3a8a",
};

export const DEFAULT_THRESHOLDS: ThresholdConfig = {
  income_stress_ceiling: 62_000,
  housing_old_before_year: 1975,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  scoringWeights: DEFAULT_SCORING_WEIGHTS,
  useDemoData: true,
  mapColors: DEFAULT_MAP_COLORS,
  thresholds: DEFAULT_THRESHOLDS,
  sourceAvailability: {},
};

const SETTINGS_KEY = "leadsignal:settings:v1";

export function loadPersistedSettings(): Partial<AppSettings> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AppSettings>;
  } catch {
    return null;
  }
}

export function persistSettings(settings: AppSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* ignore quota */
  }
}

export function mergeSettings(partial: Partial<AppSettings> | null): AppSettings {
  if (!partial) return { ...DEFAULT_APP_SETTINGS, sourceAvailability: {} };
  return {
    ...DEFAULT_APP_SETTINGS,
    ...partial,
    scoringWeights: {
      ...DEFAULT_SCORING_WEIGHTS,
      ...partial.scoringWeights,
    },
    mapColors: { ...DEFAULT_MAP_COLORS, ...partial.mapColors },
    thresholds: { ...DEFAULT_THRESHOLDS, ...partial.thresholds },
    sourceAvailability: {
      ...DEFAULT_APP_SETTINGS.sourceAvailability,
      ...partial.sourceAvailability,
    },
  };
}

/** Renormalize weights so they sum to 1 */
export function normalizeWeights(w: ScoringWeights): ScoringWeights {
  const entries = Object.entries(w) as [keyof ScoringWeights, number][];
  const sum = entries.reduce((a, [, v]) => a + Math.max(0, v), 0) || 1;
  const out = { ...w };
  for (const k of Object.keys(out) as (keyof ScoringWeights)[]) {
    out[k] = Math.max(0, w[k]) / sum;
  }
  return out;
}
