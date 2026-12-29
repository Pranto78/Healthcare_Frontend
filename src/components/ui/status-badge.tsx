import type { Status } from "@/lib/types";
import { Tooltip } from "./tooltip";

const STATUSES: Record<Status, [label: string, light: string, meaning: string]> = {
  BOOKED: ["Booked", "#2563b0", "Has a time, has not arrived yet"],
  CHECKED_IN: ["Waiting", "#a16207", "Arrived and in the queue"],
  IN_CONSULTATION: ["With doctor", "#17805b", "Called, in the doctor's room now"],
  COMPLETED: ["Seen", "#17805b", "The visit is finished"],
  SKIPPED: ["Away", "#b45309", "Was called or skipped while away"],
  NO_SHOW: ["Did not come", "#7a5cc7", "The patient never arrived"],
  CANCELLED: ["Cancelled", "#77716a", "Cancelled, the time is free again"],
  NEEDS_RESCHEDULE: ["Needs new time", "#b3261e", "The doctor is away then, choose another time"],
};

export const statusLabel = (status: Status) => STATUSES[status][0];

/** The colour only helps; the word always says it. */
export function StatusBadge({ status }: { status: Status }) {
  const [label, color, meaning] = STATUSES[status];
  return (
    <Tooltip label={meaning}>
      <span
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.8125rem] whitespace-nowrap text-ink"
        style={{ background: `color-mix(in srgb, ${color} 14%, var(--surface))` }}
      >
        <span className="size-1.5 rounded-full" style={{ background: `color-mix(in srgb, ${color} 80%, var(--text))` }} aria-hidden="true" />
        {label}
      </span>
    </Tooltip>
  );
}
