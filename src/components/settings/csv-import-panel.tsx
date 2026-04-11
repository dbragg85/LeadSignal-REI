"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppData } from "@/context/app-data-context";
import {
  NOTES_CSV_TEMPLATE_HEADERS,
  PROSPECT_CSV_TEMPLATE_HEADERS,
  SOURCE_REGISTRY_CSV_TEMPLATE_HEADERS,
  ZIP_METRICS_CSV_TEMPLATE_HEADERS,
  parseNotesCsv,
  parseProspectCsv,
  parseSourceRegistryCsv,
  parseZipMetricsCsv,
} from "@/lib/csv-import";

export function CsvImportPanel() {
  const { importZipRows, importSourceRows, importNoteRows, importProspectRows } = useAppData();
  const [zipText, setZipText] = useState("");
  const [srcText, setSrcText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [prospectText, setProspectText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [ok, setOk] = useState<string | null>(null);

  const run = (label: string, fn: () => { ok: boolean; errors?: string[]; count?: number }) => {
    setErrors([]);
    setOk(null);
    const r = fn();
    if (!r.ok) {
      setErrors(r.errors ?? ["Import failed"]);
      return;
    }
    setOk(`${label}: imported ${r.count ?? 0} row(s).`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>CSV import</CardTitle>
        <CardDescription>
          Paste CSV including headers. Invalid rows are rejected with line-level errors. Rates should be decimals (e.g.{" "}
          <code className="rounded bg-muted px-1">0.12</code> for 12%). Prospect rows must be contacts{" "}
          <strong>you</strong> already obtained lawfully — this app does not look up owners.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="zip">
          <TabsList className="flex flex-wrap h-auto gap-1">
            <TabsTrigger value="zip">ZIP metrics</TabsTrigger>
            <TabsTrigger value="sources">Source registry</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="prospects">Prospects (your leads)</TabsTrigger>
          </TabsList>
          <TabsContent value="zip" className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Required headers:{" "}
              <code className="break-all rounded bg-muted px-1">{ZIP_METRICS_CSV_TEMPLATE_HEADERS}</code>
            </p>
            <textarea
              className="min-h-40 w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
              value={zipText}
              onChange={(e) => setZipText(e.target.value)}
              placeholder="Paste CSV here…"
            />
            <Button
              type="button"
              onClick={() =>
                run("ZIP metrics", () => {
                  const res = parseZipMetricsCsv(zipText);
                  if (!res.ok) return { ok: false, errors: res.errors };
                  importZipRows(res.rows);
                  return { ok: true, count: res.rows.length };
                })
              }
            >
              Import ZIP metrics
            </Button>
          </TabsContent>
          <TabsContent value="sources" className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Required headers:{" "}
              <code className="break-all rounded bg-muted px-1">{SOURCE_REGISTRY_CSV_TEMPLATE_HEADERS}</code>
            </p>
            <textarea
              className="min-h-40 w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
              value={srcText}
              onChange={(e) => setSrcText(e.target.value)}
              placeholder="Paste CSV here…"
            />
            <Button
              type="button"
              onClick={() =>
                run("Sources", () => {
                  const res = parseSourceRegistryCsv(srcText);
                  if (!res.ok) return { ok: false, errors: res.errors };
                  importSourceRows(res.rows);
                  return { ok: true, count: res.rows.length };
                })
              }
            >
              Import sources
            </Button>
          </TabsContent>
          <TabsContent value="notes" className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Required headers:{" "}
              <code className="break-all rounded bg-muted px-1">{NOTES_CSV_TEMPLATE_HEADERS}</code>
            </p>
            <textarea
              className="min-h-40 w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Paste CSV here…"
            />
            <Button
              type="button"
              onClick={() =>
                run("Notes", () => {
                  const res = parseNotesCsv(noteText);
                  if (!res.ok) return { ok: false, errors: res.errors };
                  importNoteRows(res.rows);
                  return { ok: true, count: res.rows.length };
                })
              }
            >
              Import notes
            </Button>
          </TabsContent>
          <TabsContent value="prospects" className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Required:{" "}
              <code className="break-all rounded bg-muted px-1">{PROSPECT_CSV_TEMPLATE_HEADERS}</code>. Use for
              inbound calls, mail replies, or exports from a vendor you are licensed to use — not for scraped lists.
            </p>
            <textarea
              className="min-h-40 w-full rounded-md border border-input bg-background p-3 font-mono text-xs"
              value={prospectText}
              onChange={(e) => setProspectText(e.target.value)}
              placeholder="Paste CSV here…"
            />
            <Button
              type="button"
              onClick={() =>
                run("Prospects", () => {
                  const res = parseProspectCsv(prospectText);
                  if (!res.ok) return { ok: false, errors: res.errors };
                  importProspectRows(res.rows);
                  return { ok: true, count: res.rows.length };
                })
              }
            >
              Import prospects (append)
            </Button>
            <p className="text-xs text-muted-foreground">
              View and export on the <a className="underline underline-offset-2" href="/prospects">Prospects</a> page.
              Data stays in your browser (localStorage) — not encrypted.
            </p>
          </TabsContent>
        </Tabs>

        {ok && <p className="text-sm text-emerald-700 dark:text-emerald-400">{ok}</p>}
        {errors.length > 0 && (
          <ul className="list-inside list-disc text-sm text-red-600 dark:text-red-400">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
