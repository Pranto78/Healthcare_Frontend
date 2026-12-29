import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/features/auth/login-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Less waiting, better care"
      intro="Log in to manage your visits, or to run your day at the clinic."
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
