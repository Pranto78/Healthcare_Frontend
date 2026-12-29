import type { Status } from "@/lib/types";

const STATUSES: Record<Status, [label: string, light: string]> = {
  BOOKED: ["Booked", "#2563b0"],
  CHECKED_IN: ["Waiting", "#a16207"],
  IN_CONSULTATION: ["With doctor", "#17805b"],
  COMPLETED: ["Seen", "#17805b"],
  SKIPPED: ["Away", "#b45309"],
  NO_SHOW: ["Did not come", "#7a5cc7"],
  CANCELLED: ["Cancelled", "#77716a"],
  NEEDS_RESCHEDULE: ["Needs new time", "#b3261e"],
};

export const statusLabel = (status: Status) => STATUSES[status][0];

/** The colour only helps; the word always says it. */
export function StatusBadge({ status }: { status: Status }) {
  const [label, color] = STATUSES[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.8125rem] whitespace-nowrap text-ink"
      style={{ background: `color-mix(in srgb, ${color} 14%, var(--surface))` }}
    >
      <span className="size-1.5 rounded-full" style={{ background: `color-mix(in srgb, ${color} 80%, var(--text))` }} aria-hidden="true" />
      {label}
    </span>
  );
}
