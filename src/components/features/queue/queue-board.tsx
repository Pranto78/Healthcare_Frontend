"use client";

import { CircleCheck, DoorOpen, ListOrdered, Megaphone, Undo2, UserCheck, UserRound, UserX } from "lucide-react";
import { useState } from "react";
import { useUser } from "@/components/layout/user-context";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { ListState, Panel } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { StatusBadge } from "@/components/ui/status-badge";
import { api } from "@/lib/api";
import { formatTime, patientNumber } from "@/lib/format";
import type { Doctor, Queue, QueueItem } from "@/lib/types";
import { useAction, useLoad } from "@/lib/use-load";

type Move = "check-in" | "skip" | "return" | "no-show" | "complete";

export function QueueBoard() {
  const user = useUser();
  const { data: doctors, error } = useLoad<Doctor[]>("/doctors");
  const [picked, setPicked] = useState("");
  if (!doctors) return <Panel><ListState loading error={error} /></Panel>;

  // One queue per doctor and branch, limited to what this person works with.
  const queues = doctors.flatMap((doctor) =>
    doctor.branches
      .filter(({ id }) => (user.role === "DOCTOR" ? doctor.userId === user.id : user.role === "ADMIN" || id === user.branchId))
      .map((branch) => ({ key: `${doctor.id} ${branch.id}`, doctor, branch })),
  );
  const queue = queues.find(({ key }) => key === picked) ?? queues[0];
  if (!queue) return <Panel><ListState loading={false} empty="There is no queue here yet. A doctor needs working hours first." /></Panel>;

  return (
    <>
      {queues.length > 1 && (
        <Select label="Queue" value={queue.key} onChange={(event) => setPicked(event.target.value)} className="max-w-md">
          {queues.map(({ key, doctor, branch }) => <option key={key} value={key}>{doctor.fullName} · {branch.name}</option>)}
        </Select>
      )}
      <Board key={queue.key} doctorId={queue.doctor.id} branchId={queue.branch.id} timezone={queue.branch.timezone} />
    </>
  );
}

