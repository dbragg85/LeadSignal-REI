"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PAGE_SIZE = 500;

type CodesPayload = { v: number; count: number; zips: string[] };

export default function ZipsPage() {
  const [zips, setZips] = useState<string[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/us-zcta-codes.json")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<CodesPayload>;
      })
      .then((d) => {
        if (!cancelled) setZips(d.zips);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Could not load the ZCTA list. Try refreshing the page.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!zips) return [];
    const digits = query.replace(/\D/g, "");
    if (!digits) return zips;
    return zips.filter((z) => z.includes(digits));
  }, [zips, query]);

  useEffect(() => {
    setPage(1);
  }, [query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageSlice = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">ZIP / ZCTA directory</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Every <strong>2020 Census ZCTA</strong> code in the national gazetteer—the same ~33k areas used for the nationwide
          heat map. ZCTAs are statistical areas and may differ slightly from USPS ZIP delivery boundaries.{" "}
          <Link href="/map" className="font-medium text-foreground underline underline-offset-2">
            Open map
          </Link>
          {" · "}
          <a
            href="/data/us-zcta-codes.json"
            className="font-medium text-foreground underline underline-offset-2"
            download
          >
            Download JSON
          </a>
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-[min(100%,280px)] flex-1 space-y-1.5">
          <label htmlFor="zip-filter" className="text-sm font-medium text-foreground">
            Filter by digits
          </label>
          <Input
            id="zip-filter"
            type="search"
            inputMode="numeric"
            autoComplete="off"
            placeholder="e.g. 452, 254, 90210"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!zips}
          />
        </div>
        {zips && (
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-medium tabular-nums text-foreground">
              {filtered.length.toLocaleString()}
            </span>{" "}
            of <span className="font-medium tabular-nums text-foreground">{zips.length.toLocaleString()}</span> codes
            {query.replace(/\D/g, "") ? " (filtered)" : ""}
          </p>
        )}
      </div>

      {loadError && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {loadError}
        </p>
      )}

      {!zips && !loadError && (
        <p className="text-sm text-muted-foreground">Loading ZCTA list…</p>
      )}

      {zips && pageSlice.length > 0 && (
        <>
          <div className="rounded-lg border border-border bg-card/40 px-3 py-3 sm:px-4">
            <ul className="columns-2 gap-x-6 text-sm tabular-nums sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6">
              {pageSlice.map((z) => (
                <li key={z} className="break-inside-avoid py-0.5 font-mono text-foreground">
                  {z}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Page{" "}
              <span className="font-medium tabular-nums text-foreground">
                {safePage}
              </span>{" "}
              of{" "}
              <span className="font-medium tabular-nums text-foreground">
                {totalPages}
              </span>{" "}
              · {PAGE_SIZE} codes per page
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      {zips && filtered.length === 0 && (
        <p className="text-sm text-muted-foreground">No codes match that filter.</p>
      )}
    </div>
  );
}
