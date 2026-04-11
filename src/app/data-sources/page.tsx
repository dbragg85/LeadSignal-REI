"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAppData } from "@/context/app-data-context";

export default function DataSourcesPage() {
  const { sourceRegistry } = useAppData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Data source registry</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          What you can plug in to make distress and ownership signals real (foreclosure logs, code enforcement, absentee
          proxies, etc.). MVP lists sources; you load data via CSV or future pipelines — Settings → CSV import.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sources</CardTitle>
          <CardDescription>Free/public foundations first; paid vendors listed for planning.</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>Coverage</TableHead>
                <TableHead>Fields</TableHead>
                <TableHead>Update</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sourceRegistry.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.source_name}</TableCell>
                  <TableCell className="max-w-[140px] text-xs text-muted-foreground">{s.source_type}</TableCell>
                  <TableCell>
                    <Badge variant={s.access_type === "free" ? "secondary" : "outline"}>{s.access_type}</Badge>
                  </TableCell>
                  <TableCell className="max-w-[160px] text-xs">{s.coverage_area}</TableCell>
                  <TableCell className="max-w-[220px] text-xs text-muted-foreground">{s.fields_supported}</TableCell>
                  <TableCell className="max-w-[160px] text-xs">{s.update_method}</TableCell>
                  <TableCell>
                    <Badge variant="muted">{s.status}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Implementation notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">FREE / PUBLIC</strong> — Census ACS, BLS, HUD (where licensed), TIGER/Line
            polygons, county recorder / sheriff foreclosure logs, municipal code enforcement open data, regional portals.
          </p>
          <p>
            <strong className="text-foreground">PAID / OPTIONAL</strong> — PropStream, BatchLeads, PropertyRadar, Regrid,
            DataTree, ATTOM, ListSource. Use only within vendor license terms; this MVP does not call vendor APIs.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
