import type { Metadata } from "next";
import { PortalHome } from "@/components/features/portal/portal-home";

export const metadata: Metadata = { title: "My visits" };

export default function PortalPage() {
  return <PortalHome />;
}
