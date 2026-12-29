import { ROLE_NAMES, type Role } from "@/lib/api";

// Made by `npm run db:seed` in the backend. Shown on a developer's PC only.
const PASSWORD = "Demo@12345";
const ACCOUNTS: [Role, string][] = [
  ["ADMIN", "admin@healthcare.test"],
  ["RECEPTIONIST", "reception@healthcare.test"],
  ["DOCTOR", "doctor@healthcare.test"],
  ["LAB_TECHNICIAN", "technician@healthcare.test"],
  ["LAB_REVIEWER", "reviewer@healthcare.test"],
  ["PATIENT", "patient@healthcare.test"],
];

export function DemoAccounts({
  onPick,
}: {
  onPick: (account: { email: string; password: string }) => void;
}) {
  return (
    <div className="mt-5 border-t border-line pt-4">
      <p className="text-sm text-muted">Fill in a demo account</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {ACCOUNTS.map(([role, email]) => (
          <button
            key={role}
            type="button"
            onClick={() => onPick({ email, password: PASSWORD })}
            className="cursor-pointer rounded-md border border-line px-2.5 py-1.5 text-sm text-silver transition-colors duration-150 hover:border-line-strong hover:text-ink"
          >
            {ROLE_NAMES[role]}
          </button>
        ))}
      </div>
    </div>
  );
}
