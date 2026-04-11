"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useAppData } from "@/context/app-data-context";
import type { MetricFilters } from "@/lib/types";

type Key = keyof MetricFilters;

const LABELS: Record<Key, string> = {
  median_age: "Median age",
  median_income: "Median household income ($)",
  unemployment_rate: "Unemployment rate (0–1)",
  vacancy_rate: "Vacancy rate (0–1)",
  foreclosure_rate: "Foreclosure rate (0–1)",
  tax_delinquency_rate: "Tax delinquency rate (0–1)",
  code_violation_count: "Code violations (count)",
  absentee_owner_rate: "Absentee ownership rate (0–1)",
};

export function MapFilters() {
  const { filters, setFilters, resetFilters, stats } = useAppData();

  const update = (key: Key, range: [number, number]) => {
    setFilters({ ...filters, [key]: range });
  };

  const sliders: { key: Key; step: number; maxDigits?: number }[] = [
    { key: "median_age", step: 1 },
    { key: "median_income", step: 1000 },
    { key: "unemployment_rate", step: 0.005, maxDigits: 3 },
    { key: "vacancy_rate", step: 0.005, maxDigits: 3 },
    { key: "foreclosure_rate", step: 0.002, maxDigits: 3 },
    { key: "tax_delinquency_rate", step: 0.002, maxDigits: 3 },
    { key: "code_violation_count", step: 5 },
    { key: "absentee_owner_rate", step: 0.01, maxDigits: 2 },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div>
          <CardTitle className="text-base">Metric filters</CardTitle>
          <CardDescription>Narrow ZIPs by structural and market-level ranges.</CardDescription>
        </div>
        <button
          type="button"
          className="text-xs font-medium text-primary hover:underline"
          onClick={resetFilters}
        >
          Reset to full range
        </button>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        {sliders.map(({ key, step, maxDigits }) => {
          const [lo, hi] = filters[key];
          const statMin = stats[key].min;
          const statMax = stats[key].max;
          return (
            <div key={key} className="space-y-2">
              <div className="flex justify-between gap-2">
                <Label className="text-xs">{LABELS[key]}</Label>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {formatPair(key, lo, hi, maxDigits)}
                </span>
              </div>
              <Slider
                value={[lo, hi]}
                min={statMin}
                max={statMax}
                step={step}
                onValueChange={(v) => update(key, v as [number, number])}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function formatPair(key: Key, lo: number, hi: number, maxDigits?: number) {
  if (key === "median_income") return `$${Math.round(lo).toLocaleString()} – $${Math.round(hi).toLocaleString()}`;
  if (
    key === "unemployment_rate" ||
    key === "vacancy_rate" ||
    key === "foreclosure_rate" ||
    key === "tax_delinquency_rate" ||
    key === "absentee_owner_rate"
  ) {
    const d = maxDigits ?? 2;
    return `${(lo * 100).toFixed(d)}% – ${(hi * 100).toFixed(d)}%`;
  }
  return `${lo.toFixed(0)} – ${hi.toFixed(0)}`;
}
