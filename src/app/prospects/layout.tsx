import type { Metadata } from "next";
import { productTitle } from "@/lib/branding";

export const metadata: Metadata = {
  title: productTitle("Prospects"),
  description: "Import and manage seller contacts you sourced lawfully; export to your CRM.",
};

export default function ProspectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
