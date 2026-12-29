"use client";

import { CalendarPlus, Link2, Pencil, Plus, UserRound, Users } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { ListState, Panel } from "@/components/ui/panel";
import { StatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { ageOf, formatDate, formatDateTime, patientNumber } from "@/lib/format";
import type { PatientDetails } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";
import { BookingForm } from "../booking/booking-form";
import { PatientFinder } from "./patient-finder";
import { PatientForm } from "./patient-form";

type Dialog = "new" | "edit" | "book" | "link" | null;

export function Patients({ firstSearch }: { firstSearch: string }) {
  const [pickedId, setPickedId] = useState<string>();
  const [dialog, setDialog] = useState<Dialog>(null);
  // A new key loads the list again after a change.
  const [changes, setChanges] = useState(0);
  const { data, error, reload } = useLoad<PatientDetails>(pickedId ? `/patients/${pickedId}` : null);
  const close = () => setDialog(null);
  const saved = (id: string) => {
    close();
    setPickedId(id);
    setChanges(changes + 1);
    if (id === pickedId) void reload();
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <Panel title="All patients" icon={<Users />} actions={<Button small onClick={() => setDialog("new")}><Plus aria-hidden="true" /> New patient</Button>}>
        <PatientFinder key={changes} firstSearch={firstSearch} pickedId={pickedId} onPick={({ id }) => setPickedId(id)} />
      </Panel>
      <Panel
        title={data?.fullName ?? "Patient record"}
        icon={<UserRound />}
        actions={data && (
          <>
            <IconButton icon={Pencil} label="Edit the details" of={data.fullName} onClick={() => setDialog("edit")} />
            {!data.user && <IconButton icon={Link2} label="Link a login to this record" of={data.fullName} onClick={() => setDialog("link")} />}
            <Button small onClick={() => setDialog("book")}><CalendarPlus aria-hidden="true" /> Book a visit</Button>
          </>
        )}
      >
        {!pickedId ? (
          <ListState loading={false} empty="Choose a patient from the list to see their record." />
        ) : !data ? (
          <ListState loading error={error} />
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 pb-4 text-sm sm:grid-cols-3 [&_dt]:text-muted">
              <div><dt>Number</dt><dd className="tabular-nums">{patientNumber(data.number)}</dd></div>
              <div><dt>Phone</dt><dd className="tabular-nums">{data.phone}</dd></div>
              <div><dt>Born</dt><dd>{formatDate(data.dateOfBirth, "UTC")} ({ageOf(data.dateOfBirth)} years)</dd></div>
              <div><dt>Sex</dt><dd className="capitalize">{data.sex.toLowerCase()}</dd></div>
              <div><dt>Address</dt><dd>{data.address ?? "Not given"}</dd></div>
              <div className="min-w-0"><dt>Login</dt><dd className="truncate">{data.user?.email ?? "None"}</dd></div>
            </dl>
            <h3 className="border-t border-line px-4 pt-4 pb-2 text-sm font-medium">Visits</h3>
            <ListState loading={false} empty={data.appointments.length === 0 && "No visits yet."} />
            <ul className="scroll-panel max-h-80 overflow-y-auto">
              {data.appointments.map((visit) => (
                <li key={visit.id} className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-sm">
                  <span>
                    <span className="block">{formatDateTime(visit.startsAt, visit.branch.timezone)}</span>
                    <span className="block text-muted">{visit.doctorName} · {visit.branch.name}</span>
                  </span>
                  <StatusBadge status={visit.status} />
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
      {dialog === "new" && <Modal title="Register a patient" onClose={close}><PatientForm onDone={({ id }) => saved(id)} /></Modal>}
      {dialog === "edit" && data && <Modal title="Edit details" onClose={close}><PatientForm patient={data} onDone={({ id }) => saved(id)} /></Modal>}
      {dialog === "book" && data && <Modal wide title={`Book a visit for ${data.fullName}`} onClose={close}><BookingForm patientId={data.id} onDone={() => saved(data.id)} /></Modal>}
      {dialog === "link" && data && <Modal title="Link a login" onClose={close}><LinkLogin id={data.id} onDone={() => saved(data.id)} /></Modal>}
    </div>
  );
}

function LinkLogin({ id, onDone }: { id: string; onDone: () => void }) {
  const { busy, error, run } = useAction();
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    void run(async () => {
      await api(`/patients/${id}/link-login`, { method: "POST", body });
      onDone();
    });
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-pretty text-muted">Check the person&apos;s ID first. After this, whoever uses this login sees this medical record. Visits they booked online move here too.</p>
      <Field label="Email of the patient's login" name="email" type="email" required />
      <FormError message={error} />
      <Button type="submit" busy={busy} busyLabel="Linking…">I checked the ID, link it</Button>
    </form>
  );
}
