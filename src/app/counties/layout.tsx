import type { Metadata } from "next";
import { productTitle } from "@/lib/branding";

export const metadata: Metadata = {
  title: productTitle("Counties (mock)"),
  description: "Browse all US counties with deterministic synthetic metrics (demo only).",
};

export default function CountiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
