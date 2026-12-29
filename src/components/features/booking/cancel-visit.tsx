"use client";

import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { api } from "@/lib/api";
import { formatDay, formatTime } from "@/lib/format";
import type { Visit } from "@/lib/types";
import { useAction } from "@/lib/use-load";

export function CancelVisit({ visit, onClose, onDone }: { visit: Visit; onClose: () => void; onDone: () => void }) {
  const { busy, error, run } = useAction();
  const { timezone } = visit.branch;
  return (
    <Modal title="Cancel this visit?" onClose={onClose}>
      <p className="text-muted">
        {visit.patient.fullName} with {visit.doctorName}, {formatDay(visit.startsAt, timezone)} at {formatTime(visit.startsAt, timezone)}. The time becomes free for someone else.
      </p>
      <div className="mt-4"><FormError message={error} /></div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="quiet" onClick={onClose}>Keep the visit</Button>
        <Button
          variant="danger"
          busy={busy}
          busyLabel="Cancelling…"
          onClick={() => run(async () => {
            await api(`/appointments/${visit.id}/cancel`, { method: "POST", body: { version: visit.version } });
            onDone();
          })}
        >
          Cancel the visit
        </Button>
      </div>
    </Modal>
  );
}
