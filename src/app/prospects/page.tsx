"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useAppData } from "@/context/app-data-context";
import { prospectsToCsv } from "@/lib/csv-import";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function ProspectsPage() {
  const { prospects, clearProspects, enriched } = useAppData();

  const scoreByZip = useMemo(() => {
    const m = new Map<string, number>();
    for (const z of enriched) {
      m.set(z.area.zip_code, z.score.total_score);
    }
    return m;
  }, [enriched]);

  function downloadCsv() {
    const blob = new Blob([prospectsToCsv(prospects)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leadsignal-prospects-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Prospects</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Names, phones, and addresses here are <strong>only</strong> what you import (or paste from a source you are
          allowed to use). LeadSignal does not discover owners, skip-trace, or merge assessor rolls. Pair this list with
          your ZIP screening on the map, then reach out with clear, honest offers and follow applicable calling and
          privacy rules.
        </p>
        <p className="mt-2 max-w-3xl text-xs text-amber-900/90 dark:text-amber-200/90">
          Browser storage is not a secure vault for PII. Do not load sensitive data on shared machines; export to your
          CRM and clear the list when done if needed.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Your lead rows ({prospects.length})</CardTitle>
            <CardDescription>
              Import via{" "}
              <Link href="/settings" className="underline underline-offset-2">
                Settings → CSV → Prospects
              </Link>
              . “Screening score” matches the current dataset when the ZIP is loaded.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" disabled={!prospects.length} onClick={downloadCsv}>
              Download CSV
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!prospects.length}
              onClick={() => {
                if (prospects.length && window.confirm("Remove all prospect rows from this browser?")) clearProspects();
              }}
            >
              Clear all
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {!prospects.length ? (
            <p className="text-sm text-muted-foreground">No prospects yet — import a CSV under Settings.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Address</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>ST</TableHead>
                  <TableHead>ZIP</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead className="text-right">Screening score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {prospects.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="max-w-[200px] font-medium">{p.address_line1}</TableCell>
                    <TableCell>{p.city}</TableCell>
                    <TableCell>{p.state}</TableCell>
                    <TableCell className="tabular-nums">{p.zip_code}</TableCell>
                    <TableCell className="max-w-[140px] truncate">{p.contact_name ?? "—"}</TableCell>
                    <TableCell className="tabular-nums text-xs">{p.phone ?? "—"}</TableCell>
                    <TableCell className="max-w-[120px] truncate text-xs text-muted-foreground">
                      {p.lead_source ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {scoreByZip.has(p.zip_code) ? scoreByZip.get(p.zip_code) : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
