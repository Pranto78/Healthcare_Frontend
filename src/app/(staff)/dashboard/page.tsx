import type { Metadata } from "next";
import { SignedInPage } from "@/components/features/auth/signed-in-page";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <SignedInPage area="/dashboard">
      Your login works. The tools for your role will appear here as each part is
      built.
    </SignedInPage>
  );
}
