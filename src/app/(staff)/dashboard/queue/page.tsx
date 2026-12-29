import type { Metadata } from "next";
import { QueueBoard } from "@/components/features/queue/queue-board";

export const metadata: Metadata = { title: "Live queue" };

export default function QueuePage() {
  return <QueueBoard />;
}
