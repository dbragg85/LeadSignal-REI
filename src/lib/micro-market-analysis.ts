import type { ZipEnriched, ZipMetrics } from "@/lib/types";

export type MetricStressRow = {
  id: string;
  label: string;
  valueDisplay: string;
  /** Approximate position vs peers: 0 = lowest in set, 100 = highest */
  percentileAmongPeers: number | null;
  /** Plain read for wholesaling homework */
  stressNote: string;
};

export type MicroMarketAnalysis = {
  zip_code: string;
  label: string;
  countyLine: string | null;
  composite: {
    score: number;
    rankAmongPeers: number;
    peerCount: number;
    bucket: "top" | "upper" | "middle" | "lower";
  };
  scoreComponents: {
    distress: number | null;
    ownership: number | null;
    economic: number;
    housing: number;
  };
  metricsVsPeers: MetricStressRow[];
  narrativeBullets: string[];
  fieldChecklist: string[];
  caveats: string[];
};

function pct(values: number[], target: number): number | null {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  let below = 0;
  for (const x of v) {
    if (x < target) below++;
  }
  return Math.round((below / v.length) * 100);
}

function fmtPct01(v: number | null): string {
  if (v == null) return "—";
  return `${(v * 100).toFixed(1)}%`;
}

function fmtMoney(v: number | null): string {
  if (v == null) return "—";
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 10_000) return `$${Math.round(v / 1000)}k`;
  return `$${v.toLocaleString()}`;
}

function peerValues(peers: ZipEnriched[], key: keyof ZipMetrics): number[] {
  return peers.map((p) => p.metrics[key]).filter((x): x is number => typeof x === "number" && Number.isFinite(x));
}

function bucketFromRank(rank: number, total: number): MicroMarketAnalysis["composite"]["bucket"] {
  if (total <= 1) return "middle";
  const p = rank / total;
  if (p <= 0.25) return "top";
  if (p <= 0.5) return "upper";
  if (p <= 0.75) return "middle";
  return "lower";
}

/**
 * ZIP-level “micro-market” view: how one ZIP sits vs every other ZIP **currently loaded** in the app (not census tracts).
 */
