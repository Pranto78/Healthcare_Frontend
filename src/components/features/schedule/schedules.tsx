"use client";

import { CalendarClock, Palmtree, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { useUser } from "@/components/layout/user-context";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { ListState, Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { api } from "@/lib/api";
import { clock, formatDateTime, WEEKDAYS } from "@/lib/format";
import type { Branch, Doctor, Plan } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";

export function Schedules() {
  const user = useUser();
  const { data, error, reload } = useLoad<Doctor[]>("/doctors");
  const [picked, setPicked] = useState("");
  const doctors = data?.filter(({ userId }) => user.role === "ADMIN" || userId === user.id);
  const doctor = doctors?.find(({ id }) => id === picked) ?? doctors?.[0];
  if (!doctor) return <Panel><ListState loading={!data} error={error} empty="There are no doctors yet." /></Panel>;
  return (
    <>
      {user.role === "ADMIN" && (
        <div className="flex flex-wrap items-end gap-4">
          <Select label="Doctor" value={doctor.id} onChange={(event) => setPicked(event.target.value)} className="w-full max-w-md">
            {doctors!.map((one) => <option key={one.id} value={one.id}>{one.fullName} · {one.specialty}</option>)}
          </Select>
          <Details key={doctor.id} doctor={doctor} onSaved={reload} />
        </div>
      )}
      <DoctorPlan key={doctor.id} id={doctor.id} />
    </>
  );
}

/** What patients see when they choose a doctor. Admin only. */
function Details({ doctor, onSaved }: { doctor: Doctor; onSaved: () => Promise<void> }) {
  const { busy, error, run, setError } = useAction();
  const [open, setOpen] = useState(false);
  const close = () => {
    setOpen(false);
    setError("");
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void run(async () => {
      await api(`/doctors/${doctor.id}`, { method: "PUT", body: { specialty: form.get("specialty"), feeMinor: Math.round(Number(form.get("fee")) * 100) } });
      await onSaved();
      close();
    });
  }

  return (
    <>
      <Button variant="quiet" onClick={() => setOpen(true)}>Specialty and fee</Button>
      {open && (
        <Modal title={doctor.fullName} onClose={close}>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <Field label="Specialty" name="specialty" defaultValue={doctor.specialty} required maxLength={80} />
            <Field label="Fee in taka" name="fee" type="number" min={0} step="0.01" defaultValue={doctor.feeMinor / 100} required />
            <FormError message={error} />
            <Button type="submit" busy={busy} busyLabel="Saving…">Save</Button>
          </form>
        </Modal>
      )}
    </>
  );
}

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

function DoctorPlan({ id }: { id: string }) {
  const plan = useLoad<Plan>(`/doctors/${id}/plan`);
  const { data: branches } = useLoad<Branch[]>("/branches");
  const hours = useAction();
  const leave = useAction();
  const [told, setTold] = useState("");

  function addHours(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void hours.run(async () => {
      await api(`/doctors/${id}/schedules`, {
        method: "POST",
        body: {
          branchId: form.get("branchId"),
          weekday: Number(form.get("weekday")),
          startMinute: toMinutes(String(form.get("start"))),
          endMinute: toMinutes(String(form.get("end"))),
          slotMinutes: Number(form.get("slotMinutes")),
        },
      });
      await plan.reload();
    });
  }

  function addLeave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    setTold("");
    void leave.run(async () => {
      const { affected } = await api<{ affected: number }>(`/doctors/${id}/leaves`, {
        method: "POST",
        body: {
          startsAt: new Date(String(form.get("startsAt"))).toISOString(),
          endsAt: new Date(String(form.get("endsAt"))).toISOString(),
          ...(form.get("reason") && { reason: form.get("reason") }),
        },
      });
      setTold(affected ? `Leave saved. ${affected} visit(s) need a new time, and patients with a login were told.` : "Leave saved. No visits were booked in that time.");
      element.reset();
      await plan.reload();
    });
  }

  const remove = (action: typeof hours, path: string) =>
    action.run(async () => {
      await api(`/doctors/${id}/${path}`, { method: "DELETE" });
      await plan.reload();
    });

  if (!plan.data) return <Panel><ListState loading error={plan.error} /></Panel>;
  const { schedules, leaves } = plan.data;
  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <Panel title="Weekly hours" icon={<CalendarClock />}>
        <ListState loading={false} empty={schedules.length === 0 && "No working hours yet, so nobody can book."} />
        <ul className="scroll-panel max-h-80 overflow-y-auto">
          {schedules.map((one) => (
            <li key={one.id} className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-sm">
              <span>
                <span className="font-medium">{WEEKDAYS[one.weekday]}</span>, {clock(one.startMinute)} to {clock(one.endMinute)}
                <span className="block text-muted">{one.branch.name} · {one.slotMinutes} minutes per patient</span>
              </span>
              <IconButton icon={Trash2} label="Remove these hours" of={`${WEEKDAYS[one.weekday]} ${clock(one.startMinute)}`} variant="danger" disabled={hours.busy} onClick={() => remove(hours, `schedules/${one.id}`)} confirm={{ title: "Remove these hours?", text: `Patients can no longer book ${WEEKDAYS[one.weekday]}, ${clock(one.startMinute)} to ${clock(one.endMinute)}.`, button: "Remove hours" }} />
            </li>
          ))}
        </ul>
        <form onSubmit={addHours} className="flex flex-col gap-4 border-t border-line p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Day" name="weekday">{WEEKDAYS.map((day, index) => <option key={day} value={index}>{day}</option>)}</Select>
            <Select label="Branch" name="branchId" required>{branches?.map(({ id: value, name }) => <option key={value} value={value}>{name}</option>)}</Select>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Field label="From" name="start" type="time" defaultValue="09:00" required />
            <Field label="To" name="end" type="time" defaultValue="13:00" required />
            <Field label="Minutes each" name="slotMinutes" type="number" min={5} max={240} defaultValue={15} required />
          </div>
          <FormError message={hours.error} />
          <Button type="submit" variant="quiet" busy={hours.busy} busyLabel="Saving…">Add hours</Button>
        </form>
      </Panel>
      <Panel title="Leave" icon={<Palmtree />}>
        <ListState loading={false} empty={leaves.length === 0 && "No leave is planned."} />
        <ul>
          {leaves.map((one) => (
            <li key={one.id} className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 text-sm">
              <span>
                {formatDateTime(one.startsAt)} to {formatDateTime(one.endsAt)}
                {one.reason && <span className="block text-muted">{one.reason}</span>}
              </span>
              <IconButton icon={Trash2} label="Remove this leave" of={formatDateTime(one.startsAt)} variant="danger" disabled={leave.busy} onClick={() => remove(leave, `leaves/${one.id}`)} confirm={{ title: "Remove this leave?", text: "Patients can book this time again. Visits that already need a new time stay that way.", button: "Remove leave" }} />
            </li>
          ))}
        </ul>
        <form onSubmit={addLeave} className="flex flex-col gap-4 border-t border-line p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="From" name="startsAt" type="datetime-local" required />
            <Field label="To" name="endsAt" type="datetime-local" required />
          </div>
          <Field label="Reason (optional, staff only)" name="reason" maxLength={200} />
          <p className="text-sm text-pretty text-muted">Visits in this time are kept, not cancelled. Each patient is asked to choose a new time.</p>
          <FormError message={leave.error} />
          {told && <p role="status" className="rounded-lg bg-accent-soft px-3 py-2.5 text-sm">{told}</p>}
          <Button type="submit" busy={leave.busy} busyLabel="Saving…">Add leave</Button>
        </form>
      </Panel>
    </div>
  );
}
