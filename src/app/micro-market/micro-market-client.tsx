"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAppData } from "@/context/app-data-context";
import { buildMicroMarketAnalysis } from "@/lib/micro-market-analysis";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

function PercentBar({ value }: { value: number | null }) {
  if (value == null) {
    return <span className="text-xs text-muted-foreground">No data</span>;
  }
  return (
    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-primary/80 transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function MicroMarketClient() {
  const { filtered } = useAppData();
  const router = useRouter();
  const searchParams = useSearchParams();
  const paramZip = searchParams.get("zip")?.trim() ?? "";

  const sortedZips = useMemo(
    () => [...filtered].sort((a, b) => a.area.zip_code.localeCompare(b.area.zip_code)),
    [filtered],
  );

  const [selectedZip, setSelectedZip] = useState(paramZip);

  useEffect(() => {
    if (paramZip) setSelectedZip(paramZip);
  }, [paramZip]);

  useEffect(() => {
    if (!sortedZips.length) return;
    if (!selectedZip || !sortedZips.some((z) => z.area.zip_code === selectedZip)) {
      setSelectedZip(sortedZips[0]!.area.zip_code);
    }
  }, [sortedZips, selectedZip]);

  const selectedRow = useMemo(
    () => sortedZips.find((z) => z.area.zip_code === selectedZip) ?? null,
    [sortedZips, selectedZip],
  );

  const analysis = useMemo(() => {
    if (!selectedRow || !sortedZips.length) return null;
    return buildMicroMarketAnalysis(selectedRow, sortedZips);
  }, [selectedRow, sortedZips]);

  const onChangeZip = (zip: string) => {
    setSelectedZip(zip);
    const q = new URLSearchParams(searchParams.toString());
    q.set("zip", zip);
    router.replace(`/micro-market?${q.toString()}`, { scroll: false });
  };

  if (!sortedZips.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No ZIPs in view</CardTitle>
          <CardDescription>
            Adjust map filters or load data (demo, Census refresh, or CSV). Then return here.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2 max-w-md">
          <Label htmlFor="zip-select">ZIP code</Label>
          <select
            id="zip-select"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            value={selectedZip}
            onChange={(e) => onChangeZip(e.target.value)}
          >
            {sortedZips.map((z) => (
              <option key={z.area.id} value={z.area.zip_code}>
                {z.area.zip_code} — {z.area.city}, {z.area.state} (score {z.score.total_score})
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
          <Link href="/map" className="underline underline-offset-2">
            Map
          </Link>
          <span aria-hidden>·</span>
          <Link href="/opportunities" className="underline underline-offset-2">
            Opportunities
          </Link>
        </div>
      </div>

      {analysis && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{analysis.label}</h2>
            <Badge variant="secondary">vs {analysis.composite.peerCount} loaded ZIPs</Badge>
          </div>
          {analysis.countyLine && <p className="text-sm text-muted-foreground">{analysis.countyLine}</p>}

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Composite & rank</CardTitle>
                <CardDescription>Same scoring as the map; rank is within your current filter set.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold tabular-nums">{analysis.composite.score}</span>
                  <span className="text-muted-foreground">/ 100</span>
                  <span className="text-muted-foreground">
                    · #{analysis.composite.rankAmongPeers} of {analysis.composite.peerCount}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-md bg-muted/50 p-2">
                    <div className="text-muted-foreground">Distress / filings</div>
                    <div className="font-semibold tabular-nums">
                      {analysis.scoreComponents.distress ?? "—"}
                    </div>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <div className="text-muted-foreground">Ownership transition</div>
                    <div className="font-semibold tabular-nums">
                      {analysis.scoreComponents.ownership ?? "—"}
                    </div>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <div className="text-muted-foreground">Economic pressure</div>
                    <div className="font-semibold tabular-nums">{analysis.scoreComponents.economic}</div>
                  </div>
                  <div className="rounded-md bg-muted/50 p-2">
                    <div className="text-muted-foreground">Housing conditions</div>
                    <div className="font-semibold tabular-nums">{analysis.scoreComponents.housing}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Snapshot narrative</CardTitle>
                <CardDescription>Machine summary + your loaded data — not a substitute for comps.</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="list-inside list-disc space-y-2 text-sm text-muted-foreground leading-relaxed">
                  {analysis.narrativeBullets.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Metrics vs peers</CardTitle>
              <CardDescription>
                Bar ≈ percentile among loaded ZIPs (higher bar = higher raw value for that metric). Interpret stress using
                the note — income and year-built invert “good vs bad.”
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.metricsVsPeers.map((row) => (
                <div key={row.id} className="border-b border-border/60 pb-3 last:border-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-sm font-medium">{row.label}</span>
                    <span className="font-mono text-sm tabular-nums">{row.valueDisplay}</span>
                  </div>
                  <PercentBar value={row.percentileAmongPeers} />
                  <p className="mt-1 text-xs text-muted-foreground leading-snug">{row.stressNote}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Field checklist</CardTitle>
              <CardDescription>Turn ZIP intelligence into deals — underwriting and ground truth.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground leading-relaxed">
                {analysis.fieldChecklist.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Caveats</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-inside list-disc space-y-1 text-xs text-muted-foreground">
                {analysis.caveats.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
