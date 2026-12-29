import type { ReactNode } from "react";

/** Shows on hover and keyboard focus. The child needs its own name for readers. */
export function Tooltip({ label, children, side = "bottom" }: { label: string; children: ReactNode; side?: "bottom" | "right" }) {
  const place = side === "right" ? "left-full top-1/2 ml-2 -translate-y-1/2" : "top-full left-1/2 mt-2 -translate-x-1/2";
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span aria-hidden="true" className={`pointer-events-none absolute z-50 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-canvas opacity-0 transition-opacity duration-150 group-focus-within/tip:opacity-100 group-hover/tip:opacity-100 ${place}`}>
        {label}
      </span>
    </span>
  );
}
