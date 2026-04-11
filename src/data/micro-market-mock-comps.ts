/**
 * Deterministic **fictional** comparable rows for Micro-market UI training only.
 * Not MLS data; do not use for offers or valuation.
 */
export type MockCompRow = {
  id: string;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  year_built: number;
  status: "sold" | "active";
  price: number;
  date_label: string;
};

function hashZip(zip: string): number {
  let h = 0;
  for (let i = 0; i < zip.length; i++) h = (Math.imul(31, h) + zip.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const STREETS = ["Oak", "Main", "Elm", "Maple", "River", "Highland", "Park", "Vine", "Cedar", "Lincoln"] as const;
const SUFFIX = ["St", "Ave", "Dr", "Rd", "Pl"] as const;

export function getMockMicroMarketComps(zip: string): MockCompRow[] {
  const z = zip.trim();
  if (!/^\d{5}$/.test(z)) return [];
  const h = hashZip(z);
  const n = 5;
  const base = 95_000 + (h % 220) * 1_250;

  return Array.from({ length: n }, (_, i) => {
    const hi = (h + i * 997) % 1_000_000;
    const street = STREETS[hi % STREETS.length]!;
    const suf = SUFFIX[hi % SUFFIX.length]!;
    const num = 100 + ((hi >> 3) % 800);
    const beds = 2 + (hi % 3);
    const baths = beds === 2 ? 1 + (hi % 2) : 2 + (hi % 2);
    const sqft = 900 + (hi % 45) * 40;
    const year = 1920 + (hi % 75);
    const sold = i !== 1;
    const jitter = 1 + ((hi % 17) - 8) / 100;
    const price = Math.round(base * jitter * (0.88 + i * 0.06));
    const date_label = sold
      ? `Closed ${["Jan", "Feb", "Mar", "Apr", "Nov"][hi % 5]} 2026`
      : `Listed ${["Feb", "Mar", "Apr"][hi % 3]} 2026`;

    return {
      id: `mock-comp-${z}-${i}`,
      address: `${num} ${street} ${suf}`,
      beds,
      baths,
      sqft,
      year_built: year,
      status: sold ? "sold" : "active",
      price,
      date_label,
    };
  });
}

export function mockCompsFootnote(city: string, state: string, zip: string): string {
  return `Illustrative comps near ${city}, ${state} ${zip} — synthetic data for layout/training; verify all sales with primary sources.`;
}
