"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_LAST_REFRESH,
  DEMO_MARKETS,
  DEMO_NOTES_SEED,
  DEMO_ZIP_AREAS,
  DEMO_ZIP_METRICS,
} from "@/data/demo-seed";
import { SOURCE_REGISTRY_SEED } from "@/data/source-registry-seed";
import {
  loadPersistedSettings,
  mergeSettings,
  normalizeWeights,
  persistSettings,
} from "@/lib/app-config";
import { CENSUS_AUTOLOAD_SKIP_SESSION_KEY } from "@/lib/census/constants";
import {
  buildDatasetStats,
  computeZipScore,
  type DatasetStats,
} from "@/lib/scoring";
import type {
  AppSettings,
  Market,
  MetricFilters,
  Note,
  ProspectLead,
  SourceRegistryEntry,
  ZipArea,
  ZipEnriched,
  ZipMetrics,
} from "@/lib/types";

type DatasetSnapshot = {
  markets: Market[];
  zipAreas: ZipArea[];
  zipMetrics: ZipMetrics[];
  notes: Note[];
  sourceRegistry: SourceRegistryEntry[];
};

const DATASET_KEY = "leadsignal:dataset:v1";
const FAVORITES_KEY = "leadsignal:favorites:v1";
const PROSPECTS_KEY = "leadsignal:prospects:v1";

function loadProspects(): ProspectLead[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PROSPECTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as ProspectLead[];
  } catch {
    return [];
  }
}

function saveProspects(rows: ProspectLead[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PROSPECTS_KEY, JSON.stringify(rows));
  } catch {
    /* quota */
  }
}

function loadDataset(): DatasetSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(DATASET_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DatasetSnapshot;
  } catch {
    return null;
  }
}

function saveDataset(s: DatasetSnapshot) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DATASET_KEY, JSON.stringify(s));
  } catch {
    /* quota */
  }
}

function defaultFilters(stats: DatasetStats | null): MetricFilters {
  const full = (min: number, max: number): [number, number] => [min, max];
  if (!stats) {
    return {
      median_age: [0, 100],
      median_income: [0, 500_000],
      unemployment_rate: [0, 1],
      vacancy_rate: [0, 1],
      foreclosure_rate: [0, 1],
      tax_delinquency_rate: [0, 1],
      code_violation_count: [0, 10_000],
      absentee_owner_rate: [0, 1],
    };
  }
  return {
    median_age: full(stats.median_age.min, stats.median_age.max),
    median_income: full(stats.median_income.min, stats.median_income.max),
    unemployment_rate: full(stats.unemployment_rate.min, stats.unemployment_rate.max),
    vacancy_rate: full(stats.vacancy_rate.min, stats.vacancy_rate.max),
    foreclosure_rate: full(stats.foreclosure_rate.min, stats.foreclosure_rate.max),
    tax_delinquency_rate: full(stats.tax_delinquency_rate.min, stats.tax_delinquency_rate.max),
    code_violation_count: full(stats.code_violation_count.min, stats.code_violation_count.max),
    absentee_owner_rate: full(stats.absentee_owner_rate.min, stats.absentee_owner_rate.max),
  };
}

function passesFilters(m: ZipMetrics, f: MetricFilters): boolean {
  const check = (
    val: number | null,
    range: [number, number],
    allowNull = true,
  ) => {
    if (val == null) return allowNull;
    return val >= range[0] && val <= range[1];
  };
  return (
    check(m.median_age, f.median_age) &&
    check(m.median_income, f.median_income) &&
    check(m.unemployment_rate, f.unemployment_rate) &&
    check(m.vacancy_rate, f.vacancy_rate) &&
    check(m.foreclosure_rate, f.foreclosure_rate) &&
    check(m.tax_delinquency_rate, f.tax_delinquency_rate) &&
    check(m.code_violation_count, f.code_violation_count) &&
    check(m.absentee_owner_rate, f.absentee_owner_rate)
  );
}

