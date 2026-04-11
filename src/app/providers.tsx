"use client";

import { ThemeProvider } from "@/components/layout/theme-provider";
import { CensusAutoload } from "@/components/providers/census-autoload";
import { AppDataProvider } from "@/context/app-data-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AppDataProvider>
        <CensusAutoload />
        {children}
      </AppDataProvider>
    </ThemeProvider>
  );
}
