import { SummarySection } from "@/components/dashboard/summary-section";
import { PRODUCT_DISPLAY_NAME, PRODUCT_TAGLINE } from "@/lib/branding";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{PRODUCT_DISPLAY_NAME}</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground leading-relaxed">{PRODUCT_TAGLINE}</p>
        <p className="mt-3 max-w-3xl text-xs text-muted-foreground leading-relaxed">
          The app shows <strong>ZIP and neighborhood-level</strong> patterns only — not names or street lists. Use it to
          shortlist where financial or housing strain is more common, then do parcel research and outreach with transparency
          and respect.
        </p>
      </div>
      <SummarySection />
    </div>
  );
}
