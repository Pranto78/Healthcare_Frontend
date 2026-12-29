import "server-only";
import { cache } from "react";
import type { Site } from "./types";

const DEFAULT_SITE: Site = {
  name: "Healthcare & Diagnostic Center",
  tagline: "",
  preset: "fresh-green",
  colors: {},
  version: 0,
  texts: {},
  assets: {},
};

/**
 * Read on the server for every page, so a change shows after one refresh and
 * the old theme never flashes. If the backend is down, the defaults are used.
 */
export const getSite = cache(async (): Promise<Site> => {
  try {
    const res = await fetch(`${process.env.BACKEND_URL}/api/site`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok) return (await res.json()) as Site;
  } catch {
    // Fall through to the defaults.
  }
  return DEFAULT_SITE;
});
