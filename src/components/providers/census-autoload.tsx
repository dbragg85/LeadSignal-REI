"use client";

import { useEffect, useRef } from "react";
import { useAppData } from "@/context/app-data-context";
import { CENSUS_AUTOLOAD_SKIP_SESSION_KEY } from "@/lib/census/constants";

/**
 * When NEXT_PUBLIC_CENSUS_AUTOLOAD=true, fetches ACS once per page load unless the user reset demo this session.
 */
export function CensusAutoload() {
  const { applyCensusLiveRows } = useAppData();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    if (process.env.NEXT_PUBLIC_CENSUS_AUTOLOAD !== "true") return;
    ran.current = true;
    try {
      if (typeof sessionStorage !== "undefined" && sessionStorage.getItem(CENSUS_AUTOLOAD_SKIP_SESSION_KEY) === "1") {
        return;
      }
    } catch {
      /* ignore */
    }

    (async () => {
      try {
        const res = await fetch("/api/census/metro", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          rows?: Parameters<typeof applyCensusLiveRows>[0];
        };
        if (res.ok && data.ok && Array.isArray(data.rows) && data.rows.length) {
          applyCensusLiveRows(data.rows);
        }
      } catch {
        /* non-fatal */
      }
    })();
  }, [applyCensusLiveRows]);

  return null;
}
