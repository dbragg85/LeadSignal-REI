import { NextResponse } from "next/server";
import { DEMO_ZIP_CODES } from "@/data/demo-seed";
import { ACS_DATASET_LABEL } from "@/lib/census/constants";
import { fetchCensusMetroZctas } from "@/lib/census/metro-fetch";

export const runtime = "nodejs";

/**
 * POST /api/census/metro
 * Body: { "zips": ["45202", ...] } optional — defaults to bundled Cincinnati demo list.
 * Uses CENSUS_API_KEY from env when set (recommended for production).
 */
export async function POST(req: Request) {
  let zips = DEMO_ZIP_CODES;
  try {
    const body = (await req.json().catch(() => ({}))) as { zips?: string[] };
    if (Array.isArray(body.zips) && body.zips.length) {
      zips = body.zips.map(String);
    }
  } catch {
    /* use default */
  }

  const key = process.env.CENSUS_API_KEY;
  const result = await fetchCensusMetroZctas(zips, key);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, dataset: ACS_DATASET_LABEL },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    rows: result.rows,
    warnings: result.warnings,
    dataset: ACS_DATASET_LABEL,
    zipsRequested: zips.length,
    zipsReturned: result.rows.length,
  });
}
