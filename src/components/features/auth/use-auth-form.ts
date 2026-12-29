"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { ApiError, api, type CurrentUser, homeOf, messageOf } from "@/lib/api";

/** Sends an auth form, then opens the right page for the user's role. */
export function useAuthForm(path: string) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = [...new FormData(event.currentTarget)];
    // An empty optional field is left out instead of sent as "".
    const body = Object.fromEntries(fields.filter(([, value]) => value !== ""));
    setBusy(true);
    setError("");
    try {
      const user = await api<CurrentUser>(path, { method: "POST", body });
      router.replace(homeOf(user)); // stays busy until the next page opens
    } catch (caught) {
      if (caught instanceof ApiError && caught.code === "NOT_LOGGED_IN") {
        router.replace("/login");
        return;
      }
      setError(messageOf(caught));
      setBusy(false);
    }
  }

  return { onSubmit, error, busy };
}
