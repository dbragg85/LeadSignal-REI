import { MapFilters } from "@/components/map/map-filters";
import { OpportunitiesTable } from "@/components/opportunities/opportunities-table";

export default function OpportunitiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Opportunities</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Rank and export <strong>ZIPs</strong> where conditions suggest more sellers may need a clean exit — then validate
          with real underwriting and conversation. Favorites and filters stay in your browser.
        </p>
      </div>
      <MapFilters />
      <OpportunitiesTable />
    </div>
  );
}
