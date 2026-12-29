import type { Metadata } from "next";
import { SignedInPage } from "@/components/features/auth/signed-in-page";

export const metadata: Metadata = { title: "My visits" };

export default function PortalPage() {
  return (
    <SignedInPage area="/portal">
      Your account is ready. Booking and your place in the queue will appear
      here soon.
    </SignedInPage>
  );
}
