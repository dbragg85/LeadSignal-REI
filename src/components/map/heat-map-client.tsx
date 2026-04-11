"use client";

import type { Feature, FeatureCollection, GeoJsonObject } from "geojson";
import L from "leaflet";
import { useCallback, useEffect, useMemo, useRef } from "react";
import {
  CircleMarker,
  GeoJSON,
  MapContainer,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import { scoreToColor } from "@/lib/map-colors";
import { getUsAtlasFeatureCollections } from "@/lib/us-atlas-features";
import type { AppSettings, ZipEnriched } from "@/lib/types";
import { USPS_TO_STATE_FIPS } from "@/lib/usps-fips";

import "leaflet/dist/leaflet.css";

export type MapDrillLevel = "country" | "state" | "local";

export type HeatMapDrillProps = {
  level: MapDrillLevel;
  stateFips: string | null;
  countyFips: string | null;
  onSelectState: (stateFips: string) => void;
  onSelectCounty: (countyFips: string) => void;
};

type Props = {
  rows: ZipEnriched[];
  settings: AppSettings;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  drill: HeatMapDrillProps;
};

const CONTIGUOUS_US: L.LatLngBoundsExpression = [
  [24.396308, -124.848974],
  [49.384358, -66.885444],
];

function avgByState(rows: ZipEnriched[]): Map<string, number> {
  const acc = new Map<string, { sum: number; n: number }>();
  for (const r of rows) {
    const fips = USPS_TO_STATE_FIPS[r.area.state];
    if (!fips) continue;
    const s = r.score.total_score;
    const cur = acc.get(fips) ?? { sum: 0, n: 0 };
    cur.sum += s;
    cur.n += 1;
    acc.set(fips, cur);
  }
  const out = new Map<string, number>();
  for (const [fips, { sum, n }] of acc) {
    out.set(fips, Math.round(sum / n));
  }
  return out;
}

function avgByCounty(rows: ZipEnriched[]): Map<string, number> {
  const acc = new Map<string, { sum: number; n: number }>();
  for (const r of rows) {
    const fips = r.area.county_fips;
    if (!fips) continue;
    const s = r.score.total_score;
    const cur = acc.get(fips) ?? { sum: 0, n: 0 };
    cur.sum += s;
    cur.n += 1;
    acc.set(fips, cur);
  }
  const out = new Map<string, number>();
  for (const [fips, { sum, n }] of acc) {
    out.set(fips, Math.round(sum / n));
  }
  return out;
}

function featureById(fc: FeatureCollection, id: string) {
  return fc.features.find((f) => String(f.id) === id) ?? null;
}

function MapFitController({
  level,
  stateFips,
  countyFips,
  statesFc,
  countiesFc,
}: {
  level: MapDrillLevel;
  stateFips: string | null;
  countyFips: string | null;
  statesFc: FeatureCollection;
  countiesFc: FeatureCollection;
}) {
  const map = useMap();
  const prev = useRef<string>("");

  useEffect(() => {
    const key = `${level}-${stateFips ?? ""}-${countyFips ?? ""}`;
    if (key === prev.current) return;
    prev.current = key;

    if (level === "country") {
      map.fitBounds(CONTIGUOUS_US, { padding: [16, 16], animate: true });
      return;
    }
    if (level === "state" && stateFips) {
      const f = featureById(statesFc, stateFips);
      if (f) {
        const b = L.geoJSON(f as GeoJsonObject).getBounds();
        if (b.isValid()) map.fitBounds(b, { padding: [28, 28], maxZoom: 9, animate: true });
      }
      return;
    }
    if (level === "local" && countyFips) {
      const f = featureById(countiesFc, countyFips);
      if (f) {
        const b = L.geoJSON(f as GeoJsonObject).getBounds();
        if (b.isValid()) map.fitBounds(b, { padding: [36, 36], maxZoom: 12, animate: true });
      }
    }
  }, [level, stateFips, countyFips, map, statesFc, countiesFc]);

  return null;
}

export default function HeatMapClient({ rows, settings, selectedId, onSelect, drill }: Props) {
  const scale = settings.mapColors;
  const { statesFc, countiesFc } = useMemo(() => getUsAtlasFeatureCollections(), []);

  const stateScores = useMemo(() => avgByState(rows), [rows]);
  const countyScores = useMemo(() => avgByCounty(rows), [rows]);

  const countySubset = useMemo(() => {
    if (!drill.stateFips) return { type: "FeatureCollection", features: [] } as FeatureCollection;
    return {
      type: "FeatureCollection",
      features: countiesFc.features.filter((f) => String(f.id).slice(0, 2) === drill.stateFips),
    } as FeatureCollection;
  }, [countiesFc, drill.stateFips]);

  const localRows = useMemo(() => {
    if (drill.level !== "local" || !drill.countyFips) return [];
    return rows.filter((r) => r.area.county_fips === drill.countyFips);
  }, [rows, drill.level, drill.countyFips]);

  const maxLocal = useMemo(
    () => Math.max(1, ...localRows.map((r) => r.score.total_score)),
    [localRows],
  );

  const handleSelect = useCallback(
    (id: string) => {
      onSelect(selectedId === id ? null : id);
    },
    [onSelect, selectedId],
  );

  const stateStyle = useCallback(
    (feat: Feature) => {
      const id = String(feat.id ?? "");
      const score = stateScores.get(id);
      const fill = score != null ? scoreToColor(score, scale) : "#cbd5e1";
      return {
        fillColor: fill,
        fillOpacity: score != null ? 0.72 : 0.35,
        color: "#475569",
        weight: 0.9,
      };
    },
    [stateScores, scale],
  );

  const countyStyle = useCallback(
    (feat: Feature) => {
      const id = String(feat.id ?? "");
      const score = countyScores.get(id);
      const fill = score != null ? scoreToColor(score, scale) : "#cbd5e1";
      return {
        fillColor: fill,
        fillOpacity: score != null ? 0.75 : 0.4,
        color: "#64748b",
        weight: 0.6,
      };
    },
    [countyScores, scale],
  );

  const onEachState = useCallback(
    (feat: Feature, layer: L.Layer) => {
      layer.on({
        click: (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          const id = String(feat.id ?? "");
          if (id) drill.onSelectState(id);
        },
      });
      const id = String(feat.id ?? "");
      const score = stateScores.get(id);
      const name = (feat.properties as { name?: string })?.name ?? id;
      layer.bindTooltip(
        `<div class="text-xs"><div class="font-semibold">${name}</div><div>${score != null ? `Avg score: ${score}` : "No ZIP data loaded"}</div><div class="text-muted-foreground mt-0.5">Click to open counties</div></div>`,
        { sticky: true, opacity: 0.95 },
      );
    },
    [drill, stateScores],
  );

  const onEachCounty = useCallback(
    (feat: Feature, layer: L.Layer) => {
      layer.on({
        click: (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          const id = String(feat.id ?? "");
          if (id) drill.onSelectCounty(id);
        },
      });
      const id = String(feat.id ?? "");
      const score = countyScores.get(id);
      const name = (feat.properties as { name?: string })?.name ?? id;
      layer.bindTooltip(
        `<div class="text-xs"><div class="font-semibold">${name} County</div><div>${score != null ? `Avg score: ${score}` : "No ZIP data in county"}</div><div class="text-muted-foreground mt-0.5">Click for ZIP heat</div></div>`,
        { sticky: true, opacity: 0.95 },
      );
    },
    [drill, countyScores],
  );

  const center = useMemo((): [number, number] => [39.12, -84.52], []);
  const zoom = drill.level === "country" ? 4 : drill.level === "state" ? 7 : 10;

  return (
    <div className="relative h-[min(72vh,620px)] w-full overflow-hidden rounded-lg border border-border">
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapFitController
          level={drill.level}
          stateFips={drill.stateFips}
          countyFips={drill.countyFips}
          statesFc={statesFc}
          countiesFc={countiesFc}
        />

        {drill.level === "country" && (
          <GeoJSON
            key="states"
            data={statesFc as GeoJsonObject}
            style={stateStyle as never}
            onEachFeature={onEachState as never}
          />
        )}

        {drill.level === "state" && countySubset.features.length > 0 && (
          <GeoJSON
            key={`counties-${drill.stateFips}`}
            data={countySubset as GeoJsonObject}
            style={countyStyle as never}
            onEachFeature={onEachCounty as never}
          />
        )}

        {drill.level === "local" &&
          localRows.map((z) => {
            const score = z.score.total_score;
            const color = scoreToColor(score, scale);
            const r = 7 + (score / maxLocal) * 12;
            const isSel = z.area.id === selectedId;
            return (
              <CircleMarker
                key={z.area.id}
                center={[z.area.latitude, z.area.longitude]}
                radius={r}
                pathOptions={{
                  color: isSel ? "#f97316" : color,
                  fillColor: color,
                  fillOpacity: isSel ? 0.95 : 0.78,
                  weight: isSel ? 3 : 1,
                }}
                eventHandlers={{
                  click: () => handleSelect(z.area.id),
                }}
              >
                <Tooltip direction="top" offset={[0, -4]} opacity={0.95}>
                  <div className="text-xs">
                    <div className="font-semibold">
                      {z.area.zip_code} · {z.area.city}, {z.area.state}
                    </div>
                    <div>Opportunity score: {score}</div>
                  </div>
                </Tooltip>
              </CircleMarker>
            );
          })}
      </MapContainer>

      <div className="pointer-events-none absolute bottom-3 left-3 max-w-[220px] rounded-md border border-border bg-card/95 px-3 py-2 text-xs shadow-sm backdrop-blur">
        <div className="font-medium text-foreground">
          {drill.level === "country" && "State heat (avg ZIP score)"}
          {drill.level === "state" && "County heat (avg ZIP score)"}
          {drill.level === "local" && "ZIP-level heat"}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span className="h-3 w-8 rounded-sm" style={{ background: scale.low }} />
          <span>Lower</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="h-3 w-8 rounded-sm" style={{ background: scale.mid }} />
          <span>Mid</span>
        </div>
        <div className="mt-0.5 flex items-center gap-2">
          <span className="h-3 w-8 rounded-sm" style={{ background: scale.high }} />
          <span>Higher</span>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground leading-snug">
          Boundaries: US Census cartographic (2017) via{" "}
          <a className="pointer-events-auto underline" href="https://github.com/topojson/us-atlas">
            us-atlas
          </a>
          . Gray = no loaded ZIPs in that area.
        </p>
      </div>
    </div>
  );
}
