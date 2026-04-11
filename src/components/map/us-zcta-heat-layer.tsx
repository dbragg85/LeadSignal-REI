"use client";

import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point } from "@turf/helpers";
import type { Feature, MultiPolygon, Polygon } from "geojson";
import L from "leaflet";
import type { HeatLayer } from "leaflet";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMap } from "react-leaflet";
import { mockZctaOpportunityScore } from "@/lib/mock-us-zip";
import type { AppSettings, ZipEnriched } from "@/lib/types";

type CentroidsFile = { v: number; points: [string, number, number][] };

let centroidsPromise: Promise<CentroidsFile> | null = null;

function loadCentroids(): Promise<CentroidsFile> {
  if (!centroidsPromise) {
    centroidsPromise = fetch("/data/us-zcta-centroids.json").then((r) => {
      if (!r.ok) throw new Error(`Failed to load ZCTA centroids (${r.status})`);
      return r.json() as Promise<CentroidsFile>;
    });
  }
  return centroidsPromise;
}

let leafletHeatReady: Promise<typeof L> | null = null;

function ensureLeafletHeat(): Promise<typeof L> {
  if (!leafletHeatReady) {
    leafletHeatReady = (async () => {
      const mod = await import("leaflet");
      const Le = mod.default as typeof L;
      (globalThis as unknown as { L: typeof Le }).L = Le;
      // @ts-expect-error -- untyped UMD bundle
      await import("leaflet.heat/dist/leaflet-heat.js");
      return Le;
    })();
  }
  return leafletHeatReady;
}

type ClipFeature = Feature<Polygon | MultiPolygon>;

type Props = {
  rows: ZipEnriched[];
  mapColors: AppSettings["mapColors"];
  /** When set, only points inside this polygon (state or county) are drawn. */
  clipToFeature: ClipFeature | null;
  heatRadius?: number;
  heatBlur?: number;
};

export function UsZctaHeatLayer({
  rows,
  mapColors,
  clipToFeature,
  heatRadius = 14,
  heatBlur = 18,
}: Props) {
  const map = useMap();
  const [centroids, setCentroids] = useState<CentroidsFile | null>(null);
  const layerRef = useRef<HeatLayer | null>(null);

  useEffect(() => {
    loadCentroids()
      .then(setCentroids)
      .catch(() => setCentroids(null));
  }, []);

  const latlngs = useMemo((): [number, number, number][] | null => {
    if (!centroids?.points?.length) return null;

    const acc = new Map<string, { sum: number; n: number }>();
    for (const r of rows) {
      const z = String(r.area.zip_code).replace(/\D/g, "").padStart(5, "0").slice(-5);
      const s = r.score.total_score;
      const cur = acc.get(z) ?? { sum: 0, n: 0 };
      cur.sum += s;
      cur.n += 1;
      acc.set(z, cur);
    }
    const zipScores = new Map<string, number>();
    for (const [z, { sum, n }] of acc) {
      zipScores.set(z, Math.round(sum / n));
    }

    let pts = centroids.points;
    if (clipToFeature?.geometry) {
      pts = pts.filter(([, lat, lng]) => {
        try {
          return booleanPointInPolygon(point([lng, lat]), clipToFeature);
        } catch {
          return false;
        }
      });
    }

    if (pts.length === 0) return [];

    return pts.map(([z, lat, lng]) => {
      const norm = z.padStart(5, "0");
      const fromRows = zipScores.get(norm);
      const score = fromRows ?? mockZctaOpportunityScore(norm);
      const intensity = Math.max(0.06, score / 100);
      return [lat, lng, intensity];
    });
  }, [centroids, rows, clipToFeature]);

  useEffect(() => {
    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
    };
  }, [map]);

  useEffect(() => {
    if (latlngs === null) return;

    let cancelled = false;
    const gradient: Record<number, string> = {
      0: mapColors.low,
      0.5: mapColors.mid,
      1: mapColors.high,
    };
    const options = {
      radius: heatRadius,
      blur: heatBlur,
      max: 1,
      maxZoom: 18,
      minOpacity: 0.32,
      gradient,
    };

    void ensureLeafletHeat().then((Lheat) => {
      if (cancelled) return;
      if (latlngs.length === 0) {
        if (layerRef.current) {
          map.removeLayer(layerRef.current);
          layerRef.current = null;
        }
        return;
      }
      if (!layerRef.current) {
        layerRef.current = Lheat.heatLayer(latlngs, options).addTo(map);
        return;
      }
      layerRef.current.setLatLngs(latlngs);
      layerRef.current.setOptions(options);
      layerRef.current.redraw();
    });

    return () => {
      cancelled = true;
    };
  }, [latlngs, map, mapColors.high, mapColors.low, mapColors.mid, heatRadius, heatBlur]);

  return null;
}
