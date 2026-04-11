"use client";

import type { LatLngExpression } from "leaflet";
import { useCallback, useMemo } from "react";
import { CircleMarker, MapContainer, TileLayer, Tooltip } from "react-leaflet";
import { scoreToColor } from "@/lib/map-colors";
import type { AppSettings, ZipEnriched } from "@/lib/types";

import "leaflet/dist/leaflet.css";

type Props = {
  rows: ZipEnriched[];
  settings: AppSettings;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

const CENTER: LatLngExpression = [39.12, -84.52];
const DEFAULT_ZOOM = 10;

export default function ScoreMapClient({ rows, settings, selectedId, onSelect }: Props) {
  const scale = settings.mapColors;

  const maxScore = useMemo(() => Math.max(1, ...rows.map((r) => r.score.total_score)), [rows]);

  const handleSelect = useCallback(
    (id: string) => {
      onSelect(selectedId === id ? null : id);
    },
    [onSelect, selectedId],
  );

  return (
    <div className="relative h-[min(70vh,560px)] w-full overflow-hidden rounded-lg border border-border">
      <MapContainer center={CENTER} zoom={DEFAULT_ZOOM} className="h-full w-full" scrollWheelZoom>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {rows.map((z) => {
          const score = z.score.total_score;
          const color = scoreToColor(score, scale);
          const r = 6 + (score / maxScore) * 10;
          const isSel = z.area.id === selectedId;
          return (
            <CircleMarker
              key={z.area.id}
              center={[z.area.latitude, z.area.longitude]}
              radius={r}
              pathOptions={{
                color: isSel ? "#f97316" : color,
                fillColor: color,
                fillOpacity: isSel ? 0.95 : 0.72,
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
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-md border border-border bg-card/95 px-3 py-2 text-xs shadow-sm backdrop-blur">
        <div className="font-medium text-foreground">Opportunity score</div>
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
        <p className="mt-2 max-w-[200px] text-[10px] text-muted-foreground">
          Centroid markers for MVP; swap in ZIP polygons when TIGER/Line GeoJSON is wired.
        </p>
      </div>
    </div>
  );
}