function Board({ doctorId, branchId, timezone }: { doctorId: string; branchId: string; timezone: string }) {
  const { role } = useUser();
  const { data, error, setData, reload } = useLoad<Queue>(`/queue?doctorId=${doctorId}&branchId=${branchId}`, 4000);
  const action = useAction();
  const [note, setNote] = useState("");
  if (!data) return <Panel><ListState loading error={error} /></Panel>;

  const current = data.items.find(({ id }) => id === data.currentId);
  const waiting = data.waitingIds.map((id) => data.items.find((item) => item.id === id)!);
  const others = data.items.filter(({ status }) => status !== "CHECKED_IN" && status !== "IN_CONSULTATION");

  const run = (send: () => Promise<Queue>) =>
    action.run(async () => {
      try {
        setData(await send());
      } catch (caught) {
        void reload(); // someone else was faster: show the real state
        throw caught;
      }
    });
  const move = (item: QueueItem, name: Move, extra: { note?: string } = {}) =>
    run(() => api<Queue>(`/queue/${item.id}/${name}`, { method: "POST", body: { version: item.version, ...extra } }));

  async function callNext() {
    const text = note.trim();
    // The note belongs to the visit that ends now, so it is saved with it.
    if (current && text) {
      if (!(await move(current, "complete", { note: text }))) return;
      setNote("");
      if (!waiting.length) return;
    }
    await run(() => api<Queue>("/queue/call-next", { method: "POST", body: { doctorId, branchId, currentId: text && current ? null : data!.currentId } }));
  }

  return (
    <>
      <FormError message={action.error || error} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Panel title="With the doctor" icon={<UserRound />}>
          <div className="flex flex-col gap-4 px-4 pb-4">
            {current ? (
              <div className="flex items-center gap-4">
                <span className="font-display text-6xl leading-none text-accent tabular-nums">{current.serial}</span>
                <span className="min-w-0">
                  <span className="block truncate text-lg font-medium">{current.patient.fullName}</span>
                  <span className="block text-sm text-muted">{patientNumber(current.patient.number)}{current.calledAt && ` · since ${formatTime(current.calledAt, timezone)}`}</span>
                </span>
              </div>
            ) : (
              <p className="py-3 text-muted">Nobody is with the doctor.</p>
            )}
            {current && role === "DOCTOR" && (
              <label className="flex flex-col gap-1.5 text-sm text-silver">
                Note for this visit (only you can read it)
                <textarea value={note} onChange={(event) => setNote(event.target.value)} maxLength={4000} rows={3} className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-base text-ink" />
              </label>
            )}
            <Button onClick={callNext} busy={action.busy} disabled={!current && !waiting.length}>
              <Megaphone aria-hidden="true" />
              {waiting.length ? `Call serial ${waiting[0].serial}` : current ? "Finish this visit" : "Nobody is waiting"}
            </Button>
            {current && (
              <div className="flex gap-2">
                <Button small variant="quiet" disabled={action.busy} onClick={() => move(current, "skip")}><DoorOpen aria-hidden="true" /> Patient is away</Button>
                {waiting.length > 0 && (
                  <Button small variant="quiet" disabled={action.busy} onClick={async () => { if (await move(current, "complete", note.trim() ? { note: note.trim() } : {})) setNote(""); }}>
                    <CircleCheck aria-hidden="true" /> Finish without calling
                  </Button>
                )}
              </div>
            )}
          </div>
        </Panel>

        <Panel title={`Waiting (${waiting.length})`} icon={<ListOrdered />}>
          <ListState loading={false} empty={waiting.length === 0 && "Nobody is waiting. Check people in from the list below when they arrive."} />
          <ol className="scroll-panel max-h-96 overflow-y-auto">
            {waiting.map((item, index) => (
              <li key={item.id} className="flex items-center gap-4 border-t border-line px-4 py-2.5">
                <span className="w-8 text-xl font-medium tabular-nums">{item.serial}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{item.patient.fullName}</span>
                  <span className="block text-sm text-muted">{index === 0 ? "Next" : `${index} ahead, about ${index * data.averageMinutes} min`}</span>
                </span>
                <IconButton icon={DoorOpen} label="Away: skip until they are back" of={item.patient.fullName} disabled={action.busy} onClick={() => move(item, "skip")} />
              </li>
            ))}
          </ol>
        </Panel>
      </div>

      <Panel title="Everyone else today">
        <ListState loading={false} empty={others.length === 0 && "No other visits today."} />
        <ul>
          {others.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-2.5">
              <span className="w-8 font-medium tabular-nums">{item.serial}</span>
              <span className="min-w-40 flex-1">
                <span className="block font-medium">{item.patient.fullName}</span>
                <span className="block text-sm text-muted">{formatTime(item.startsAt, timezone)}</span>
              </span>
              <StatusBadge status={item.status} />
              <span className="flex gap-2">
                {item.status === "BOOKED" && <IconButton icon={UserCheck} label="Check in: the patient has arrived" of={item.patient.fullName} variant="primary" disabled={action.busy} onClick={() => move(item, "check-in")} />}
                {item.status === "SKIPPED" && <IconButton icon={Undo2} label="Is back: will be seen next" of={item.patient.fullName} variant="primary" disabled={action.busy} onClick={() => move(item, "return")} />}
                {(item.status === "BOOKED" || item.status === "SKIPPED") && <IconButton icon={UserX} label="Did not come: close this visit" of={item.patient.fullName} variant="danger" disabled={action.busy} onClick={() => move(item, "no-show")} confirm={{ title: "Did the patient not come?", text: `This closes the visit of ${item.patient.fullName}. It cannot be opened again.`, button: "Did not come" }} />}
              </span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
