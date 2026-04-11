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
import { normalizeCountyFips } from "@/lib/county-fips";
import {
  mockCountyOpportunityScore,
  mockStateAverageFromCounties,
} from "@/lib/mock-us-county";
import { getUsAtlasFeatureCollections } from "@/lib/us-atlas-features";
import type { AppSettings, ZipEnriched } from "@/lib/types";
import { USPS_TO_STATE_FIPS } from "@/lib/usps-fips";
import { UsZctaHeatLayer } from "@/components/map/us-zcta-heat-layer";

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
    const fips = normalizeCountyFips(r.area.county_fips);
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
  const want = id.replace(/\D/g, "").padStart(5, "0").slice(-5);
  return (
    fc.features.find((f) => {
      const fid = String(f.id ?? "")
        .replace(/\D/g, "")
        .padStart(5, "0")
        .slice(-5);
      return fid === want;
    }) ?? null
  );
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

/**
 * Leaflet measures the container on first paint; on phones the size is often wrong until the
 * browser finishes layout (URL bar, rotation, flex parents). Without invalidateSize(), tiles stay
 * misaligned or blank — the usual “map works on desktop but not mobile” issue.
 */
function MapInvalidateSize() {
  const map = useMap();

  useEffect(() => {
    const fix = () => {
      map.invalidateSize({ animate: false });
    };

    fix();
    const raf = requestAnimationFrame(fix);
    const tShort = window.setTimeout(fix, 50);
    const tLong = window.setTimeout(fix, 400);

    window.addEventListener("resize", fix);
    window.addEventListener("orientationchange", fix);

    const el = map.getContainer();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fix) : null;
    ro?.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(tShort);
      window.clearTimeout(tLong);
      window.removeEventListener("resize", fix);
      window.removeEventListener("orientationchange", fix);
      ro?.disconnect();
    };
  }, [map]);

  return null;
}

export default function HeatMapClient({ rows, settings, selectedId, onSelect, drill }: Props) {
  const scale = settings.mapColors;
  const { statesFc, countiesFc } = useMemo(() => getUsAtlasFeatureCollections(), []);

  const stateScores = useMemo(() => avgByState(rows), [rows]);
  const countyScores = useMemo(() => avgByCounty(rows), [rows]);

  const mockStateAvgById = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of statesFc.features) {
      const sid = String(f.id ?? "");
      if (sid) m.set(sid, mockStateAverageFromCounties(sid, countiesFc));
    }
    return m;
  }, [statesFc, countiesFc]);

  const countySubset = useMemo(() => {
    if (!drill.stateFips) return { type: "FeatureCollection", features: [] } as FeatureCollection;
    return {
      type: "FeatureCollection",
      features: countiesFc.features.filter((f) => String(f.id).slice(0, 2) === drill.stateFips),
    } as FeatureCollection;
  }, [countiesFc, drill.stateFips]);

  const localRows = useMemo(() => {
    if (drill.level !== "local" || !drill.countyFips) return [];
    const want = drill.countyFips.padStart(5, "0");
    return rows.filter((r) => normalizeCountyFips(r.area.county_fips) === want);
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

  /** At country zoom, ZCTA heat carries color; states are outline-only for drill targets. */
  const stateCountryOutlineStyle = useCallback(() => {
    return {
      fillOpacity: 0,
      fillColor: "#020617",
      color: "#334155",
      weight: 1.15,
      opacity: 0.92,
    };
  }, []);

  const countyStyle = useCallback(
    (feat: Feature) => {
      const id = String(feat.id ?? "")
        .replace(/\D/g, "")
        .padStart(5, "0")
        .slice(-5);
      const fromZips = countyScores.get(id);
      const score = fromZips ?? mockCountyOpportunityScore(id);
      const fill = scoreToColor(score, scale);
      return {
        fillColor: fill,
        fillOpacity: fromZips != null ? 0.75 : 0.65,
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
      const fromZips = stateScores.get(id);
      const score = fromZips ?? mockStateAvgById.get(id) ?? 45;
      const src =
        fromZips != null ? "Avg of loaded ZIPs" : "Synthetic state avg (county mock)";
      const name = (feat.properties as { name?: string })?.name ?? id;
      layer.bindTooltip(
        `<div class="text-xs"><div class="font-semibold">${name}</div><div>Score: ${score}</div><div class="text-muted-foreground mt-0.5">${src}</div><div class="text-muted-foreground mt-0.5">Click to open counties</div></div>`,
        { sticky: true, opacity: 0.95 },
      );
    },
    [drill, stateScores, mockStateAvgById],
  );

  const onEachCounty = useCallback(
    (feat: Feature, layer: L.Layer) => {
      layer.on({
        click: (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          const id = String(feat.id ?? "")
            .replace(/\D/g, "")
            .padStart(5, "0")
            .slice(-5);
          if (id) drill.onSelectCounty(id);
        },
      });
      const id = String(feat.id ?? "")
        .replace(/\D/g, "")
        .padStart(5, "0")
        .slice(-5);
      const fromZips = countyScores.get(id);
      const score = fromZips ?? mockCountyOpportunityScore(id);
      const src = fromZips != null ? "Avg of loaded ZIPs" : "Synthetic county mock";
      const name = (feat.properties as { name?: string })?.name ?? id;
      layer.bindTooltip(
        `<div class="text-xs"><div class="font-semibold">${name} County</div><div>Score: ${score}</div><div class="text-muted-foreground mt-0.5">${src}</div><div class="text-muted-foreground mt-0.5">Click for ZIP heat</div></div>`,
        { sticky: true, opacity: 0.95 },
      );
    },
    [drill, countyScores],
  );

  const center = useMemo((): [number, number] => [39.12, -84.52], []);
  const zoom = drill.level === "country" ? 4 : drill.level === "state" ? 7 : 10;

  return (
    <div className="leaflet-map-shell relative w-full overflow-hidden rounded-lg border border-border">
      <MapContainer center={center} zoom={zoom} className="h-full w-full" scrollWheelZoom>
        <MapInvalidateSize />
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
          <>
            <UsZctaHeatLayer rows={rows} mapColors={scale} />
            <GeoJSON
              key="states"
              data={statesFc as GeoJsonObject}
              style={stateCountryOutlineStyle as never}
              onEachFeature={onEachState as never}
            />
          </>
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
          {drill.level === "country" && "US ZCTA heat (~33k) + state outlines"}
          {drill.level === "state" && "County heat (ZIP avg or mock)"}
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
          Country view: ZCTA internal points from US Census 2020 Gazetteer (one point per ZCTA, not delivery ZIP
          polygons). Intensity uses your loaded ZIP scores where present; otherwise a deterministic{" "}
          <strong>mock</strong> from the ZCTA code. State lines: cartographic (2017) via{" "}
          <a className="pointer-events-auto underline" href="https://github.com/topojson/us-atlas">
            us-atlas
          </a>
          . County/state drill levels still blend loaded ZIP averages with FIPS-seeded county mock.
        </p>
      </div>
    </div>
  );
}
