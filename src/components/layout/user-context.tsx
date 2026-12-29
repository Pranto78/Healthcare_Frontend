"use client";

import { createContext, useContext } from "react";
import type { CurrentUser } from "@/lib/api";

export const UserContext = createContext<CurrentUser | null>(null);

export function useUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser works only inside AppShell");
  return user;
}
