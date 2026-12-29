"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { ApiError, api } from "@/lib/api";
import { dateIn } from "@/lib/format";
import type { Patient } from "@/lib/types";
import { useAction } from "@/lib/use-load";

/** Registers or edits a patient; `own` is a patient saving their own details. */
export function PatientForm({ patient, own = false, onDone }: { patient?: Patient; own?: boolean; onDone: (patient: Patient) => void }) {
  const { busy, error, run } = useAction();
  const [similar, setSimilar] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries([...new FormData(event.currentTarget)].filter(([, value]) => value !== ""));
    void run(async () => {
      try {
        onDone(
          patient
            ? await api<Patient>(`/patients/${patient.id}`, { method: "PUT", body: { ...fields, version: patient.version } })
            : await api<Patient>(own ? "/patients/me" : "/patients", { method: "POST", body: similar ? { ...fields, confirmedNew: true } : fields }),
        );
      } catch (caught) {
        if (caught instanceof ApiError && caught.code === "POSSIBLE_DUPLICATE") setSimilar(true);
        throw caught;
      }
    });
  }

  return (
    <form onSubmit={onSubmit} onChange={() => setSimilar(false)} className="flex flex-col gap-4">
      {!own && <Field label="Full name" name="fullName" defaultValue={patient?.fullName} required minLength={2} maxLength={100} />}
      <Field label="Phone" name="phone" type="tel" defaultValue={patient?.phone} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" name="dateOfBirth" type="date" max={dateIn()} defaultValue={patient?.dateOfBirth.slice(0, 10)} required />
        <Select label="Sex" name="sex" defaultValue={patient?.sex ?? ""} required>
          <option value="" disabled>Choose</option>
          <option value="FEMALE">Female</option>
          <option value="MALE">Male</option>
          <option value="OTHER">Other</option>
        </Select>
      </div>
      <Field label="Address (optional)" name="address" defaultValue={patient?.address ?? ""} maxLength={200} />
      <FormError message={error} />
      <Button type="submit" busy={busy} busyLabel="Saving…">{similar ? "Add as a new patient anyway" : patient ? "Save changes" : own ? "Save and continue" : "Register patient"}</Button>
    </form>
  );
}
