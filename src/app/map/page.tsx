"use client";

import { useMemo, useState } from "react";
import { MapFilters } from "@/components/map/map-filters";
import { ScoreMap } from "@/components/map/score-map";
import { ZipDetailPanel } from "@/components/map/zip-detail-panel";
import { useAppData } from "@/context/app-data-context";

export default function MapPage() {
  const { filtered, settings, notesForZip } = useAppData();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = useMemo(
    () => filtered.find((z) => z.area.id === selectedId) ?? null,
    [filtered, selectedId],
  );

  const notes = selected ? notesForZip(selected.area.id) : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Map</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Centroid markers sized and colored by composite opportunity score. Click a ZIP for drivers and a neutral market
          rationale. Polygon choropleths can replace this layer when GeoJSON is wired.
        </p>
      </div>
      <MapFilters />
      <ScoreMap rows={filtered} settings={settings} selectedId={selectedId} onSelect={setSelectedId} />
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
