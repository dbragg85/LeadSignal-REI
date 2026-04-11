"use client";

import dynamic from "next/dynamic";
import type { AppSettings, ZipEnriched } from "@/lib/types";

const ScoreMapClient = dynamic(() => import("./score-map-client"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[min(70vh,560px)] w-full items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 text-sm text-muted-foreground">
      Loading map…
    </div>
  ),
});

type Props = {
  rows: ZipEnriched[];
  settings: AppSettings;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
};

export function ScoreMap(props: Props) {
  return <ScoreMapClient {...props} />;
}
