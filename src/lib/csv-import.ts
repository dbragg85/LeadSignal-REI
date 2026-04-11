import Papa from "papaparse";
import type { Note, ProspectLead, SourceRegistryEntry, ZipArea, ZipMetrics } from "@/lib/types";

export type CsvResult<T> =
  | { ok: true; rows: T[] }
  | { ok: false; errors: string[] };

const ZIP_METRICS_REQUIRED = [
  "zip_code",
  "city",
  "state",
  "latitude",
  "longitude",
] as const;

const ZIP_METRICS_OPTIONAL = [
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
  "county_fips",
  "county_name",
] as const;

const SOURCE_REQUIRED = [
  "source_name",
  "source_type",
  "access_type",
  "coverage_area",
  "fields_supported",
  "update_method",
  "status",
] as const;

const NOTES_REQUIRED = ["zip_code", "title", "body"] as const;

const PROSPECT_REQUIRED = ["address_line1", "city", "state", "zip_code"] as const;

function headersMatch(row: Record<string, unknown>, required: readonly string[]) {
  const keys = Object.keys(row).map((k) => k.trim().toLowerCase());
  const missing = required.filter((r) => !keys.includes(r));
  return missing;
}

function num(v: unknown): number | null {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Import ZIP-level rows; creates ZipArea + ZipMetrics per row.
 * Rates are expected as decimals (e.g. 0.12 for 12%) in CSV.
 */
export function parseZipMetricsCsv(text: string): CsvResult<{ area: ZipArea; metrics: ZipMetrics }> {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (parsed.errors.length) {
    return { ok: false, errors: parsed.errors.map((e) => e.message) };
  }
  const rows = parsed.data.filter((r) => Object.values(r).some((v) => String(v).trim() !== ""));
  if (!rows.length) return { ok: false, errors: ["CSV has no data rows."] };

  const miss = headersMatch(rows[0]!, ZIP_METRICS_REQUIRED as unknown as string[]);
  if (miss.length) {
    return { ok: false, errors: [`Missing required columns: ${miss.join(", ")}`] };
  }

  const now = new Date().toISOString();
  const out: { area: ZipArea; metrics: ZipMetrics }[] = [];
  const errors: string[] = [];

  rows.forEach((r, i) => {
    const line = i + 2;
    const zip = String(r.zip_code ?? "").trim();
    if (!/^\d{5}(-\d{4})?$/.test(zip)) {
      errors.push(`Line ${line}: invalid zip_code "${r.zip_code}"`);
      return;
    }
    const lat = num(r.latitude);
    const lng = num(r.longitude);
    if (lat == null || lng == null) {
      errors.push(`Line ${line}: latitude/longitude must be numeric`);
      return;
    }
    const countyFips = String(r.county_fips ?? "").trim();
    const countyName = String(r.county_name ?? "").trim();
    const area: ZipArea = {
      id: `zip-${zip}`,
      zip_code: zip,
      city: String(r.city ?? "").trim() || "Unknown",
      state: String(r.state ?? "").trim() || "OH",
      latitude: lat,
      longitude: lng,
      county_fips: countyFips || null,
      county_name: countyName || null,
      geojson_reference: null,
      market_id: null,
      created_at: now,
    };
    const metrics: ZipMetrics = {
      id: `metrics-${zip}`,
      zip_area_id: area.id,
      median_age: num(r.median_age),
      median_income: num(r.median_income),
      unemployment_rate: num(r.unemployment_rate),
      poverty_rate: num(r.poverty_rate),
      vacancy_rate: num(r.vacancy_rate),
      foreclosure_count: num(r.foreclosure_count),
      foreclosure_rate: num(r.foreclosure_rate),
      absentee_owner_rate: num(r.absentee_owner_rate),
      tax_delinquency_rate: num(r.tax_delinquency_rate),
      code_violation_count: num(r.code_violation_count),
      housing_stock_median_year: num(r.housing_stock_median_year),
      population_change_pct: num(r.population_change_pct),
      affordability_stress_score: num(r.affordability_stress_score),
      raw_source_date: r.raw_source_date?.trim() || now.slice(0, 10),
      created_at: now,
      updated_at: now,
    };
    out.push({ area, metrics });
  });

  if (errors.length) return { ok: false, errors };
  return { ok: true, rows: out };
}

function isAccessType(v: string): v is SourceRegistryEntry["access_type"] {
  return v === "free" || v === "paid" || v === "mixed";
}

function isStatus(v: string): v is SourceRegistryEntry["status"] {
  return v === "active" || v === "planned" || v === "optional";
}

export function parseSourceRegistryCsv(text: string): CsvResult<SourceRegistryEntry> {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (parsed.errors.length) {
    return { ok: false, errors: parsed.errors.map((e) => e.message) };
  }
  const rows = parsed.data.filter((r) => Object.values(r).some((v) => String(v).trim() !== ""));
  if (!rows.length) return { ok: false, errors: ["CSV has no data rows."] };

  const miss = headersMatch(rows[0]!, SOURCE_REQUIRED as unknown as string[]);
  if (miss.length) {
    return { ok: false, errors: [`Missing required columns: ${miss.join(", ")}`] };
  }

  const out: SourceRegistryEntry[] = [];
  const errors: string[] = [];

  rows.forEach((r, i) => {
    const line = i + 2;
    const access = String(r.access_type ?? "").trim().toLowerCase();
    const status = String(r.status ?? "").trim().toLowerCase();
    if (!isAccessType(access)) {
      errors.push(`Line ${line}: access_type must be free|paid|mixed`);
      return;
    }
    if (!isStatus(status)) {
      errors.push(`Line ${line}: status must be active|planned|optional`);
      return;
    }
    out.push({
      id: `src-import-${line}-${Date.now()}`,
      source_name: String(r.source_name).trim(),
      source_type: String(r.source_type).trim(),
      access_type: access,
      coverage_area: String(r.coverage_area).trim(),
      fields_supported: String(r.fields_supported).trim(),
      update_method: String(r.update_method).trim(),
      status,
      notes: String(r.notes ?? "").trim(),
    });
  });

  if (errors.length) return { ok: false, errors };
  return { ok: true, rows: out };
}

function normalizeZip5(raw: string): string | null {
  const s = raw.trim();
  const m = /^(\d{5})(?:-\d{4})?$/.exec(s);
  return m ? m[1]! : null;
}

/**
 * Import prospect rows you sourced elsewhere. Required: street + city + state + ZIP.
 */
export function parseProspectCsv(text: string): CsvResult<ProspectLead> {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (parsed.errors.length) {
    return { ok: false, errors: parsed.errors.map((e) => e.message) };
  }
  const rows = parsed.data.filter((r) => Object.values(r).some((v) => String(v).trim() !== ""));
  if (!rows.length) return { ok: false, errors: ["CSV has no data rows."] };

  const miss = headersMatch(rows[0]!, PROSPECT_REQUIRED as unknown as string[]);
  if (miss.length) {
    return { ok: false, errors: [`Missing required columns: ${miss.join(", ")}`] };
  }

  const now = new Date().toISOString();
  const out: ProspectLead[] = [];
  const errors: string[] = [];

  rows.forEach((r, i) => {
    const line = i + 2;
    const zip = normalizeZip5(String(r.zip_code ?? ""));
    if (!zip) {
      errors.push(`Line ${line}: zip_code must be 5 digits (optional -####)`);
      return;
    }
    const addr = String(r.address_line1 ?? "").trim();
    if (!addr) {
      errors.push(`Line ${line}: address_line1 is required`);
      return;
    }
    out.push({
      id: `prospect-${now}-${line}-${Math.random().toString(36).slice(2, 9)}`,
      address_line1: addr,
      city: String(r.city ?? "").trim() || "—",
      state: (() => {
        const st = String(r.state ?? "").trim().toUpperCase();
        if (st.length >= 2) return st.slice(0, 2);
        return st || "—";
      })(),
      zip_code: zip,
      contact_name: String(r.contact_name ?? "").trim() || null,
      phone: String(r.phone ?? "").trim() || null,
      email: String(r.email ?? "").trim() || null,
      lead_source: String(r.lead_source ?? "").trim() || null,
      notes: String(r.notes ?? "").trim() || null,
      created_at: now,
    });
  });

  if (errors.length) return { ok: false, errors };
  return { ok: true, rows: out };
}

export function prospectsToCsv(leads: ProspectLead[]): string {
  return Papa.unparse(
    leads.map((l) => ({
      address_line1: l.address_line1,
      city: l.city,
      state: l.state,
      zip_code: l.zip_code,
      contact_name: l.contact_name ?? "",
      phone: l.phone ?? "",
      email: l.email ?? "",
      lead_source: l.lead_source ?? "",
      notes: l.notes ?? "",
      created_at: l.created_at,
    })),
    { header: true },
  );
}

export function parseNotesCsv(text: string): CsvResult<Note> {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (parsed.errors.length) {
    return { ok: false, errors: parsed.errors.map((e) => e.message) };
  }
  const rows = parsed.data.filter((r) => Object.values(r).some((v) => String(v).trim() !== ""));
  if (!rows.length) return { ok: false, errors: ["CSV has no data rows."] };

  const miss = headersMatch(rows[0]!, NOTES_REQUIRED as unknown as string[]);
  if (miss.length) {
    return { ok: false, errors: [`Missing required columns: ${miss.join(", ")}`] };
  }

  const now = new Date().toISOString();
  const out: Note[] = [];
  rows.forEach((r, i) => {
    const zip = String(r.zip_code ?? "").trim();
    out.push({
      id: `note-import-${i}-${Date.now()}`,
      related_zip_area_id: `zip-${zip}`,
      title: String(r.title).trim(),
      body: String(r.body).trim(),
      created_at: now,
    });
  });
  return { ok: true, rows: out };
}

export const ZIP_METRICS_CSV_TEMPLATE_HEADERS = [
  ...ZIP_METRICS_REQUIRED,
  ...ZIP_METRICS_OPTIONAL,
].join(",");

export const SOURCE_REGISTRY_CSV_TEMPLATE_HEADERS = [
  ...SOURCE_REQUIRED,
  "notes",
].join(",");

export const NOTES_CSV_TEMPLATE_HEADERS = [...NOTES_REQUIRED].join(",");

export const PROSPECT_CSV_TEMPLATE_HEADERS = [
  ...PROSPECT_REQUIRED,
  "contact_name",
  "phone",
  "email",
  "lead_source",
  "notes",
].join(",");
