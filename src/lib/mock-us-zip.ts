/**
 * Deterministic **fictional** ZCTA-level scores for nationwide heat (where no real ZIP row exists).
 * Not USPS delivery data — procedural only from 5-digit ZCTA GEOID.
 */

export function hashZcta(zcta: string): number {
  const s = String(zcta).replace(/\D/g, "").padStart(5, "0").slice(-5);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) >>> 0;
}

/** 0–100 style opportunity score for heat intensity (mock). */
export function mockZctaOpportunityScore(zcta: string): number {
  const h = hashZcta(zcta);
  return 18 + (h % 74);
}
