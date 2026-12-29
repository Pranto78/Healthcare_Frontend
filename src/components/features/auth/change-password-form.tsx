"use client";

import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { useAuthForm } from "./use-auth-form";

export function ChangePasswordForm() {
  const { onSubmit, error, busy } = useAuthForm("/auth/change-password");
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
      />
      <Field
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        hint="At least 10 characters."
      />
      <FormError message={error} />
      <Button type="submit" busy={busy} busyLabel="Saving…">
        Save new password
      </Button>
    </form>
  );
}
