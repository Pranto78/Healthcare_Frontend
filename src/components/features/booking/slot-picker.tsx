"use client";

import { useEffect, useState } from "react";
import { ListState } from "@/components/ui/panel";
import { Select } from "@/components/ui/select";
import { addDays, dateIn, formatDay, formatMoney, formatTime } from "@/lib/format";
import type { Doctor, Slot } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

const DAYS_AHEAD = 60;

export interface Choice {
  doctor: Doctor;
  slot: Slot;
}

/** Doctor, day and free time. `branchId` limits it to one branch. */
export function SlotPicker({ choice, onChoose, branchId, firstDoctorId, refresh = 0 }: {
  choice: Choice | null;
  onChoose: (choice: Choice | null) => void;
  branchId?: string | null;
  firstDoctorId?: string;
  /** A new number loads the free times again at once. */
  refresh?: number;
}) {
  const { data: all, error: doctorsError } = useLoad<Doctor[]>("/doctors");
  const doctors = all?.filter(({ branches }) => branches.some(({ id }) => !branchId || id === branchId));
  const [pickedId, setPickedId] = useState(firstDoctorId);
  const doctor = doctors?.find(({ id }) => id === pickedId) ?? doctors?.[0];
  const timezone = doctor?.branches[0]?.timezone;
  const today = dateIn(timezone);
  const [pickedDate, setDate] = useState<string>();
  const date = pickedDate ?? today;
  const { data, error, reload } = useLoad<Slot[]>(doctor ? `/doctors/${doctor.id}/slots?date=${date}` : null, 15_000);
  useEffect(() => {
    if (refresh) void reload();
  }, [refresh, reload]);
  const free = data?.filter((slot) => slot.free && (!branchId || slot.branchId === branchId));

  if (!doctors) return <ListState loading error={doctorsError} />;
  if (!doctor) return <ListState loading={false} empty="No doctor has working hours here yet." />;

  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index));
  const chip = (on: boolean) =>
    `cursor-pointer rounded-lg border px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150 ${on ? "border-accent bg-accent text-on-accent" : "border-line-strong hover:border-accent"}`;

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Select label="Doctor" value={doctor.id} onChange={(event) => { setPickedId(event.target.value); onChoose(null); }}>
        {doctors.map((one) => (
          <option key={one.id} value={one.id}>
            {one.fullName} · {one.specialty} · {formatMoney(one.feeMinor)} · {one.branches.map(({ name }) => name).join(", ")}
          </option>
        ))}
      </Select>
      <fieldset className="flex min-w-0 flex-col gap-1.5">
        <legend className="mb-1.5 text-sm text-silver">Day</legend>
        <div className="flex flex-wrap items-center gap-2">
          {days.map((day, index) => (
            <button key={day} type="button" aria-pressed={day === date} onClick={() => { setDate(day); onChoose(null); }} className={chip(day === date)}>
              {index === 0 ? "Today" : formatDay(`${day}T00:00:00Z`, "UTC")}
            </button>
          ))}
          <input
            type="date"
            aria-label="Another day"
            min={today}
            max={addDays(today, DAYS_AHEAD)}
            value={date}
            onChange={(event) => { if (event.target.value) { setDate(event.target.value); onChoose(null); } }}
            className="h-10 rounded-lg border border-line-strong bg-surface px-2.5 text-sm"
          />
        </div>
      </fieldset>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm text-silver">Free times</legend>
        <ListState loading={!free} error={error} empty={free?.length === 0 && "No free times on this day. Try another day or doctor."} />
        {!!free?.length && (
          <div className="scroll-panel grid max-h-56 grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2 overflow-y-auto pr-1">
            {free.map((slot) => (
              <button key={slot.startsAt} type="button" aria-pressed={choice?.slot.startsAt === slot.startsAt} onClick={() => onChoose({ doctor, slot })} className={chip(choice?.slot.startsAt === slot.startsAt)}>
                {formatTime(slot.startsAt, timezone)}
                <span className="block text-xs opacity-80">Serial {slot.serial}</span>
              </button>
            ))}
          </div>
        )}
      </fieldset>
    </div>
  );
}
