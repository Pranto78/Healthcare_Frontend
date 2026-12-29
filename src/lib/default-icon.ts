import { type Colors, cssVariables } from "./themes";

/** The tab icon while none is uploaded: the default logo in the theme's colours. */
export function defaultIcon(colors: Colors): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="${colors.accent}"/><path d="M5 17h6l2.5-7 5 13 2.5-6h6" fill="none" stroke="${cssVariables(colors)["--on-accent"]}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
