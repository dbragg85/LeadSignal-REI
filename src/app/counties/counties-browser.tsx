"use client";

import { useMemo, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getUsAtlasFeatureCollections, stateNameFromTwoDigitFips } from "@/lib/us-atlas-features";

const PAGE_SIZE = 50;

const TARGET_STATES = ["39", "21", "18"]; // OH, KY, IN

interface CensusCountyData {
  fips: string;
  name: string;
  state_fips: string;
  state_abbrev: string;
  median_age: number | null;
  median_income: number | null;
  unemployment_rate: number | null;
  poverty_rate: number | null;
  vacancy_rate: number | null;
  median_year_built: number | null;
  population: number | null;
}

interface CensusDataset {
  source: string;
  generated_at: string;
  data_status?: string;
  county_count: number;
  counties: CensusCountyData[];
}

type CountyRow = {
  fips: string;
  name: string;
  state_fips: string;
  state_name: string;
  state_abbrev: string;
  census: CensusCountyData | null;
};

function formatNumber(n: number | null | undefined): string {
  if (n == null) return "—";
  return n.toLocaleString();
}

function formatCurrency(n: number | null | undefined): string {
  if (n == null) return "—";
  return "$" + n.toLocaleString();
}

function formatPercent(n: number | null | undefined): string {
  if (n == null) return "—";
  return (n * 100).toFixed(1) + "%";
}

export function CountiesBrowser() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const [censusData, setCensusData] = useState<Map<string, CensusCountyData>>(new Map());
  const [dataStatus, setDataStatus] = useState<string>("Loading...");
  const [dataSource, setDataSource] = useState<string>("");

  useEffect(() => {
    fetch("/data/census-county-data.json")
      .then((res) => res.json())
      .then((data: CensusDataset) => {
        const map = new Map<string, CensusCountyData>();
        for (const county of data.counties) {
          map.set(county.fips, county);
        }
        setCensusData(map);
        setDataSource(data.source);
        if (data.data_status?.includes("PLACEHOLDER")) {
          setDataStatus("Census data pending - run fetch script with API key");
        } else {
          setDataStatus("Real Census data loaded");
        }
      })
      .catch(() => {
        setDataStatus("Census data file not found");
      });
  }, []);

  const { countiesFc } = useMemo(() => getUsAtlasFeatureCollections(), []);

  const allRows = useMemo((): CountyRow[] => {
    return countiesFc.features
      .map((f) => {
        const raw = String(f.id ?? "");
        const fips = raw.replace(/\D/g, "").padStart(5, "0").slice(-5);
        const state_fips = fips.slice(0, 2);
        
        if (!TARGET_STATES.includes(state_fips)) return null;
        
        const name = (f.properties as { name?: string } | undefined)?.name ?? fips;
        const state_name = stateNameFromTwoDigitFips(state_fips) ?? state_fips;
        const census = censusData.get(fips) ?? null;
        const state_abbrev = census?.state_abbrev ?? 
          (state_fips === "39" ? "OH" : state_fips === "21" ? "KY" : "IN");
        
        return {
          fips,
          name,
          state_fips,
          state_name,
          state_abbrev,
          census,
        };
      })
      .filter((r): r is CountyRow => r !== null)
      .sort((a, b) => a.fips.localeCompare(b.fips));
  }, [countiesFc, censusData]);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return allRows;
    return allRows.filter(
      (r) =>
        r.fips.includes(s) ||
        r.name.toLowerCase().includes(s) ||
        r.state_name.toLowerCase().includes(s) ||
        r.state_abbrev.toLowerCase().includes(s) ||
        r.state_fips.includes(s),
    );
  }, [allRows, q]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount - 1);
  const slice = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE);

  const hasRealData = Array.from(censusData.values()).some(c => c.median_income !== null);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Ohio, Kentucky, Indiana Counties</CardTitle>
              <CardDescription>
                {allRows.length.toLocaleString()} counties in OH, KY, IN. Filter by name, state, or 5-digit FIPS code.
              </CardDescription>
            </div>
            <Badge variant={hasRealData ? "default" : "secondary"}>
              {hasRealData ? "Census Data" : "Pending Data"}
            </Badge>
          </div>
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
              placeholder="e.g. Hamilton, 39061, Ohio, OH"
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
              <TableHead>FIPS</TableHead>
              <TableHead>County</TableHead>
              <TableHead>State</TableHead>
              <TableHead className="text-right">Population</TableHead>
              <TableHead className="text-right">Med. Income</TableHead>
              <TableHead className="text-right">Med. Age</TableHead>
              <TableHead className="text-right">Unemployment</TableHead>
              <TableHead className="text-right">Poverty</TableHead>
              <TableHead className="text-right">Vacancy</TableHead>
              <TableHead className="text-right">Med. Yr Built</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.map((r) => (
              <TableRow key={r.fips}>
                <TableCell className="font-mono text-xs tabular-nums">{r.fips}</TableCell>
                <TableCell className="font-medium">{r.name}</TableCell>
                <TableCell className="text-muted-foreground">{r.state_abbrev}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(r.census?.population)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatCurrency(r.census?.median_income)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(r.census?.median_age)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatPercent(r.census?.unemployment_rate)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatPercent(r.census?.poverty_rate)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatPercent(r.census?.vacancy_rate)}</TableCell>
                <TableCell className="text-right tabular-nums">{formatNumber(r.census?.median_year_built)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        )}
      </div>

      <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm">
        <p className="font-medium">Data Source Information</p>
        <ul className="mt-2 space-y-1 text-muted-foreground">
          <li><strong>Source:</strong> {dataSource || "Loading..."}</li>
          <li><strong>Status:</strong> {dataStatus}</li>
          <li><strong>Available metrics:</strong> Population, Median Income, Median Age, Unemployment Rate, Poverty Rate, Vacancy Rate, Median Year Built</li>
          <li><strong>Not available from public sources:</strong> Foreclosure rate (proprietary), Absentee owner rate (county assessor), Tax delinquency (local), Code violations (local)</li>
        </ul>
        {!hasRealData && (
          <p className="mt-3 text-xs">
            To populate with real Census data, run: <code className="rounded bg-muted px-1 py-0.5">CENSUS_API_KEY=your_key node scripts/fetch-census-county-data.mjs</code>
          </p>
        )}
      </div>
    </div>
  );
}
