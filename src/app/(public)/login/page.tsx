import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/features/auth/login-form";
import { AuthShell } from "@/components/layout/auth-shell";
import { getSite } from "@/lib/site";
import { TEXTS } from "@/lib/texts";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const { texts } = await getSite();
  return (
    <AuthShell
      title={texts["login.title"] ?? TEXTS["login.title"]}
      intro={texts["login.intro"] ?? TEXTS["login.intro"]}
      footer={
        <>
          <p>
            New patient?{" "}
            <Link href="/register" className="text-accent hover:underline">
              Create an account
            </Link>
          </p>
          <p className="mt-2">Forgot your password? Ask the clinic for a new one.</p>
        </>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
