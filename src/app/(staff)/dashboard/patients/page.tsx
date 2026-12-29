import type { Metadata } from "next";
import { Patients } from "@/components/features/patients/patients";

export const metadata: Metadata = { title: "Patients" };

export default async function PatientsPage({ searchParams }: { searchParams: Promise<{ search?: string | string[] }> }) {
  const { search } = await searchParams;
  const text = typeof search === "string" ? search : "";
  // The key starts a new search when the menu is used on this page.
  return <Patients key={text} firstSearch={text} />;
}
