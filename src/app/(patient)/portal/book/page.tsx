import type { Metadata } from "next";
import { BookVisit } from "@/components/features/portal/book-visit";

export const metadata: Metadata = { title: "Book a visit" };

export default async function BookPage({ searchParams }: { searchParams: Promise<{ move?: string | string[] }> }) {
  const { move } = await searchParams;
  return <BookVisit moveId={typeof move === "string" ? move : undefined} />;
}
