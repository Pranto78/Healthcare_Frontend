"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { ListState } from "@/components/ui/panel";
import { ageOf, patientNumber } from "@/lib/format";
import type { Page, Patient } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

/** Search in all branches, used on the patient page and while booking. */
export function PatientFinder({ onPick, pickedId, firstSearch = "" }: { onPick: (patient: Patient) => void; pickedId?: string; firstSearch?: string }) {
  const [search, setSearch] = useState(firstSearch);
  const { data, error } = useLoad<Page<Patient>>(`/patients?pageSize=30&search=${encodeURIComponent(search.trim())}`);
  return (
    <div className="flex min-h-0 flex-col">
      <div className="relative px-4 pb-3">
        <Search className="absolute top-3.5 left-7 size-4 text-muted" aria-hidden="true" />
        <input type="search" aria-label="Name, phone or number" placeholder="Name, phone or number" value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 w-full rounded-lg border border-line-strong bg-surface pr-3 pl-9 text-[0.9375rem] placeholder:text-muted" />
      </div>
      <ListState loading={!data} error={error} empty={data?.items.length === 0 && "Nobody found. Check the spelling, or register a new patient."} />
      <ul className="scroll-panel max-h-[60dvh] overflow-y-auto rounded-b-xl">
        {data?.items.map((patient) => (
          <li key={patient.id} className="border-t border-line">
            <button type="button" onClick={() => onPick(patient)} aria-pressed={patient.id === pickedId} className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-canvas ${patient.id === pickedId ? "bg-accent-soft" : ""}`}>
              <span className="min-w-0">
                <span className="block truncate font-medium">{patient.fullName}</span>
                <span className="block text-sm text-muted tabular-nums">{patient.phone} · {ageOf(patient.dateOfBirth)} years</span>
              </span>
              <span className="shrink-0 text-sm text-muted tabular-nums">{patientNumber(patient.number)}</span>
            </button>
          </li>
        ))}
      </ul>
      {data && data.total > data.items.length && <p className="border-t border-line px-4 py-2.5 text-sm text-muted">Showing {data.items.length} of {data.total}. Type more to narrow it down.</p>}
    </div>
  );
}
