"use client";

import { Download, Star } from "lucide-react";
import Papa from "papaparse";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppData } from "@/context/app-data-context";
import type { ZipEnriched } from "@/lib/types";

type SortKey =
  | "zip"
  | "city"
  | "score"
  | "median_age"
  | "median_income"
  | "unemployment_rate"
  | "vacancy_rate"
  | "foreclosure_rate"
  | "absentee_owner_rate"
  | "tax_delinquency_rate"
  | "housing_year"
  | "code_violations";

export function OpportunitiesTable() {
  const { filtered, favorites, toggleFavorite } = useAppData();
  const [q, setQ] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [compareA, setCompareA] = useState<string>("");
  const [compareB, setCompareB] = useState<string>("");

  const searched = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return filtered;
    return filtered.filter(
      (z) =>
        z.area.zip_code.includes(s) ||
        z.area.city.toLowerCase().includes(s) ||
        z.area.state.toLowerCase().includes(s),
    );
  }, [filtered, q]);

  const sorted = useMemo(() => {
    const dir = sortDir === "asc" ? 1 : -1;
    const val = (z: ZipEnriched): number | string => {
      switch (sortKey) {
        case "zip":
          return z.area.zip_code;
        case "city":
          return z.area.city;
        case "score":
          return z.score.total_score;
        case "median_age":
          return z.metrics.median_age ?? -1;
        case "median_income":
          return z.metrics.median_income ?? -1;
        case "unemployment_rate":
          return z.metrics.unemployment_rate ?? -1;
        case "vacancy_rate":
          return z.metrics.vacancy_rate ?? -1;
        case "foreclosure_rate":
          return z.metrics.foreclosure_rate ?? -1;
        case "absentee_owner_rate":
          return z.metrics.absentee_owner_rate ?? -1;
        case "tax_delinquency_rate":
          return z.metrics.tax_delinquency_rate ?? -1;
        case "housing_year":
          return z.metrics.housing_stock_median_year ?? -1;
        case "code_violations":
          return z.metrics.code_violation_count ?? -1;
        default:
          return 0;
      }
    };
    return [...searched].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      if (typeof va === "string" && typeof vb === "string") {
        return va.localeCompare(vb) * dir;
      }
      return ((va as number) - (vb as number)) * dir;
    });
  }, [searched, sortKey, sortDir]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "zip" || k === "city" ? "asc" : "desc");
    }
  };

  const exportCsv = () => {
    const rows = sorted.map((z) => ({
      zip: z.area.zip_code,
      city: z.area.city,
      state: z.area.state,
      opportunity_score: z.score.total_score,
      median_age: z.metrics.median_age,
      median_household_income: z.metrics.median_income,
      unemployment_rate: z.metrics.unemployment_rate,
      vacancy_rate: z.metrics.vacancy_rate,
      foreclosure_rate: z.metrics.foreclosure_rate,
      absentee_owner_rate: z.metrics.absentee_owner_rate,
      tax_delinquency_rate: z.metrics.tax_delinquency_rate,
      code_violation_count: z.metrics.code_violation_count,
      housing_stock_median_year: z.metrics.housing_stock_median_year,
      notes: "",
      lead_status: "",
    }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leadsignal-opportunities.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const rowA = sorted.find((z) => z.area.zip_code === compareA);
  const rowB = sorted.find((z) => z.area.zip_code === compareB);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <CardTitle>Ranked opportunities</CardTitle>
          <CardDescription>Sortable ZIP table — same filters as the map. Export respects search & sort.</CardDescription>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <Input
            placeholder="Search ZIP, city, state…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="sm:w-56"
          />
          <Button type="button" variant="secondary" onClick={exportCsv}>
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="overflow-x-auto rounded-md border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10" />
                <SortHead label="ZIP" k="zip" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="City" k="city" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <TableHead>State</TableHead>
                <SortHead label="Score" k="score" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Med. age" k="median_age" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Med. income" k="median_income" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Unemp." k="unemployment_rate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Vacancy" k="vacancy_rate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Foreclosure" k="foreclosure_rate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Absentee" k="absentee_owner_rate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Tax delinq." k="tax_delinquency_rate" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Code viol." k="code_violations" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <SortHead label="Housing yr" k="housing_year" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                <TableHead>Lead status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((z) => {
                const fav = favorites.includes(z.area.id);
                return (
                  <TableRow key={z.area.id}>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={fav ? "Remove favorite" : "Add favorite"}
                        onClick={() => toggleFavorite(z.area.id)}
                      >
                        <Star className={`h-4 w-4 ${fav ? "fill-amber-400 text-amber-500" : ""}`} />
                      </Button>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{z.area.zip_code}</TableCell>
                    <TableCell>{z.area.city}</TableCell>
                    <TableCell>{z.area.state}</TableCell>
                    <TableCell className="font-semibold tabular-nums">{z.score.total_score}</TableCell>
                    <TableCell className="tabular-nums">{z.metrics.median_age ?? "—"}</TableCell>
                    <TableCell className="tabular-nums">
                      {z.metrics.median_income != null ? `$${z.metrics.median_income.toLocaleString()}` : "—"}
                    </TableCell>
                    <TableCell className="tabular-nums">{pct(z.metrics.unemployment_rate)}</TableCell>
                    <TableCell className="tabular-nums">{pct(z.metrics.vacancy_rate)}</TableCell>
                    <TableCell className="tabular-nums">{pct(z.metrics.foreclosure_rate)}</TableCell>
                    <TableCell className="tabular-nums">{pct(z.metrics.absentee_owner_rate)}</TableCell>
                    <TableCell className="tabular-nums">{pct(z.metrics.tax_delinquency_rate)}</TableCell>
                    <TableCell className="tabular-nums">{z.metrics.code_violation_count ?? "—"}</TableCell>
                    <TableCell className="tabular-nums">{z.metrics.housing_stock_median_year ?? "—"}</TableCell>
                    <TableCell className="text-muted-foreground">—</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4">
          <h3 className="text-sm font-semibold">Compare ZIPs (quick view)</h3>
          <p className="mt-1 text-xs text-muted-foreground">Select two ZIPs from the filtered list to compare headline metrics.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Input placeholder="ZIP A" value={compareA} onChange={(e) => setCompareA(e.target.value)} />
            <Input placeholder="ZIP B" value={compareB} onChange={(e) => setCompareB(e.target.value)} />
          </div>
          {rowA && rowB && (
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <CompareCol title={`ZIP ${rowA.area.zip_code}`} z={rowA} />
              <CompareCol title={`ZIP ${rowB.area.zip_code}`} z={rowB} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SortHead({
  label,
  k,
  sortKey,
  sortDir,
  onSort,
}: {
  label: string;
  k: SortKey;
  sortKey: SortKey;
  sortDir: "asc" | "desc";
  onSort: (k: SortKey) => void;
}) {
  const active = sortKey === k;
  return (
    <TableHead>
      <button
        type="button"
        className="inline-flex items-center gap-1 font-medium hover:text-foreground"
        onClick={() => onSort(k)}
      >
        {label}
        {active ? <span className="text-[10px] text-muted-foreground">{sortDir === "asc" ? "↑" : "↓"}</span> : null}
      </button>
    </TableHead>
  );
}

function CompareCol({ title, z }: { title: string; z: ZipEnriched }) {
  return (
    <div className="rounded-md border border-border bg-card p-3">
      <div className="font-medium">{title}</div>
      <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
        <li>Score: {z.score.total_score}</li>
        <li>Vacancy: {pct(z.metrics.vacancy_rate)}</li>
        <li>Absentee: {pct(z.metrics.absentee_owner_rate)}</li>
        <li>Foreclosure rate: {pct(z.metrics.foreclosure_rate)}</li>
        <li>Median income: {z.metrics.median_income != null ? `$${z.metrics.median_income.toLocaleString()}` : "—"}</li>
      </ul>
    </div>
  );
}

function pct(v: number | null | undefined) {
  if (v == null) return "—";
  return `${(v * 100).toFixed(1)}%`;
}
