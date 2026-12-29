export function Brand() {
  return (
    <span className="flex items-center gap-2.5 font-medium">
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path
          d="M5 17h6l2.5-7 5 13 2.5-6h6"
          fill="none"
          stroke="var(--on-accent)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Healthcare &amp; Diagnostic Center
    </span>
  );
}
