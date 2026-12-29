import { HealthStatus } from "@/components/features/health/health-status";

// Temporary page for Part 0. The landing page replaces it in Part 2.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="text-2xl font-semibold">Healthcare &amp; Diagnostic Center</h1>
      <HealthStatus />
    </main>
  );
}
