import type { Metadata } from "next";
import { productTitle } from "@/lib/branding";

export const metadata: Metadata = {
  title: productTitle("Micro-market"),
  description:
    "ZIP-level read vs your loaded dataset: rankings, peer percentiles, and a field checklist for underwriting.",
};

export default function MicroMarketLayout({ children }: { children: React.ReactNode }) {
  return children;
}
