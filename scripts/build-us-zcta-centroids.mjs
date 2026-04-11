#!/usr/bin/env node
/**
 * Reads 2020 ZCTA gazetteer TSV from stdin (pipe `unzip -p …zip "*.txt"`).
 * Writes public/data/us-zcta-centroids.json for nationwide heat maps
 * and public/data/us-zcta-codes.json (sorted 5-digit GEOIDs only) for directory UI.
 *
 * Source: https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2020_Gazetteer/2020_Gaz_zcta_national.zip
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicData = join(__dirname, "..", "public", "data");
const outPath = join(publicData, "us-zcta-centroids.json");
const codesPath = join(publicData, "us-zcta-codes.json");

async function main() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  let header = true;
  /** @type {Array<[string, number, number]>} */
  const points = [];

  for await (const line of rl) {
    if (header) {
      header = false;
      continue;
    }
    const parts = line.split("\t");
    if (parts.length < 7) continue;
    const geoid = parts[0].trim();
    const lat = Number.parseFloat(parts[5]);
    const lng = Number.parseFloat(parts[6]);
    if (!geoid || Number.isNaN(lat) || Number.isNaN(lng)) continue;
    points.push([geoid, lat, lng]);
  }

  mkdirSync(publicData, { recursive: true });
  writeFileSync(outPath, JSON.stringify({ v: 1, points }), "utf8");
  process.stderr.write(`Wrote ${points.length} ZCTA centroids → ${outPath}\n`);

  const zips = [...new Set(points.map((p) => p[0]))].sort();
  writeFileSync(codesPath, JSON.stringify({ v: 1, count: zips.length, zips }), "utf8");
  process.stderr.write(`Wrote ${zips.length} ZCTA codes → ${codesPath}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
