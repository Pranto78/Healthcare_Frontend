"use client";

import { CalendarClock, CalendarDays, CalendarX2, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ListState, Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { buttonStyle } from "@/components/ui/button";
import { IconButton, IconLink } from "@/components/ui/icon-button";
import { formatDay, formatTime } from "@/lib/format";
import type { QueuePlace, Status, Visit } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { CancelVisit } from "../booking/cancel-visit";

const OPEN: Status[] = ["BOOKED", "CHECKED_IN", "IN_CONSULTATION", "SKIPPED", "NEEDS_RESCHEDULE"];

export function PortalHome() {
  const queue = useLoad<QueuePlace[]>("/queue/mine", 4000);
  const visits = useLoad<Visit[]>("/appointments/mine", 15_000);
  const [cancelling, setCancelling] = useState<Visit | null>(null);
  const open = visits.data?.filter(({ status }) => OPEN.includes(status)).reverse();
  const past = visits.data?.filter(({ status }) => !OPEN.includes(status));

  return (
    <>
      {queue.error && <ListState loading={false} error={`${queue.error} The queue below may be old.`} />}
      {queue.data?.map((place) => <Place key={place.id} place={place} />)}
      <Panel
        title="Coming visits"
        icon={<CalendarDays />}
        actions={<Link href="/portal/book" className="inline-flex h-9 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-on-accent hover:bg-accent-hover"><Plus className="size-4" aria-hidden="true" /> Book a visit</Link>}
      >
        <ListState loading={!open} error={visits.error} empty={open?.length === 0 && "You have no coming visits. Book one when you are ready."} />
        <ul>
          {open?.map((visit) => (
            <Row key={visit.id} visit={visit}>
              {visit.status === "BOOKED" && <IconLink icon={CalendarClock} label="Move to another time" of={formatDay(visit.startsAt, visit.branch.timezone)} href={`/portal/book?move=${visit.id}`} />}
              {/* The patient has to act here, so this one keeps its words. */}
              {visit.status === "NEEDS_RESCHEDULE" && <Link href={`/portal/book?move=${visit.id}`} className={buttonStyle({ small: true })}><CalendarClock aria-hidden="true" /> Choose a new time</Link>}
              {visit.status !== "IN_CONSULTATION" && <IconButton icon={CalendarX2} label="Cancel this visit" of={formatDay(visit.startsAt, visit.branch.timezone)} variant="danger" onClick={() => setCancelling(visit)} />}
            </Row>
          ))}
        </ul>
      </Panel>
      {!!past?.length && (
        <Panel title="Earlier visits">
          <ul>{past.map((visit) => <Row key={visit.id} visit={visit} />)}</ul>
        </Panel>
      )}
      {cancelling && <CancelVisit visit={cancelling} onClose={() => setCancelling(null)} onDone={() => { setCancelling(null); void visits.reload(); void queue.reload(); }} />}
    </>
  );
}

function Row({ visit, children }: { visit: Visit; children?: React.ReactNode }) {
  const { timezone, name } = visit.branch;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3">
      <span className="min-w-52 flex-1">
        <span className="block font-medium">{formatDay(visit.startsAt, timezone)}, {formatTime(visit.startsAt, timezone)}</span>
        <span className="block text-sm text-muted">{visit.doctorName} · {name} · Serial {visit.serial}</span>
      </span>
      <StatusBadge status={visit.status} />
      {children && <span className="flex gap-2">{children}</span>}
    </li>
  );
}

const HINTS: Partial<Record<Status, string>> = {
  BOOKED: "Tell reception when you arrive, so you join the queue.",
  CHECKED_IN: "You are in the queue. This page updates by itself.",
  IN_CONSULTATION: "It is your turn. Please go to the doctor's room.",
  SKIPPED: "We called you but could not find you. Tell reception when you are back and you will be seen next.",
};

function Place({ place }: { place: QueuePlace }) {
  const { status, ahead, nowSeeing, waitMinutes } = place;
  const wait = waitMinutes === null ? "" : waitMinutes >= 60 ? `${Math.floor(waitMinutes / 60)} h ${waitMinutes % 60} min` : `${waitMinutes} min`;
  return (
    <section aria-label={`Queue for ${place.doctorName}`} className="rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4 p-5">
        <div>
          <p className="text-sm text-muted">Your serial</p>
          <p className="font-display text-7xl leading-none tracking-[-0.03em] text-accent tabular-nums">{place.serial}</p>
        </div>
        <dl className="flex flex-wrap gap-x-10 gap-y-3 [&_dd]:text-2xl [&_dd]:font-medium [&_dd]:tabular-nums [&_dt]:text-sm [&_dt]:text-muted">
          <div><dt>Now seeing</dt><dd>{nowSeeing ?? "Nobody yet"}</dd></div>
          {ahead !== null && <div><dt>Ahead of you</dt><dd>{ahead}</dd></div>}
          {wait && <div><dt>Estimated wait</dt><dd>{wait}</dd></div>}
        </dl>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm">
        <p role="status">{HINTS[status]}</p>
        <p className="text-muted">{place.doctorName} · {place.branchName} · {formatTime(place.startsAt, place.timezone)}</p>
      </div>
    </section>
  );
}
