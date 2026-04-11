import { feature } from "topojson-client";
import type { FeatureCollection } from "geojson";
import type { Topology } from "topojson-specification";
import countiesJson from "us-atlas/counties-10m.json";
import statesJson from "us-atlas/states-10m.json";

let cached: { statesFc: FeatureCollection; countiesFc: FeatureCollection } | null = null;

export function getUsAtlasFeatureCollections(): {
  statesFc: FeatureCollection;
  countiesFc: FeatureCollection;
} {
  if (cached) return cached;
  const stTop = statesJson as unknown as Topology;
  const stObj = (statesJson as { objects: { states: object } }).objects.states;
  const statesFc = feature(stTop, stObj as never) as unknown as FeatureCollection;

  const coTop = countiesJson as unknown as Topology;
  const coObj = (countiesJson as { objects: { counties: object } }).objects.counties;
  const countiesFc = feature(coTop, coObj as never) as unknown as FeatureCollection;

  cached = { statesFc, countiesFc };
  return cached;
}

export function stateNameFromFips(fips: string | null): string | null {
  if (!fips) return null;
  const { statesFc } = getUsAtlasFeatureCollections();
  const f = statesFc.features.find((x) => String(x.id) === fips);
  const name = (f?.properties as { name?: string } | null)?.name;
  return name ?? fips;
}

export function countyNameFromFips(fips: string | null): string | null {
  if (!fips) return null;
  const { countiesFc } = getUsAtlasFeatureCollections();
  const f = countiesFc.features.find((x) => String(x.id) === fips);
  const name = (f?.properties as { name?: string } | null)?.name;
  return name ?? fips;
}