type AppDataContextValue = {
  settings: AppSettings;
  setSettings: (s: AppSettings) => void;
  updateWeights: (w: AppSettings["scoringWeights"]) => void;
  markets: Market[];
  enriched: ZipEnriched[];
  filtered: ZipEnriched[];
  stats: DatasetStats;
  lastRefreshLabel: string;
  notes: Note[];
  notesForZip: (zipAreaId: string) => Note[];
  sourceRegistry: SourceRegistryEntry[];
  favorites: string[];
  toggleFavorite: (zipAreaId: string) => void;
  filters: MetricFilters;
  setFilters: (f: MetricFilters) => void;
  resetFilters: () => void;
  importZipRows: (rows: { area: ZipArea; metrics: ZipMetrics }[]) => void;
  /** Replace ZIP rows with live Census ACS metrics; trims notes to returned ZIPs. */
  applyCensusLiveRows: (rows: { area: ZipArea; metrics: ZipMetrics }[]) => void;
  importSourceRows: (rows: SourceRegistryEntry[]) => void;
  importNoteRows: (rows: Note[]) => void;
  /** Append seller contacts you lawfully sourced (CSV). Not populated by LeadSignal. */
  importProspectRows: (rows: ProspectLead[]) => void;
  clearProspects: () => void;
  prospects: ProspectLead[];
  resetToDemo: () => void;
  useDemoData: boolean;
  setUseDemoData: (v: boolean) => void;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

function demoSnapshot(): DatasetSnapshot {
  return {
    markets: DEMO_MARKETS,
    zipAreas: DEMO_ZIP_AREAS,
    zipMetrics: DEMO_ZIP_METRICS,
    notes: DEMO_NOTES_SEED,
    sourceRegistry: SOURCE_REGISTRY_SEED,
  };
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<AppSettings>(() => ({
    ...mergeSettings(null),
  }));
  const [snapshot, setSnapshot] = useState<DatasetSnapshot>(() => demoSnapshot());
  const [filters, setFilters] = useState<MetricFilters | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [prospects, setProspects] = useState<ProspectLead[]>([]);

  useEffect(() => {
    const persisted = loadPersistedSettings();
    setSettingsState(mergeSettings(persisted));
    const ds = loadDataset();
    if (ds) {
      const { markets, zipAreas, zipMetrics, notes, sourceRegistry } = ds;
      setSnapshot({ markets, zipAreas, zipMetrics, notes, sourceRegistry });
    }
    try {
      const fav = localStorage.getItem(FAVORITES_KEY);
      if (fav) setFavorites(JSON.parse(fav) as string[]);
    } catch {
      /* ignore */
    }
    setProspects(loadProspects());
  }, []);

  useEffect(() => {
    persistSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveDataset(snapshot);
  }, [snapshot]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      /* ignore */
    }
  }, [favorites]);

  useEffect(() => {
    saveProspects(prospects);
  }, [prospects]);

  const setSettings = useCallback((s: AppSettings) => {
    setSettingsState({ ...s });
  }, []);

  const updateWeights = useCallback((w: AppSettings["scoringWeights"]) => {
    setSettingsState((prev) => ({
      ...prev,
      scoringWeights: w,
    }));
  }, []);

  const metricsByAreaId = useMemo(() => {
    const m = new Map<string, ZipMetrics>();
    for (const row of snapshot.zipMetrics) {
      m.set(row.zip_area_id, row);
    }
    return m;
  }, [snapshot.zipMetrics]);

  const stats = useMemo(
    () => buildDatasetStats(snapshot.zipMetrics),
    [snapshot.zipMetrics],
  );

  const enriched: ZipEnriched[] = useMemo(() => {
    const w = normalizeWeights(settings.scoringWeights);
    const now = new Date().toISOString();
    return snapshot.zipAreas
      .map((area) => {
        const metrics = metricsByAreaId.get(area.id);
        if (!metrics) return null;
        const score = computeZipScore(
          area,
          metrics,
          w,
          stats,
          settings.thresholds,
          now,
        );
        return { area, metrics, score };
      })
      .filter((x): x is ZipEnriched => x != null);
  }, [snapshot.zipAreas, metricsByAreaId, settings.scoringWeights, settings.thresholds, stats]);

  const lastRefreshLabel = useMemo(() => {
    const dates = snapshot.zipMetrics
      .map((m) => m.raw_source_date)
      .filter((d): d is string => !!d);
    if (!dates.length) return DEMO_LAST_REFRESH;
    return dates.sort().at(-1) ?? DEMO_LAST_REFRESH;
  }, [snapshot.zipMetrics]);

  useEffect(() => {
    if (filters === null) {
      setFilters(defaultFilters(stats));
    }
  }, [stats, filters]);

  const activeFilters = filters ?? defaultFilters(stats);

  const filtered = useMemo(
    () => enriched.filter((z) => passesFilters(z.metrics, activeFilters)),
    [enriched, activeFilters],
  );

  const notesForZip = useCallback(
    (zipAreaId: string) => snapshot.notes.filter((n) => n.related_zip_area_id === zipAreaId),
    [snapshot.notes],
  );

  const importZipRows = useCallback((rows: { area: ZipArea; metrics: ZipMetrics }[]) => {
    setSettingsState((prev) => ({ ...prev, useDemoData: false }));
    setSnapshot((prev) => {
      const byZip = new Map(prev.zipAreas.map((a) => [a.zip_code, a]));
      const metricsByArea = new Map(prev.zipMetrics.map((m) => [m.zip_area_id, m]));
      for (const { area, metrics } of rows) {
        byZip.set(area.zip_code, area);
        metricsByArea.set(area.id, metrics);
      }
      return {
        ...prev,
        zipAreas: Array.from(byZip.values()),
        zipMetrics: Array.from(metricsByArea.values()),
      };
    });
  }, []);

  const applyCensusLiveRows = useCallback((rows: { area: ZipArea; metrics: ZipMetrics }[]) => {
    const areaIds = new Set(rows.map((r) => r.area.id));
    setSettingsState((prev) => ({ ...prev, useDemoData: false }));
    setSnapshot((prev) => ({
      ...prev,
      markets: prev.markets.map((m) =>
        m.id === "mkt-cvg"
          ? { ...m, market_name: "Cincinnati MSA (ACS 2022 5yr)" }
          : m,
      ),
      zipAreas: rows.map((r) => r.area),
      zipMetrics: rows.map((r) => r.metrics),
      notes: prev.notes.filter((n) => areaIds.has(n.related_zip_area_id)),
    }));
    setFilters(null);
  }, []);

  const importSourceRows = useCallback((rows: SourceRegistryEntry[]) => {
    setSettingsState((prev) => ({ ...prev, useDemoData: false }));
    setSnapshot((prev) => ({
      ...prev,
      sourceRegistry: [...prev.sourceRegistry, ...rows],
    }));
  }, []);

  const importNoteRows = useCallback((rows: Note[]) => {
    setSettingsState((prev) => ({ ...prev, useDemoData: false }));
    setSnapshot((prev) => ({
      ...prev,
      notes: [...prev.notes, ...rows],
    }));
  }, []);

  const importProspectRows = useCallback((rows: ProspectLead[]) => {
    setProspects((prev) => [...prev, ...rows]);
  }, []);

  const clearProspects = useCallback(() => {
    setProspects([]);
  }, []);

  const resetToDemo = useCallback(() => {
    try {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem(CENSUS_AUTOLOAD_SKIP_SESSION_KEY, "1");
      }
    } catch {
      /* ignore */
    }
    setSnapshot(demoSnapshot());
    setSettingsState((prev) => ({ ...prev, useDemoData: true }));
  }, []);

  const setUseDemoData = useCallback((v: boolean) => {
    if (v) {
      try {
        if (typeof sessionStorage !== "undefined") {
          sessionStorage.setItem(CENSUS_AUTOLOAD_SKIP_SESSION_KEY, "1");
        }
      } catch {
        /* ignore */
      }
      setSnapshot(demoSnapshot());
    }
    setSettingsState((prev) => ({ ...prev, useDemoData: v }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters(stats));
  }, [stats]);

  const toggleFavorite = useCallback((zipAreaId: string) => {
    setFavorites((prev) =>
      prev.includes(zipAreaId) ? prev.filter((id) => id !== zipAreaId) : [...prev, zipAreaId],
    );
  }, []);

  const value: AppDataContextValue = {
    settings,
    setSettings,
    updateWeights,
    markets: snapshot.markets,
    enriched,
    filtered,
    stats,
    lastRefreshLabel,
    notes: snapshot.notes,
    notesForZip,
    sourceRegistry: snapshot.sourceRegistry,
    favorites,
    toggleFavorite,
    filters: activeFilters,
    setFilters,
    resetFilters,
    importZipRows,
    applyCensusLiveRows,
    importSourceRows,
    importNoteRows,
    importProspectRows,
    clearProspects,
    prospects,
    resetToDemo,
    useDemoData: settings.useDemoData,
    setUseDemoData,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
