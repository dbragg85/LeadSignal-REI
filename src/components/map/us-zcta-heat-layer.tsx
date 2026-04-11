"use client";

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
      // Side-effect: registers L.heatLayer (no official typings).
      // @ts-expect-error -- untyped UMD bundle
      await import("leaflet.heat/dist/leaflet-heat.js");
      return Le;
    })();
  }
  return leafletHeatReady;
}

type Props = {
  rows: ZipEnriched[];
  mapColors: AppSettings["mapColors"];
};

export function UsZctaHeatLayer({ rows, mapColors }: Props) {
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

    return centroids.points.map(([z, lat, lng]) => {
      const norm = z.padStart(5, "0");
      const fromRows = zipScores.get(norm);
      const score = fromRows ?? mockZctaOpportunityScore(norm);
      const intensity = Math.max(0.06, score / 100);
      return [lat, lng, intensity];
    });
  }, [centroids, rows]);

  useEffect(() => {
    return () => {
      if (layerRef.current) {
        map.removeLayer(layerRef.current);
        layerRef.current = null;
      }
    };
  }, [map]);

  useEffect(() => {
    if (!latlngs) return;

    let cancelled = false;
    const gradient: Record<number, string> = {
      0: mapColors.low,
      0.5: mapColors.mid,
      1: mapColors.high,
    };
    const options = {
      radius: 14,
      blur: 18,
      max: 1,
      maxZoom: 18,
      minOpacity: 0.32,
      gradient,
    };

    void ensureLeafletHeat().then((L) => {
      if (cancelled) return;
      if (!layerRef.current) {
        layerRef.current = L.heatLayer(latlngs, options).addTo(map);
        return;
      }
      layerRef.current.setLatLngs(latlngs);
      layerRef.current.setOptions(options);
      layerRef.current.redraw();
    });

    return () => {
      cancelled = true;
    };
  }, [latlngs, map, mapColors.high, mapColors.low, mapColors.mid]);

  return null;
}
