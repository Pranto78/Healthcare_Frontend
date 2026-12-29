"use client";

import { useState } from "react";
import { useUser } from "@/components/layout/user-context";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { api } from "@/lib/api";
import { formatDay, formatTime } from "@/lib/format";
import type { Visit } from "@/lib/types";
import { useAction } from "@/lib/use-load";
import { type Choice, SlotPicker } from "./slot-picker";

/** Books a new visit, or moves `visit` to a new time. */
export function BookingForm({ patientId, visit, onDone }: { patientId?: string; visit?: Visit; onDone: (visit: Visit) => void }) {
  const { role, branchId } = useUser();
  const [choice, setChoice] = useState<Choice | null>(null);
  // A new key loads the free times again after somebody else took one.
  const [attempt, setAttempt] = useState(0);
  const { busy, error, run } = useAction();

  async function save() {
    if (!choice) return;
    const where = { doctorId: choice.doctor.id, startsAt: choice.slot.startsAt };
    const saved = await run(async () => {
      const body = visit ? { ...where, version: visit.version } : { ...where, patientId };
      onDone(await api<Visit>(visit ? `/appointments/${visit.id}/reschedule` : "/appointments", { method: "POST", body }));
    });
    if (!saved) {
      setChoice(null);
      setAttempt(attempt + 1);
    }
  }

  const timezone = choice?.doctor.branches[0]?.timezone;
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <SlotPicker key={attempt} choice={choice} onChoose={setChoice} branchId={role === "RECEPTIONIST" ? branchId : null} firstDoctorId={choice?.doctor.id ?? visit?.doctorId} />
      <FormError message={error} />
      <Button onClick={save} disabled={!choice} busy={busy} busyLabel="Saving…">
        {choice
          ? `${visit ? "Move to" : "Book"} ${formatDay(choice.slot.startsAt, timezone)}, ${formatTime(choice.slot.startsAt, timezone)}`
          : "Choose a time"}
      </Button>
    </div>
  );
}
