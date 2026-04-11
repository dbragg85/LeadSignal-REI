"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppData } from "@/context/app-data-context";
import { DEMO_BUNDLED_ZIP_COUNT } from "@/data/demo-seed";

export function SummarySection() {
  const { enriched, filtered, markets, lastRefreshLabel } = useAppData();
  const avg =
    enriched.length === 0
      ? 0
      : Math.round(enriched.reduce((a, z) => a + z.score.total_score, 0) / enriched.length);
  const top10 = [...enriched]
    .sort((a, b) => b.score.total_score - a.score.total_score)
    .slice(0, 10)
    .map((z) => ({
      label: z.area.zip_code,
      score: z.score.total_score,
    }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Markets tracked</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{markets.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">Defined MSAs / regions in dataset</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>ZIP codes scored</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{enriched.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Bundled demo = {DEMO_BUNDLED_ZIP_COUNT} ZCTAs (Cincinnati / NKY / Butler + neighbors). Filters may reduce the
            count; CSV import adds more.
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average opportunity score</CardDescription>
            <CardTitle className="text-3xl tabular-nums">{avg}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">0–100 composite (configurable weights)</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Last data refresh</CardDescription>
            <CardTitle className="text-xl tabular-nums">{lastRefreshLabel}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">From metrics `raw_source_date` (demo)</CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top ZIP codes by score</CardTitle>
            <CardDescription>Highest composite scores in the current dataset (screening only).</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} width={32} />
                <Tooltip
                  formatter={(v: number) => [v, "Score"]}
                  labelFormatter={(l) => `ZIP ${l}`}
                  contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }}
                />
                <Bar dataKey="score" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Active filters</CardTitle>
            <CardDescription>Map / table use the same metric windows.</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">{filtered.length}</span> ZIPs pass filters out of{" "}
              <span className="font-medium text-foreground">{enriched.length}</span> total.
            </p>
            <p className="mt-3 text-xs">
              Adjust ranges on the Map or Opportunities pages to narrow structural and economic signals.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
