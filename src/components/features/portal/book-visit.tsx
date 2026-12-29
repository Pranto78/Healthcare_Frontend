"use client";

import { CalendarDays } from "lucide-react";
import { useRouter } from "next/navigation";
import { ListState, Panel } from "@/components/ui/panel";
import { formatDay, formatTime } from "@/lib/format";
import type { Patient, Visit } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { BookingForm } from "../booking/booking-form";
import { PatientForm } from "../patients/patient-form";

export function BookVisit({ moveId }: { moveId?: string }) {
  const router = useRouter();
  const own = useLoad<{ patient: Patient | null }>("/patients/me");
  const visits = useLoad<Visit[]>(moveId ? "/appointments/mine" : null);
  const visit = visits.data?.find(({ id }) => id === moveId);

  if (!own.data || (moveId && !visits.data)) return <Panel><ListState loading error={own.error || visits.error} /></Panel>;
  if (!own.data.patient) {
    return (
      <Panel title="First, a few details" className="w-full max-w-xl">
        <div className="px-4 pb-4">
          <p className="pb-4 text-sm text-pretty text-muted">The doctor needs these. If you have been here before, book as usual and tell reception; they join your old record after checking your ID.</p>
          <PatientForm own onDone={(patient) => own.setData({ patient })} />
        </div>
      </Panel>
    );
  }
  if (moveId && (!visit || !["BOOKED", "NEEDS_RESCHEDULE"].includes(visit.status))) {
    return <Panel><ListState loading={false} empty="This visit can no longer be moved. You can book a new one from the menu." /></Panel>;
  }
  return (
    <Panel title={visit ? "Choose a new time" : "Book a visit"} icon={<CalendarDays />} className="w-full max-w-3xl">
      <div className="px-4 pb-4">
        {visit && <p className="pb-4 text-sm text-muted">Now: {visit.doctorName}, {formatDay(visit.startsAt, visit.branch.timezone)} at {formatTime(visit.startsAt, visit.branch.timezone)}.</p>}
        <BookingForm visit={visit} onDone={() => router.push("/portal")} />
      </div>
    </Panel>
  );
}
