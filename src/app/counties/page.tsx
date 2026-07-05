import { CountiesBrowser } from "./counties-browser";

export default function CountiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">OH, KY, IN Counties</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          County data for <strong>Ohio, Kentucky, and Indiana</strong> sourced from the{" "}
          <strong>US Census Bureau ACS 5-Year Estimates</strong>. Only metrics available from public Census data are
          displayed. Proprietary metrics (foreclosure rates, absentee ownership, etc.) are not available from free
          public sources.
        </p>
      </div>
      <CountiesBrowser />
    </div>
  );
}
