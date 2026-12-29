import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/features/auth/change-password-form";
import { AuthShell } from "@/components/layout/auth-shell";

export const metadata: Metadata = { title: "Change password" };

export default function ChangePasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      intro="This logs you out on every other device."
    >
      <ChangePasswordForm />
    </AuthShell>
  );
}
