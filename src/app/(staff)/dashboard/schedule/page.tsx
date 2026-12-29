import type { Metadata } from "next";
import { Schedules } from "@/components/features/schedule/schedules";

export const metadata: Metadata = { title: "Schedules" };

export default function SchedulePage() {
  return <Schedules />;
}
