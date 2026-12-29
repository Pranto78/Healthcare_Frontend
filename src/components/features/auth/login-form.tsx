"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/layout/site-provider";
import { Button } from "@/components/ui/button";
import { Field, FormError } from "@/components/ui/field";
import { api, type CurrentUser, homeOf } from "@/lib/api";
import { DemoAccounts } from "./demo-accounts";
import { useAuthForm } from "./use-auth-form";

export function LoginForm() {
  const router = useRouter();
  const { t } = useSite();
  const { onSubmit, error, busy } = useAuthForm("/auth/login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Someone who is still logged in goes straight to their own page.
  useEffect(() => {
    api<CurrentUser>("/auth/me").then(
      (user) => router.replace(homeOf(user)),
      () => {},
    );
  }, [router]);

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <FormError message={error} />
        <Button type="submit" busy={busy} busyLabel="Logging in…">
          {t("login.button")}
        </Button>
      </form>
      {process.env.NODE_ENV === "development" && (
        <DemoAccounts
          onPick={(account) => {
            setEmail(account.email);
            setPassword(account.password);
          }}
        />
      )}
    </>
  );
}
