import { Suspense } from "react";
import { MicroMarketClient } from "./micro-market-client";

export default function MicroMarketPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Micro-market analysis</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Pick a ZIP from your <strong>current dataset and filters</strong>. See how it ranks vs other loaded ZIPs, which
          metrics sit high or low relative to peers, and a short checklist for comps and field work. This stays at{" "}
          <strong>ZIP (ZCTA)</strong> resolution — not block or tract.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading analysis…</p>}>
        <MicroMarketClient />
      </Suspense>
    </div>
  );
}
