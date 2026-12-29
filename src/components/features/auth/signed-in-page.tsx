"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { ApiError, api, type CurrentUser, homeOf, messageOf, ROLE_NAMES } from "@/lib/api";

/**
 * First page after login. It sends people to their own area for convenience;
 * the backend is what decides who may read or change anything.
 */
export function SignedInPage({
  area,
  children,
}: {
  area: "/dashboard" | "/portal";
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let current = true;
    api<CurrentUser>("/auth/me").then(
      (found) => {
        if (!current) return;
        if (homeOf(found) === area) setUser(found);
        else router.replace(homeOf(found));
      },
      (caught) => {
        if (!current) return;
        if (caught instanceof ApiError && caught.status === 401) {
          router.replace("/login");
        } else setError(messageOf(caught));
      },
    );
    return () => {
      current = false;
    };
  }, [area, router]);

  async function logOut() {
    setLeaving(true);
    setError("");
    try {
      await api("/auth/logout", { method: "POST" });
      router.replace("/login");
    } catch (caught) {
      // Never pretend: the session is still open on the server.
      setError(messageOf(caught));
      setLeaving(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-8">
        <Brand />
        {user && (
          <Button variant="quiet" onClick={logOut} busy={leaving} busyLabel="Logging out…">
            Log out
          </Button>
        )}
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-5 py-10 sm:px-8">
        <FormError message={error} />
        {!user && !error && (
          <p role="status" className="text-muted">
            Loading your page…
          </p>
        )}
        {user && (
          <>
            <div>
              <h1 className="font-display text-4xl tracking-[-0.02em] text-balance">
                Welcome, {user.fullName}
              </h1>
              <p className="mt-2 text-muted">
                {ROLE_NAMES[user.role]} · {user.email}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5 text-pretty text-silver">
              {children}
            </div>
            <Link href="/change-password" className="self-start text-sm text-accent hover:underline">
              Change password
            </Link>
          </>
        )}
      </main>
    </div>
  );
}
