import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/status-badge";
import { Table } from "@/components/ui/table";
import { formatDay, formatTime, patientNumber } from "@/lib/format";
import type { Visit } from "@/lib/types";

export function VisitTable({ visits, showDay = false, actions }: { visits: Visit[]; showDay?: boolean; actions?: (visit: Visit) => ReactNode }) {
  return (
    <Table columns={["Serial", "Patient", "Number", "Phone", "Doctor", "Time", "Status", ...(actions ? [""] : [])]}>
      {visits.map((visit) => {
        const { timezone } = visit.branch;
        return (
          <tr key={visit.id}>
            <td className="font-medium tabular-nums">{visit.serial}</td>
            <td className="font-medium whitespace-nowrap">{visit.patient.fullName}</td>
            <td className="whitespace-nowrap text-muted tabular-nums">{patientNumber(visit.patient.number)}</td>
            <td className="whitespace-nowrap text-muted tabular-nums">{visit.patient.phone}</td>
            <td className="whitespace-nowrap">{visit.doctorName}</td>
            <td className="whitespace-nowrap">{showDay && `${formatDay(visit.startsAt, timezone)}, `}{formatTime(visit.startsAt, timezone)}</td>
            <td><StatusBadge status={visit.status} /></td>
            {actions && <td className="text-right whitespace-nowrap">{actions(visit)}</td>}
          </tr>
        );
      })}
    </Table>
  );
}
