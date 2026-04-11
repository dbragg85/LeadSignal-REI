"use client";

import { useState } from "react";
import { useAppData } from "@/context/app-data-context";
import { ACS_DATASET_LABEL } from "@/lib/census/constants";
import type { ZipArea, ZipMetrics } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CensusRefreshPanel() {
  const { applyCensusLiveRows, useDemoData } = useAppData();
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [message, setMessage] = useState<string>("");

  async function refresh() {
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/census/metro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        rows?: { area: unknown; metrics: unknown }[];
        error?: string;
        warnings?: string[];
        zipsReturned?: number;
        zipsRequested?: number;
      };
      if (!res.ok || !data.ok || !Array.isArray(data.rows)) {
        setStatus("err");
        setMessage(data.error ?? `Request failed (${res.status})`);
        return;
      }
      applyCensusLiveRows(data.rows as { area: ZipArea; metrics: ZipMetrics }[]);
      setStatus("ok");
      const w = data.warnings?.length ? ` Warnings: ${data.warnings.length}.` : "";
      setMessage(
        `Loaded ${data.zipsReturned ?? data.rows.length} ZIPs (${data.zipsRequested ?? "—"} requested).${w}`,
      );
    } catch (e) {
      setStatus("err");
      setMessage(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>US Census ACS (live)</CardTitle>
        <CardDescription>
          Pull {ACS_DATASET_LABEL} estimates for the bundled Cincinnati-metro ZIP list. Placement (city,
          lat/lng, county) stays from the demo seed; metrics come from the Census API. Foreclosure, absentee,
          and similar fields stay empty until you add other feeds.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" onClick={refresh} disabled={status === "loading"}>
            {status === "loading" ? "Fetching…" : "Refresh from Census ACS"}
          </Button>
          <a
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
            href="https://api.census.gov/data/key_signup.html"
            target="_blank"
            rel="noreferrer"
          >
            Optional API key (higher limits)
          </a>
        </div>
        {useDemoData && status === "idle" && (
          <p className="text-xs text-muted-foreground">
            You are on bundled demo data. Refresh replaces ZIP metrics with live ACS values for ZIPs the API
            returns.
          </p>
        )}
        {message && (
          <p
            className={`text-sm ${status === "err" ? "text-destructive" : "text-muted-foreground"}`}
            role={status === "err" ? "alert" : undefined}
          >
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
