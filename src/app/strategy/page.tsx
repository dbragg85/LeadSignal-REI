import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StrategyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Lead strategy notes</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          How to use this tool when your goal is helping sellers exit a bad situation with a straightforward purchase — not
          pressure or confusion. Informational only; not legal or compliance advice.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workflow</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground leading-relaxed">
          <ol className="list-decimal space-y-3 pl-5">
            <li>
              <strong className="text-foreground">Identify candidate ZIPs</strong> where aggregate stress lines up with the
              kinds of situations you can actually solve (cash timeline, as-is purchase, relief from payments or repairs).
            </li>
            <li>
              <strong className="text-foreground">Review score components</strong> in the side panel to avoid over-relying on
              any single noisy indicator.
            </li>
            <li>
              <strong className="text-foreground">Attach real people ethically</strong> — when someone calls in, returns
              mail, or you buy a compliant list export, import rows under Settings → Prospects (this app still will not
              auto-fetch owners). Then use the Prospects table + ZIP score to prioritize follow-up.
            </li>
            <li>
              <strong className="text-foreground">Plan parcel-level research</strong> — recorder / assessor or licensed feeds
              for deeds and liens after you have a legitimate reason to research a property.
            </li>
            <li>
              <strong className="text-foreground">Reach sellers clearly</strong> — explain who you are, what you pay for, and
              their options. Pick channels (mail, phone, etc.) with your counsel; this app does not send campaigns or harvest
              addresses.
            </li>
            <li>
              <strong className="text-foreground">Buyer alignment</strong> — for qualified deals, prioritize disposition paths
              and buyer relationships (e.g., first-look arrangements with trusted buyers such as Lauren) after
              underwriting.
            </li>
          </ol>
          <p className="text-xs">
            Guardrail: the point is relief and a fair deal, not fear. Avoid exploiting hardship, age, or life events.
            Statistics here flag geographies for homework — they do not label or score individual people.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
