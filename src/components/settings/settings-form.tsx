"use client";

import { useAppData } from "@/context/app-data-context";
import { DEMO_BUNDLED_ZIP_COUNT } from "@/data/demo-seed";
import type { ScoringWeights } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const WEIGHT_LABELS: { key: keyof ScoringWeights; label: string; hint: string }[] = [
  {
    key: "foreclosure_distress",
    label: "Foreclosure / distress filings",
    hint: "Market-level filing intensity and related signals.",
  },
  { key: "absentee_ownership", label: "Absentee ownership", hint: "Non-owner-occupied concentration proxy." },
  { key: "vacancy", label: "Vacancy", hint: "Structural vacancy and USPS-style proxies when available." },
  { key: "unemployment", label: "Unemployment", hint: "Labor market stress (often county/MSA allocated)." },
  { key: "income_band_stress", label: "Income / affordability stress", hint: "Poverty, income band, composite affordability." },
  { key: "housing_stock_age", label: "Older housing stock", hint: "Median year built — renewal / rehab context." },
  {
    key: "demographic_structure",
    label: "Resident age structure (context)",
    hint: "ZIP-level median age — interpret carefully; not a targeting mechanism.",
  },
  { key: "tax_code_signals", label: "Tax delinquency & code enforcement", hint: "Aggregated administrative signals." },
];

const PAID_FLAGS = [
  { id: "propstream", label: "PropStream export path assumed available" },
  { id: "attom", label: "ATTOM / warehouse feed assumed available" },
  { id: "regrid", label: "Regrid parcel layer assumed available" },
  { id: "datatree", label: "DataTree / First American assumed available" },
];

export function SettingsForm() {
  const { settings, setSettings, updateWeights, useDemoData, setUseDemoData, resetToDemo } = useAppData();
  const w = settings.scoringWeights;

  const setWeight = (key: keyof ScoringWeights, pct: number) => {
    const next = { ...w, [key]: Math.max(0, pct) / 100 };
    updateWeights(next);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data mode</CardTitle>
          <CardDescription>
            Demo bundle ships <strong>{DEMO_BUNDLED_ZIP_COUNT}</strong> ZCTAs (regional sample — not nationwide ZIPs).
            Imports override local persistence until you reset.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Switch id="demo" checked={useDemoData} onCheckedChange={(c) => setUseDemoData(c)} />
            <Label htmlFor="demo">Use bundled demo data</Label>
          </div>
          <Button type="button" variant="secondary" onClick={resetToDemo}>
            Reset to demo dataset
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Scoring weights</CardTitle>
          <CardDescription>
            Relative emphasis for the 0–100 composite. Values are renormalized to sum to 100% on save.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {WEIGHT_LABELS.map(({ key, label, hint }) => (
            <div key={key} className="space-y-2">
              <div className="flex justify-between gap-4">
                <div>
                  <div className="text-sm font-medium">{label}</div>
                  <p className="text-xs text-muted-foreground">{hint}</p>
                </div>
                <span className="tabular-nums text-sm text-muted-foreground">
                  {(w[key] * 100).toFixed(1)}%
                </span>
              </div>
              <Slider
                value={[w[key] * 100]}
                min={0}
                max={40}
                step={0.5}
                onValueChange={(v) => setWeight(key, v[0] ?? 0)}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Thresholds</CardTitle>
          <CardDescription>Used when translating raw metrics into sub-scores.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="incomeCeil">Income stress ceiling (USD)</Label>
            <Input
              id="incomeCeil"
              type="number"
              value={settings.thresholds.income_stress_ceiling}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  thresholds: {
                    ...settings.thresholds,
                    income_stress_ceiling: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="housingOld">“Older stock” pivot year</Label>
            <Input
              id="housingOld"
              type="number"
              value={settings.thresholds.housing_old_before_year}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  thresholds: {
                    ...settings.thresholds,
                    housing_old_before_year: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Map color scale</CardTitle>
          <CardDescription>Hex colors for low / mid / high opportunity scores.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {(["low", "mid", "high"] as const).map((k) => (
            <div key={k} className="space-y-2">
              <Label className="capitalize">{k}</Label>
              <Input
                type="text"
                value={settings.mapColors[k]}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mapColors: { ...settings.mapColors, [k]: e.target.value },
                  })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Source availability (planning flags)</CardTitle>
          <CardDescription>Does not change scoring in MVP — drives internal assumptions in future ingestion design.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {PAID_FLAGS.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-4">
              <Label htmlFor={f.id} className="text-sm font-normal">
                {f.label}
              </Label>
              <Switch
                id={f.id}
                checked={!!settings.sourceAvailability[f.id]}
                onCheckedChange={(c) =>
                  setSettings({
                    ...settings,
                    sourceAvailability: { ...settings.sourceAvailability, [f.id]: c },
                  })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Separator />
      <p className="text-xs text-muted-foreground">
        Settings persist in <code className="rounded bg-muted px-1">localStorage</code>. Clear site data to wipe.
      </p>
    </div>
  );
}
