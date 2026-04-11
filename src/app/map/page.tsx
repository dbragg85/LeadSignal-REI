"use client";

import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { MapDrillLevel } from "@/components/map/heat-map-client";
import { MapFilters } from "@/components/map/map-filters";
import { ScoreMap } from "@/components/map/score-map";
import { ZipDetailPanel } from "@/components/map/zip-detail-panel";
import { Button } from "@/components/ui/button";
import { useAppData } from "@/context/app-data-context";
import { normalizeCountyFips } from "@/lib/county-fips";
import { countyNameFromFips } from "@/lib/us-atlas-features";
import { STATE_FIPS_TO_NAME, USPS_TO_STATE_FIPS } from "@/lib/usps-fips";

export default function MapPage() {
  const { filtered, settings, notesForZip } = useAppData();
  const [level, setLevel] = useState<MapDrillLevel>("country");
  const [stateFips, setStateFips] = useState<string | null>(null);
  const [countyFips, setCountyFips] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => filtered.find((z) => z.area.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  const notes = selected ? notesForZip(selected.area.id) : [];

  const onSelectState = (fips: string) => {
    setStateFips(fips);
    setCountyFips(null);
    setLevel("state");
    setSelectedId(null);
  };

  const onSelectCounty = (fips: string) => {
    setCountyFips(fips);
    setLevel("local");
    setSelectedId(null);
  };

  const goCountry = () => {
    setLevel("country");
    setStateFips(null);
    setCountyFips(null);
    setSelectedId(null);
  };

  const goState = () => {
    if (!stateFips) return;
    setLevel("state");
    setCountyFips(null);
    setSelectedId(null);
  };

  const stateLabel = stateFips ? STATE_FIPS_TO_NAME[stateFips] ?? stateFips : null;

  const countyDisplayName = useMemo(() => {
    if (!countyFips) return null;
    const want = countyFips.padStart(5, "0");
    const row = filtered.find((z) => normalizeCountyFips(z.area.county_fips) === want);
    if (row?.area.county_name) return row.area.county_name;
    return countyNameFromFips(want) ?? countyFips;
  }, [countyFips, filtered]);

  const quickStates = [
    { abbr: "OH", label: "Ohio" },
    { abbr: "KY", label: "Kentucky" },
    { abbr: "IN", label: "Indiana" },
    { abbr: "WV", label: "West Virginia" },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Map</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          <strong>Country</strong> shows US-wide ZCTA heat with state outlines. <strong>State</strong> zooms to that state with
          the same ZIP heat (clipped) plus county outlines—click a county to drill. <strong>County</strong> view clips heat to
          the county and overlays dots for ZIPs in your dataset. Use the <strong>←</strong> controls on the map (or the
          breadcrumb) to step back. Browse county mock rows under{" "}
          <a className="underline underline-offset-2 font-medium text-foreground" href="/counties">Counties</a>.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card/50 p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <nav aria-label="Map geography" className="flex flex-wrap items-center gap-1 text-sm">
          <Button
            type="button"
            variant={level === "country" ? "secondary" : "ghost"}
            size="sm"
            className="h-8"
            onClick={goCountry}
          >
            United States
          </Button>
          {stateFips && stateLabel && (
            <>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <Button
                type="button"
                variant={level === "state" ? "secondary" : "ghost"}
                size="sm"
                className="h-8"
                onClick={goState}
              >
                {stateLabel}
              </Button>
            </>
          )}
          {level === "local" && countyFips && countyDisplayName && (
            <>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 max-w-[min(100%,220px)] truncate font-medium"
                title={`Back to ${stateLabel ?? "state"} counties`}
                onClick={goState}
              >
                {countyDisplayName.includes("County") ? countyDisplayName : `${countyDisplayName} County`}
              </Button>
            </>
          )}
        </nav>
        <div className="flex flex-wrap gap-2">
          <span className="w-full text-xs text-muted-foreground sm:w-auto sm:py-1.5">Jump to state:</span>
          {quickStates.map((s) => {
            const fips = USPS_TO_STATE_FIPS[s.abbr];
            if (!fips) return null;
            return (
              <Button key={s.abbr} type="button" variant="outline" size="sm" className="h-8" onClick={() => onSelectState(fips)}>
                {s.label}
              </Button>
            );
          })}
        </div>
      </div>

      <MapFilters />
      <ScoreMap
        rows={filtered}
        settings={settings}
        selectedId={selectedId}
        onSelect={setSelectedId}
        drill={{
          level,
          stateFips,
          countyFips,
          onSelectState,
          onSelectCounty,
          onGoCountry: goCountry,
          onGoState: goState,
        }}
      />
      {selected && (
        <>
          <div
            className="fixed inset-0 z-[900] bg-black/30"
            role="presentation"
            onClick={() => setSelectedId(null)}
            aria-hidden
          />
          <ZipDetailPanel row={selected} notes={notes} onClose={() => setSelectedId(null)} />
        </>
      )}
    </div>
  );
}
