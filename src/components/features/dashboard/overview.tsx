"use client";

import { ArrowRight, CalendarDays, CalendarX2, ChartColumn, CircleCheck, Clock, Stethoscope } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useUser } from "@/components/layout/user-context";
import { IconBox, ListState, Panel } from "@/components/ui/panel";
import type { Page, Summary, Visit } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { VisitTable } from "../booking/visit-table";
import { WeekChart } from "./week-chart";

export function Overview() {
  const { role, fullName } = useUser();
  if (role === "LAB_TECHNICIAN" || role === "LAB_REVIEWER") {
    return (
      <Panel>
        <ListState loading={false} empty={`Welcome, ${fullName}. The lab tools come in the next part of the project.`} />
      </Panel>
    );
  }
  return <Numbers />;
}

function Numbers() {
  const { role } = useUser();
  const { data, error } = useLoad<Summary>("/dashboard", 15_000);
  const visits = useLoad<Page<Visit>>(data ? `/appointments?date=${data.today}&pageSize=50` : null, 15_000);
  if (!data) return <Panel><ListState loading error={error} /></Panel>;

  const [yesterday, today] = data.days.slice(-2);
  const total = (day: Summary["days"][number]) => day.seen + day.open;
  const change = (now: number, before: number) =>
    now === before ? "Same as yesterday" : `${Math.abs(now - before)} ${now > before ? "more" : "fewer"} than yesterday`;
  const busiest = Math.max(1, ...data.doctors.map(({ visits: count }) => count));

  return (
    <>
      {error && <ListState loading={false} error={error} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={<CalendarDays />} label="Visits today" value={total(today)} note={change(total(today), total(yesterday))} href="/dashboard/appointments" />
        <Stat icon={<Clock />} label="Waiting now" value={today.waiting} note="Checked in, not called yet" href="/dashboard/queue" />
        <Stat icon={<CircleCheck />} label="Seen today" value={today.seen} note={change(today.seen, yesterday.seen)} href="/dashboard/queue" />
        <Stat icon={<CalendarX2 />} label="Need a new time" value={data.needNewTime} note="Their doctor is away" href="/dashboard/appointments?status=NEEDS_RESCHEDULE" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel title="Visits in the last 7 days" icon={<ChartColumn />}>
          <WeekChart days={data.days} />
        </Panel>
        <Panel title={role === "DOCTOR" ? "My visits today" : "Doctors today"} icon={<Stethoscope />}>
          {data.doctors.length === 0 ? (
            <ListState loading={false} empty="No visits are booked for today." />
          ) : (
            <ul className="flex flex-col gap-4 px-4 pt-1 pb-5">
              {data.doctors.map((doctor) => (
                <li key={doctor.name} className="text-sm">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate">{doctor.name} <span className="text-muted">· {doctor.specialty}</span></span>
                    <span className="tabular-nums">{doctor.visits}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-r-[4px]" style={{ width: `${(doctor.visits / busiest) * 100}%`, background: "var(--series-seen)" }} aria-hidden="true" />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
      <Panel title="Today's visits" icon={<CalendarDays />}>
        <ListState loading={!visits.data} error={visits.error} empty={visits.data?.items.length === 0 && "No visits are booked for today."} />
        {!!visits.data?.items.length && <VisitTable visits={visits.data.items} />}
      </Panel>
    </>
  );
}

function Stat({ icon, label, value, note, href }: { icon: ReactNode; label: string; value: number; note: string; href: string }) {
  return (
    <Link href={href} className="group rounded-xl border border-line bg-surface transition-colors duration-150 hover:border-line-strong">
      <span className="flex items-center gap-3 px-4 py-3.5">
        <IconBox>{icon}</IconBox>
        <span>
          <span className="block text-sm text-muted">{label}</span>
          <span className="block text-2xl leading-tight font-medium tabular-nums">{value}</span>
        </span>
      </span>
      <span className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5 text-sm text-muted">
        {note}
        <ArrowRight className="size-4 text-ink transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
