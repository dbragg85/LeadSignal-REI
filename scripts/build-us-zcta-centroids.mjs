#!/usr/bin/env node
/**
 * Reads 2020 ZCTA gazetteer TSV from stdin (pipe `unzip -p …zip "*.txt"`).
 * Writes public/data/us-zcta-centroids.json for nationwide heat maps.
 *
 * Source: https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2020_Gazetteer/2020_Gaz_zcta_national.zip
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import readline from "node:readline";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "public", "data", "us-zcta-centroids.json");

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

  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ v: 1, points }), "utf8");
  process.stderr.write(`Wrote ${points.length} ZCTA centroids → ${outPath}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
