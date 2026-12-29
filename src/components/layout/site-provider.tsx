"use client";

import { createContext, type ReactNode, useContext } from "react";
import { type TextKey, TEXTS } from "@/lib/texts";
import type { Site } from "@/lib/types";

const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ site, children }: { site: Site; children: ReactNode }) {
  return <SiteContext value={site}>{children}</SiteContext>;
}

/** Name, images and texts of the site. `t` gives the changed or default text. */
export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error("useSite needs SiteProvider");
  return { ...site, t: (key: TextKey) => site.texts[key] ?? TEXTS[key] };
}
