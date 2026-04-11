import { CountiesBrowser } from "./counties-browser";

export default function CountiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">US counties (mock data)</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Every county from <code className="rounded bg-muted px-1">us-atlas</code> gets a <strong>stable fake</strong>{" "}
          profile derived only from its 5-digit GEOID — income, stress proxies, opportunity score, etc. Use it to demo
          workflows and UI at national scale. The <strong>map</strong> uses the same county mock when you have no loaded
          ZIPs in that county; where you do have ZIPs, real (or imported) ZIP averages win.
        </p>
      </div>
      <CountiesBrowser />
    </div>
  );
}
