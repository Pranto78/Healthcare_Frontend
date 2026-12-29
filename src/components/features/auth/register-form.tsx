"use client";

import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { useAuthForm } from "./use-auth-form";

export function RegisterForm() {
  const { onSubmit, error, busy } = useAuthForm("/auth/register");
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Full name" name="fullName" autoComplete="name" required minLength={2} maxLength={100} />
      <Field label="Email" name="email" type="email" autoComplete="username" required />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        hint="At least 10 characters."
      />
      <FormError message={error} />
      <Button type="submit" busy={busy} busyLabel="Creating account…">
        Create account
      </Button>
    </form>
  );
}
