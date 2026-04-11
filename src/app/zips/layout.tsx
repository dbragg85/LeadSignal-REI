import type { Metadata } from "next";
import { productTitle } from "@/lib/branding";

export const metadata: Metadata = {
  title: productTitle("ZIP directory"),
  description:
    "Browse all US Census 2020 ZCTA codes (ZIP tabulation areas) used for nationwide map coverage in LeadSignal REI.",
};

export default function ZipsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
