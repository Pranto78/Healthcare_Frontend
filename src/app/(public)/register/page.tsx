import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/features/auth/register-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      intro="For patients. Clinic staff get their login from the Admin."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
