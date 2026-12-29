"use client";

import { CalendarClock, CalendarDays, CalendarX2, Plus, UserCheck, UserRound } from "lucide-react";
import { useState } from "react";
import { useUser } from "@/components/layout/user-context";
import { Button } from "@/components/ui/button";
import { IconButton, IconLink } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { ListState, Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { statusLabel } from "@/components/ui/status-badge";
import { Pager } from "@/components/ui/table";
import { api } from "@/lib/api";
import { dateIn, patientNumber } from "@/lib/format";
import type { Page, Patient, Status, Visit } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";
import { PatientFinder } from "../patients/patient-finder";
import { BookingForm } from "./booking-form";
import { CancelVisit } from "./cancel-visit";
import { VisitTable } from "./visit-table";

const STATUSES: Status[] = ["BOOKED", "CHECKED_IN", "IN_CONSULTATION", "COMPLETED", "SKIPPED", "NO_SHOW", "CANCELLED", "NEEDS_RESCHEDULE"];
const CAN_MOVE: Status[] = ["BOOKED", "NEEDS_RESCHEDULE"];
const CAN_CANCEL: Status[] = ["BOOKED", "CHECKED_IN", "SKIPPED", "NEEDS_RESCHEDULE"];

export function Appointments({ firstStatus = "" }: { firstStatus?: string }) {
  const { role } = useUser();
  const canChange = role !== "DOCTOR";
  const [status, setStatus] = useState(STATUSES.includes(firstStatus as Status) ? firstStatus : "");
  // People who need a new time matter on every day, so no date is set for them.
  const [date, setDate] = useState(status ? "" : dateIn());
  const [page, setPage] = useState(1);
  const [booking, setBooking] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [moving, setMoving] = useState<Visit | null>(null);
  const [cancelling, setCancelling] = useState<Visit | null>(null);

  const checkIn = useAction();

  const query = new URLSearchParams({ page: String(page), ...(date && { date }), ...(status && { status }) });
  const { data, error, reload } = useLoad<Page<Visit>>(`/appointments?${query}`, 15_000);
  const done = () => {
    setBooking(false);
    setPatient(null);
    setMoving(null);
    setCancelling(null);
    void reload();
  };

  const isToday = ({ startsAt, branch }: Visit) => dateIn(branch.timezone, new Date(startsAt)) === dateIn(branch.timezone);
  const arrived = (visit: Visit) =>
    checkIn.run(async () => {
      try {
        await api(`/queue/${visit.id}/check-in`, { method: "POST", body: { version: visit.version } });
      } finally {
        await reload();
      }
    });

  return (
    <>
      <Panel
        title="Visits"
        icon={<CalendarDays />}
        actions={
          <>
            <input type="date" aria-label="Day" value={date} onChange={(event) => { setDate(event.target.value); setPage(1); }} className="h-11 rounded-lg border border-line-strong bg-surface px-3 text-[0.9375rem]" />
            {date && <Button variant="quiet" onClick={() => { setDate(""); setPage(1); }}>All days</Button>}
            <Select label="Status" hideLabel value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
              <option value="">Every status</option>
              {STATUSES.map((one) => <option key={one} value={one}>{statusLabel(one)}</option>)}
            </Select>
            {canChange && <Button onClick={() => setBooking(true)}><Plus aria-hidden="true" /> Book a visit</Button>}
          </>
        }
      >
        <ListState loading={!data} error={checkIn.error || error} empty={data?.items.length === 0 && "No visits match this day and status."} />
        {!!data?.items.length && (
          <VisitTable
            visits={data.items}
            showDay={!date}
            actions={canChange ? (visit) => (
              <span className="flex justify-end gap-2">
                {visit.status === "BOOKED" && isToday(visit) && <IconButton icon={UserCheck} label="Check in: the patient has arrived" of={visit.patient.fullName} variant="primary" disabled={checkIn.busy} onClick={() => arrived(visit)} />}
                <IconLink icon={UserRound} label="Open the patient record" of={visit.patient.fullName} href={`/dashboard/patients?search=${patientNumber(visit.patient.number)}`} />
                {CAN_MOVE.includes(visit.status) && <IconButton icon={CalendarClock} label="Move to another time" of={visit.patient.fullName} onClick={() => setMoving(visit)} />}
                {CAN_CANCEL.includes(visit.status) && <IconButton icon={CalendarX2} label="Cancel this visit" of={visit.patient.fullName} variant="danger" onClick={() => setCancelling(visit)} />}
              </span>
            ) : undefined}
          />
        )}
        {data && <Pager {...data} onPage={setPage} />}
      </Panel>
      {booking && (
        <Modal wide title={patient ? `Book a visit for ${patient.fullName}` : "Who is the visit for?"} onClose={done}>
          {patient ? <BookingForm patientId={patient.id} onDone={done} /> : <PatientFinder onPick={setPatient} />}
        </Modal>
      )}
      {moving && (
        <Modal wide title={`New time for ${moving.patient.fullName}`} onClose={done}>
          <BookingForm visit={moving} onDone={done} />
        </Modal>
      )}
      {cancelling && <CancelVisit visit={cancelling} onClose={() => setCancelling(null)} onDone={done} />}
    </>
  );
}
