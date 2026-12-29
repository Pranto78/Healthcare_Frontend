"use client";

import { useSite } from "./site-provider";

/** Logo and name. `small` shows only the icon, for the narrow menu. */
export function Brand({ small = false }: { small?: boolean }) {
  const { name, assets } = useSite();
  const image = small ? (assets.icon ?? assets.logo) : assets.logo;
  return (
    <span className="flex min-w-0 items-center gap-2.5 font-medium">
      {image ? (
        // Served by our own API with its own cache rules; no resizing needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={small ? name : ""} className="h-8 max-w-32 shrink-0 object-contain" />
      ) : (
        <svg viewBox="0 0 32 32" className="size-8 shrink-0" role={small ? "img" : undefined} aria-label={small ? name : undefined} aria-hidden={!small}>
          <rect width="32" height="32" rx="9" fill="var(--accent)" />
          <path d="M5 17h6l2.5-7 5 13 2.5-6h6" fill="none" stroke="var(--on-accent)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {!small && <span className="line-clamp-2 leading-tight">{name}</span>}
    </span>
  );
}
