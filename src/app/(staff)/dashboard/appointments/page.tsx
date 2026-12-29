import type { Metadata } from "next";
import { Appointments } from "@/components/features/booking/appointments";

export const metadata: Metadata = { title: "Appointments" };

export default async function AppointmentsPage({ searchParams }: { searchParams: Promise<{ status?: string | string[] }> }) {
  const { status } = await searchParams;
  return <Appointments firstStatus={typeof status === "string" ? status : ""} />;
}
