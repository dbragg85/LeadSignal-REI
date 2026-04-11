import { CensusRefreshPanel } from "@/components/settings/census-refresh-panel";
import { CsvImportPanel } from "@/components/settings/csv-import-panel";
import { SettingsForm } from "@/components/settings/settings-form";

export default function SettingsPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Adjust scoring weights, thresholds, and map styling. Import CSVs to replace or extend demo metrics.
        </p>
      </div>
      <SettingsForm />
      <CensusRefreshPanel />
      <CsvImportPanel />
    </div>
  );
}
