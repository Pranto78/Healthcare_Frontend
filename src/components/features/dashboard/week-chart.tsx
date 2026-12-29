"use client";

import { useState } from "react";
import { addDays, formatDay } from "@/lib/format";
import type { Summary } from "@/lib/types";

const SERIES = [
  { key: "seen", label: "Seen", color: "var(--series-seen)" },
  { key: "open", label: "Still open", color: "var(--series-open)" },
  { key: "missed", label: "Missed or cancelled", color: "var(--series-missed)" },
] as const;

/** A round top value and 4 equal whole-number steps. */
function scale(highest: number) {
  const step = Math.max(1, Math.ceil(highest / 4));
  const nice = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find((value) => value >= step) ?? step;
  return Array.from({ length: 5 }, (_, index) => index * nice);
}

export function WeekChart({ days }: { days: Summary["days"] }) {
  const [table, setTable] = useState(false);
  const ticks = scale(Math.max(...days.flatMap((day) => SERIES.map(({ key }) => day[key]))));
  const top = ticks[4];
  const last = days.at(-1)?.date;
  const name = (date: string) => (date === last ? "Today" : date === addDays(last ?? date, -1) ? "Yesterday" : formatDay(`${date}T00:00:00Z`, "UTC"));

  return (
    <div className="flex flex-1 flex-col px-4 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pb-3 text-sm text-silver">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {SERIES.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm" style={{ background: color }} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setTable(!table)} className="cursor-pointer text-accent hover:underline">
          {table ? "Show chart" : "Show table"}
        </button>
      </div>
      {table ? (
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr className="text-muted">
              <th scope="col" className="py-1.5 font-normal">Day</th>
              {SERIES.map(({ key, label }) => <th key={key} scope="col" className="py-1.5 text-right font-normal">{label}</th>)}
            </tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.date} className="border-t border-line">
                <th scope="row" className="py-1.5 font-normal">{name(day.date)}</th>
                {SERIES.map(({ key }) => <td key={key} className="py-1.5 text-right">{day[key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex min-h-56 flex-1 gap-3 text-xs text-muted">
          <div className="relative w-6 shrink-0" aria-hidden="true">
            <div className="absolute inset-x-0 top-0 bottom-6">
              {ticks.map((tick) => <span key={tick} className="absolute right-0 translate-y-1/2 tabular-nums" style={{ bottom: `${(tick / top) * 100}%` }}>{tick}</span>)}
            </div>
          </div>
          <div className="relative flex flex-1">
            <div className="absolute inset-x-0 top-0 bottom-6" aria-hidden="true">
              {ticks.map((tick) => <span key={tick} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${(tick / top) * 100}%` }} />)}
            </div>
            {days.map((day) => (
              <div
                key={day.date}
                tabIndex={0}
                role="img"
                aria-label={`${name(day.date)}: ${SERIES.map(({ key, label }) => `${label} ${day[key]}`).join(", ")}`}
                className="group relative flex flex-1 flex-col rounded-md hover:bg-canvas/60"
              >
                <div className="flex flex-1 items-end justify-center gap-0.5 px-0.5">
                  {SERIES.map(({ key, color }) => (
                    <span key={key} className="w-full max-w-3.5 rounded-t-[4px]" style={{ height: `${(day[key] / top) * 100}%`, background: color }} />
                  ))}
                </div>
                <span className="flex h-6 items-end justify-center truncate" aria-hidden="true">{name(day.date).split(/[ ,]/)[0]}</span>
                <div className="pointer-events-none absolute top-0 left-1/2 z-10 hidden w-44 -translate-x-1/2 rounded-lg border border-line bg-surface p-2.5 text-sm text-ink shadow-lg shadow-black/10 group-first-of-type:left-0 group-first-of-type:translate-x-0 group-last-of-type:right-0 group-last-of-type:left-auto group-last-of-type:translate-x-0 group-hover:block group-focus-visible:block" aria-hidden="true">
                  <p className="pb-1 font-medium">{name(day.date)}</p>
                  {SERIES.map(({ key, label, color }) => (
                    <p key={key} className="flex items-center justify-between gap-3 text-muted">
                      <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ background: color }} />{label}</span>
                      <span className="text-ink tabular-nums">{day[key]}</span>
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
