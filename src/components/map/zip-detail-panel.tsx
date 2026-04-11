"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Note, ZipEnriched } from "@/lib/types";

type Props = {
  row: ZipEnriched | null;
  notes: Note[];
  onClose: () => void;
};

function fmtPct(v: number | null | undefined) {
  if (v == null) return "—";
  return `${(v * 100).toFixed(1)}%`;
}

function fmtNum(v: number | null | undefined) {
  if (v == null) return "—";
  return v.toLocaleString();
}

function fmtSubScore(v: number | null) {
  if (v == null) return "—";
  return String(v);
}

export function ZipDetailPanel({ row, notes, onClose }: Props) {
  if (!row) return null;
  const { area, metrics, score } = row;

  return (
    <div className="fixed inset-y-0 right-0 z-[1000] flex w-full max-w-md flex-col border-l border-border bg-card shadow-xl">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            {area.zip_code}{" "}
            <span className="text-muted-foreground">
              {area.city}, {area.state}
            </span>
          </h2>
          <p className="text-xs text-muted-foreground">
            ZIP-level context for fair offers — not a list of people or street addresses
          </p>
        </div>
        <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Close panel">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Composite score</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tabular-nums">{score.total_score}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
              <Badge variant="secondary">Screening layer</Badge>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-md bg-muted/50 p-2">
                <div className="text-muted-foreground">Distress / filings</div>
                <div className="font-semibold tabular-nums">{fmtSubScore(score.distress_score)}</div>
                <p className="mt-1 text-[10px] leading-snug text-muted-foreground">
                  Foreclosure rate, tax delinquency, code violations (CSV import or demo bundle).
                </p>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <div className="text-muted-foreground">Ownership transition</div>
                <div className="font-semibold tabular-nums">{fmtSubScore(score.ownership_transition_score)}</div>
                <p className="mt-1 text-[10px] leading-snug text-muted-foreground">
                  Absentee-owner rate when you have it — not MLS listings or equity.
                </p>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <div className="text-muted-foreground">Economic pressure</div>
                <div className="font-semibold tabular-nums">{score.economic_pressure_score}</div>
              </div>
              <div className="rounded-md bg-muted/50 p-2">
                <div className="text-muted-foreground">Housing conditions</div>
                <div className="font-semibold tabular-nums">{score.housing_condition_score}</div>
              </div>
            </div>
            <p className="text-[10px] leading-snug text-muted-foreground">
              “—” means no inputs for that slice yet (e.g. after Census-only refresh). This app does not output
              homeowner names or street addresses for outreach.
            </p>
            <Link
              href={`/micro-market?zip=${encodeURIComponent(area.zip_code)}`}
              className="inline-block text-xs font-medium text-primary underline-offset-4 hover:underline"
            >
              Open micro-market analysis for this ZIP
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Market rationale</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-muted-foreground">{score.rationale_summary}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Available data points</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <MetricRow label="Median age" value={fmtNum(metrics.median_age)} />
            <MetricRow label="Median household income" value={metrics.median_income != null ? `$${fmtNum(metrics.median_income)}` : "—"} />
            <MetricRow label="Unemployment rate" value={fmtPct(metrics.unemployment_rate)} />
            <MetricRow label="Poverty rate" value={fmtPct(metrics.poverty_rate)} />
            <MetricRow label="Vacancy rate" value={fmtPct(metrics.vacancy_rate)} />
            <MetricRow label="Foreclosure rate" value={fmtPct(metrics.foreclosure_rate)} />
            <MetricRow label="Foreclosure filings (count)" value={fmtNum(metrics.foreclosure_count)} />
            <MetricRow label="Absentee ownership rate" value={fmtPct(metrics.absentee_owner_rate)} />
            <MetricRow label="Tax delinquency rate" value={fmtPct(metrics.tax_delinquency_rate)} />
            <MetricRow label="Code violations (count)" value={fmtNum(metrics.code_violation_count)} />
            <MetricRow
              label="Housing stock median year"
              value={metrics.housing_stock_median_year != null ? String(metrics.housing_stock_median_year) : "—"}
            />
            <MetricRow label="Population change (5y proxy)" value={metrics.population_change_pct != null ? `${(metrics.population_change_pct * 100).toFixed(1)}%` : "—"} />
            <MetricRow label="Affordability stress (0–100)" value={fmtNum(metrics.affordability_stress_score)} />
            <MetricRow label="Source date" value={metrics.raw_source_date ?? "—"} />
          </CardContent>
        </Card>

        {notes.length > 0 && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {notes.map((n, i) => (
                <div key={n.id}>
                  <div className="text-sm font-medium">{n.title}</div>
                  <p className="text-sm text-muted-foreground">{n.body}</p>
                  {i < notes.length - 1 ? <Separator className="mt-3" /> : null}
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border/60 py-1 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums text-right">{value}</span>
    </div>
  );
}
