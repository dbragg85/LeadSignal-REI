"use client";

import dynamic from "next/dynamic";
import type { HeatMapDrillProps } from "@/components/map/heat-map-client";
import type { AppSettings, ZipEnriched } from "@/lib/types";

const HeatMapClient = dynamic(() => import("./heat-map-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[min(72vh,620px)] w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
      Loading map…
    </div>
  ),
});

type Props = {
  rows: ZipEnriched[];
  settings: AppSettings;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  drill: HeatMapDrillProps;
};

export function ScoreMap(props: Props) {
  return <HeatMapClient {...props} />;
}
