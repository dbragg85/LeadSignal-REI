import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StrategyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Lead strategy notes</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Operational outline for how a wholesaling research team could use this screening layer. Informational only — not
          legal or compliance advice.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong className="text-foreground">Identify candidate ZIPs</strong> using the composite score, then validate
              drivers (vacancy, absentee concentration, housing stock age, economic context).
            </li>
            <li>
              <strong className="text-foreground">Review score components</strong> in the side panel to avoid over-relying on
              any single noisy indicator.
            </li>
            <li>
              <strong className="text-foreground">Plan parcel-level research</strong> — pull recorder / assessor extracts or
              licensed property feeds for specific addresses after geography shortlisting.
            </li>
            <li>
              <strong className="text-foreground">Choose outreach channels</strong> (direct mail, SMS where compliant, phone,
              door) based on your counsel and applicable regulations — this tool does not send campaigns.
            </li>
            <li>
              <strong className="text-foreground">Buyer alignment</strong> — for qualified deals, prioritize disposition paths
              and buyer relationships (e.g., first-look arrangements with trusted buyers such as Lauren) after
              underwriting.
            </li>
          </ol>
          <p className="text-xs">
            Guardrail: frame outreach around market service and solutions — avoid messaging that exploits personal hardship,
            age, or life events. Aggregate statistics here are starting points for professional research, not targeting
            lists.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
