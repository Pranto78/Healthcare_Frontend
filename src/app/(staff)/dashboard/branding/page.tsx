import type { Metadata } from "next";
import { Branding } from "@/components/features/admin/branding";

export const metadata: Metadata = { title: "Branding" };

export default function BrandingPage() {
  return <Branding />;
}
