import type { Layer, LatLngExpression } from "leaflet";

declare module "leaflet" {
  interface HeatLayerOptions {
    minOpacity?: number;
    maxZoom?: number;
    max?: number;
    radius?: number;
    blur?: number;
    gradient?: Record<number, string>;
  }

  class HeatLayer extends Layer {
    setLatLngs(latlngs: LatLngExpression[]): this;
    addLatLng(latlng: LatLngExpression): this;
    setOptions(options: HeatLayerOptions): this;
    redraw(): this;
  }

  function heatLayer(latlngs: LatLngExpression[], options?: HeatLayerOptions): HeatLayer;
}

export {};
