/** Normalize county GEOID / FIPS to 5-digit string for atlas + ZIP joins. */
export function normalizeCountyFips(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const d = String(raw).replace(/\D/g, "");
  if (!d) return null;
  return d.padStart(5, "0").slice(-5);
}
