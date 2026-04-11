"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PRODUCT_DISPLAY_NAME } from "@/lib/branding";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const nav = [
  { href: "/", label: "Dashboard" },
  { href: "/map", label: "Map" },
  { href: "/counties", label: "Counties" },
  { href: "/zips", label: "ZIPs" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/micro-market", label: "Micro-market" },
  { href: "/prospects", label: "Prospects" },
  { href: "/data-sources", label: "Data Sources" },
  { href: "/strategy", label: "Strategy Notes" },
  { href: "/settings", label: "Settings" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight">{PRODUCT_DISPLAY_NAME}</span>
          <span className="hidden text-[10px] text-muted-foreground sm:block">ZIP screening · fair-offer focus</span>
        </Link>
        <div className="ml-auto flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          {/*
            Desktop: wrap + right-align. Mobile: single row + overflow-x scroll starting from the left.
            Otherwise justify-end clips the first links (Dashboard / Map / Counties) off-screen.
          */}
          <nav
            aria-label="Primary"
            className={cn(
              "flex min-w-0 flex-1 items-center gap-1 overflow-x-auto overflow-y-hidden sm:flex-wrap sm:justify-end sm:gap-2 sm:overflow-visible",
              "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            )}
          >
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "shrink-0 rounded-md px-2 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                    active ? "bg-muted text-foreground" : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="shrink-0">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
