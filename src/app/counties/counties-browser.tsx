"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  mockCountyDisclaimer,
  mockCountyFullPack,
} from "@/lib/mock-us-county";
import { getUsAtlasFeatureCollections, stateNameFromTwoDigitFips } from "@/lib/us-atlas-features";

const PAGE_SIZE = 50;

type CountyRow = {
  fips: string;
  name: string;
  state_fips: string;
  state_name: string;
  pack: ReturnType<typeof mockCountyFullPack>;
};

export function CountiesBrowser() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const { countiesFc } = useMemo(() => getUsAtlasFeatureCollections(), []);

  const allRows = useMemo((): CountyRow[] => {
    return countiesFc.features.map((f) => {
      const raw = String(f.id ?? "");
      const fips = raw.replace(/\D/g, "").padStart(5, "0").slice(-5);
      const name = (f.properties as { name?: string } | undefined)?.name ?? fips;
      const state_fips = fips.slice(0, 2);
      const state_name = stateNameFromTwoDigitFips(state_fips) ?? state_fips;
      return {
        fips,
        name,
        state_fips,
        state_name,
        pack: mockCountyFullPack(fips),
      };
    });
  }, [countiesFc]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return allRows;
    return allRows.filter(
      (r) =>
        r.fips.includes(s) ||
        r.name.toLowerCase().includes(s) ||
        r.state_name.toLowerCase().includes(s) ||
        r.state_fips.includes(s),
    );
  }, [allRows, q]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const slice = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search & paging</CardTitle>
          <CardDescription>
            {allRows.length.toLocaleString()} counties / county equivalents in the atlas. Filter by name, state, or 5-digit
            county GEOID.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
            <Label htmlFor="county-q">Filter</Label>
            <Input
              id="county-q"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(0);
              }}
              placeholder="e.g. Hamilton, 39061, Ohio"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              Next
            </Button>
            <span className="flex items-center text-sm text-muted-foreground tabular-nums">
              Page {safePage + 1} / {pageCount} · {filtered.length} match(es)
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-lg border border-border">
        {slice.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">No counties match this filter.</p>
        ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>GEOID</TableHead>
              <TableHead>County</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-right">Opp (mock)</TableHead>
              <TableHead className="text-right">Med inc</TableHead>
              <TableHead className="text-right">Unemp</TableHead>
              <TableHead className="text-right">Poverty</TableHead>
              <TableHead className="text-right">Vacancy</TableHead>
              <TableHead className="text-right">Forecl.</TableHead>
              <TableHead className="text-right">Absentee</TableHead>
              <TableHead className="text-right">Yr built</TableHead>
              <TableHead>Pop (mock)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.map((r) => (
              <TableRow key={r.fips}>
                <TableCell className="font-mono text-xs tabular-nums">{r.fips}</TableCell>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell className="text-muted-foreground">{r.state_name}</TableCell>
                <TableCell className="text-right tabular-nums">{r.pack.opportunity_score}</TableCell>
                <TableCell className="text-right tabular-nums">${r.pack.median_income_usd.toLocaleString()}</TableCell>
                <TableCell className="text-right tabular-nums">{(r.pack.unemployment_pct * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right tabular-nums">{(r.pack.poverty_pct * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right tabular-nums">{(r.pack.vacancy_pct * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right tabular-nums">{(r.pack.foreclosure_rate_proxy * 100).toFixed(2)}%</TableCell>
                <TableCell className="text-right tabular-nums">{(r.pack.absentee_proxy_pct * 100).toFixed(1)}%</TableCell>
                <TableCell className="text-right tabular-nums">{r.pack.housing_median_year}</TableCell>
                <TableCell className="max-w-[140px] truncate text-xs text-muted-foreground">{r.pack.population_band_k}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </div>

      <p className="text-xs text-muted-foreground">{mockCountyDisclaimer()}</p>
    </div>
  );
}
