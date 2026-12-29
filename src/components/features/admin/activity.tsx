"use client";

import { ScrollText } from "lucide-react";
import { useState } from "react";
import { ListState, Panel } from "@/components/ui/panel";
import { Pager, Table } from "@/components/ui/table";
import { ROLE_NAMES } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { AuditRow, Page } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

const words = (code: string) => {
  const text = code.toLowerCase().replaceAll("_", " ");
  return text[0].toUpperCase() + text.slice(1);
};

export function Activity() {
  const [page, setPage] = useState(1);
  const { data, error } = useLoad<Page<AuditRow>>(`/audit-logs?page=${page}`, 15_000);
  return (
    <Panel title="Who did what" icon={<ScrollText />}>
      <ListState loading={!data} error={error} empty={data?.items.length === 0 && "Nothing has happened yet."} />
      {!!data?.items.length && (
        <Table columns={["Time", "Person", "Role", "Action", "Record"]}>
          {data.items.map((row) => (
            <tr key={row.id}>
              <td className="whitespace-nowrap text-muted tabular-nums">{formatDateTime(row.at)}</td>
              <td className="font-medium whitespace-nowrap">{row.actor?.fullName ?? "Not logged in"}</td>
              <td className="whitespace-nowrap">{row.actor ? ROLE_NAMES[row.actor.role] : ""}</td>
              <td className="whitespace-nowrap">{words(row.action)}</td>
              <td className="whitespace-nowrap text-muted">{words(row.entityType)}{row.entityId && ` ${row.entityId.slice(0, 8)}`}</td>
            </tr>
          ))}
        </Table>
      )}
      {data && <Pager {...data} onPage={setPage} />}
    </Panel>
  );
}
