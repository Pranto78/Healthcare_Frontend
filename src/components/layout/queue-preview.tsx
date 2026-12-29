"use client";

import { useEffect, useState } from "react";
import { exampleTicket, type Ticket } from "@/lib/example-ticket";

const STEP = 12_000;

/** Picture for the login page: what a patient sees while the queue moves. */
export function QueuePreview({ start }: { start: Ticket }) {
  const [ticket, setTicket] = useState(start);
  const { serial, seeing } = ticket;

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      setTicket((old) =>
        old.seeing < old.serial ? { ...old, seeing: old.seeing + 1 } : exampleTicket(),
      );
    }, STEP);
    return () => clearInterval(timer);
  }, []);

  const yourTurn = seeing === serial;
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-line bg-surface">
      <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-x-0 top-1/2 h-72 w-full -translate-y-1/2" aria-hidden="true">
        <path
          className="heartbeat"
          pathLength="1"
          d="M0 150H90l16-22 16 22h26l12 20 26-130 28 196 20-86h40l18-26 20 26h176l16-22 16 22h26l12 20 26-130 28 196 20-86h40l18-26 20 26h110"
          fill="none"
          stroke="var(--silver)"
          strokeOpacity="0.35"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <figure className="relative w-72">
        <div className="rounded-2xl border border-line-strong bg-canvas p-6 shadow-xl shadow-black/10">
          <p className="text-sm text-muted">Your serial</p>
          <p key={serial} className="ticket-number mt-1 font-display text-8xl leading-none tracking-[-0.04em] text-accent tabular-nums">
            {serial}
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-dashed border-line-strong pt-5 text-sm">
            <div>
              <dt className="text-muted">Now seeing</dt>
              <dd key={seeing} className="ticket-number mt-0.5 text-lg tabular-nums">{seeing}</dd>
            </div>
            <div>
              <dt className="text-muted">Ahead of you</dt>
              <dd className="mt-0.5 text-lg tabular-nums">{yourTurn ? "Your turn" : serial - seeing - 1}</dd>
            </div>
          </dl>
        </div>
        <figcaption className="mt-5 text-center text-sm text-pretty text-silver">
          An example of your place in the queue, live on your phone.
        </figcaption>
      </figure>
    </div>
  );
}
