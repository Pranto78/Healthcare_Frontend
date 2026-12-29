import type { Metadata } from "next";
import { UsersAdmin } from "@/components/features/admin/users";

export const metadata: Metadata = { title: "Users" };

export default function UsersPage() {
  return <UsersAdmin />;
}
