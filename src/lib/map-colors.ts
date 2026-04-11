import type { MapColorScale } from "@/lib/types";

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number) {
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}

function lerp(a: number, b: number, t: number) {
  return Math.round(a + (b - a) * t);
}

/** Map opportunity score (0–100) to a fill color using low/mid/high anchors. */
export function scoreToColor(score: number, scale: MapColorScale): string {
  const t = Math.min(1, Math.max(0, score / 100));
  const [lr, lg, lb] = hexToRgb(scale.low);
  const [mr, mg, mb] = hexToRgb(scale.mid);
  const [hr, hg, hb] = hexToRgb(scale.high);
  if (t <= 0.5) {
    const u = t / 0.5;
    return rgbToHex(lerp(lr, mr, u), lerp(lg, mg, u), lerp(lb, mb, u));
  }
  const u = (t - 0.5) / 0.5;
  return rgbToHex(lerp(mr, hr, u), lerp(mg, hg, u), lerp(mb, hb, u));
}