export function buildMicroMarketAnalysis(selected: ZipEnriched, peers: ZipEnriched[]): MicroMarketAnalysis {
  const peerCount = peers.length;
  const sorted = [...peers].sort((a, b) => b.score.total_score - a.score.total_score);
  const rankAmongPeers = sorted.findIndex((p) => p.area.id === selected.area.id) + 1 || peerCount;
  const bucket = bucketFromRank(rankAmongPeers - 1, peerCount);

  const { area, metrics, score } = selected;
  const countyLine =
    area.county_name && area.county_fips
      ? `${area.county_name} County (${area.state}) · FIPS ${area.county_fips}`
      : area.county_name
        ? `${area.county_name} (${area.state})`
        : null;

  const defs: {
    key: keyof ZipMetrics;
    label: string;
    format: (m: ZipMetrics) => string;
    higherIsMoreStress: boolean;
  }[] = [
    {
      key: "median_income",
      label: "Median household income",
      format: (m) => fmtMoney(m.median_income),
      higherIsMoreStress: false,
    },
    {
      key: "unemployment_rate",
      label: "Unemployment rate",
      format: (m) => fmtPct01(m.unemployment_rate),
      higherIsMoreStress: true,
    },
    {
      key: "poverty_rate",
      label: "Poverty rate",
      format: (m) => fmtPct01(m.poverty_rate),
      higherIsMoreStress: true,
    },
    {
      key: "vacancy_rate",
      label: "Housing vacancy rate",
      format: (m) => fmtPct01(m.vacancy_rate),
      higherIsMoreStress: true,
    },
    {
      key: "foreclosure_rate",
      label: "Foreclosure rate",
      format: (m) => fmtPct01(m.foreclosure_rate),
      higherIsMoreStress: true,
    },
    {
      key: "absentee_owner_rate",
      label: "Absentee-owner rate",
      format: (m) => fmtPct01(m.absentee_owner_rate),
      higherIsMoreStress: true,
    },
    {
      key: "tax_delinquency_rate",
      label: "Tax delinquency rate",
      format: (m) => fmtPct01(m.tax_delinquency_rate),
      higherIsMoreStress: true,
    },
    {
      key: "housing_stock_median_year",
      label: "Median year structure built",
      format: (m) => (m.housing_stock_median_year != null ? String(Math.round(m.housing_stock_median_year)) : "—"),
      higherIsMoreStress: false,
    },
    {
      key: "median_age",
      label: "Median age (residents)",
      format: (m) => (m.median_age != null ? String(Math.round(m.median_age)) : "—"),
      higherIsMoreStress: false,
    },
  ];

  const metricsVsPeers: MetricStressRow[] = defs.map((d) => {
    const raw = metrics[d.key];
    const vals = peerValues(peers, d.key);
    const numVal = typeof raw === "number" && Number.isFinite(raw) ? raw : null;
    const pc = numVal != null && vals.length ? pct(vals, numVal) : null;

    let stressNote = "No peer comparison — missing data for this ZIP or peers.";
    if (pc != null) {
      if (d.higherIsMoreStress) {
        if (pc >= 67) stressNote = "Higher than most loaded ZIPs → stronger structural stress signal.";
        else if (pc <= 33) stressNote = "Lower than most loaded ZIPs → milder signal vs your current basket.";
        else stressNote = "Near the middle of your loaded ZIPs.";
      } else if (d.key === "median_income") {
        if (pc <= 33) stressNote = "Lower income vs most loaded ZIPs → aligns with affordability pressure themes.";
        else if (pc >= 67) stressNote = "Higher income vs most loaded ZIPs → underwriting may differ from distressed stereotypes.";
        else stressNote = "Mid-pack income vs your loaded ZIPs.";
      } else if (d.key === "housing_stock_median_year") {
        if (pc <= 33) stressNote = "Older stock vs peers → rehab / capex diligence matters.";
        else if (pc >= 67) stressNote = "Newer stock vs peers → renewal pressure may be lower.";
        else stressNote = "Typical vintage vs your loaded ZIPs.";
      } else if (d.key === "median_age") {
        stressNote = "Context only — not a targeting lever; interpret with local knowledge.";
      }
    }

    return {
      id: d.key,
      label: d.label,
      valueDisplay: d.format(metrics),
      percentileAmongPeers: pc,
      stressNote,
    };
  });

  const narrativeBullets: string[] = [
    `Composite score ${score.total_score} ranks #${rankAmongPeers} of ${peerCount} among ZIPs in your current dataset (after filters).`,
    bucket === "top" || bucket === "upper"
      ? "Screening layer reads above average vs other loaded ZIPs — strong geography to pair with comps and seller conversations."
      : "Screening layer reads mid or lower vs other loaded ZIPs — still validate on the ground; scores are not destiny.",
    score.rationale_summary,
  ];

  const fieldChecklist = [
    "Pull 5–10 **sold comps** and **active listings** inside this ZIP (same bed/bath class you target).",
    "Note **dominant product type** (single-family, multi, condo) and **rent bands** if buy-and-hold buyers matter.",
    "Drive **2–3 corridors**: condition of roofs/yards, for-rent signs, obvious vacancy — calibrate vacancy rate to reality.",
    "Confirm **distress inputs**: if foreclosure/tax/code/absentee show “—”, plan a county or vendor pull before leaning on distress narrative.",
    "Line up **title company** + **purchase contract**; rehearse **ARV, repairs, and assignment** numbers with a buyer if wholesaling.",
  ];

  if (metrics.foreclosure_rate == null && metrics.tax_delinquency_rate == null && metrics.code_violation_count == null) {
    fieldChecklist.unshift(
      "Distress / filings sub-score may be empty — **import CSV metrics** or use a county feed before marketing “distress” in this ZIP.",
    );
  }
  if (metrics.absentee_owner_rate == null) {
    fieldChecklist.splice(1, 0, "Ownership-transition signal needs **absentee rate** (import or data vendor) for a full picture.");
  }

  const caveats = [
    "Analysis is ZIP (ZCTA) level — not a block or tract. Use it to prioritize geography, not to infer any specific household.",
    "Peers are only ZIPs currently loaded in LeadSignal (demo, Census refresh, or your imports). Widen or change imports to change benchmarks.",
    "Comparable sales are not computed in-app without a licensed MLS or property-data API — use external search or your data vendor.",
    "Not investment, legal, or tax advice — confirm numbers with primary sources before offers.",
  ];

  return {
    zip_code: area.zip_code,
    label: `${area.city}, ${area.state} ${area.zip_code}`,
    countyLine,
    composite: {
      score: score.total_score,
      rankAmongPeers,
      peerCount,
      bucket,
    },
    scoreComponents: {
      distress: score.distress_score,
      ownership: score.ownership_transition_score,
      economic: score.economic_pressure_score,
      housing: score.housing_condition_score,
    },
    metricsVsPeers,
    narrativeBullets,
    fieldChecklist,
    caveats,
  };
}
