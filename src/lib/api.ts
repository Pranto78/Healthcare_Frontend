export type Role =
  | "ADMIN"
  | "RECEPTIONIST"
  | "DOCTOR"
  | "LAB_TECHNICIAN"
  | "LAB_REVIEWER"
  | "PATIENT";

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  branchId: string | null;
  mustChangePassword: boolean;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Calls the backend through this site's own `/api`, so the cookie goes along. */
export async function api<T = void>(
  path: string,
  options: { method?: "GET" | "POST" | "PATCH"; body?: object } = {},
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: options.method ?? "GET",
      headers: options.body && { "Content-Type": "application/json" },
      body: options.body && JSON.stringify(options.body),
    });
  } catch {
    throw unreachable();
  }
  if (res.status === 204) return undefined as T;

  const data: unknown = await res.json().catch(() => null);
  if (res.ok) return data as T;
  // Without our error shape, the answer came from the proxy, not the backend.
  const error = data as { code?: string; message?: string } | null;
  if (!error?.code || !error.message) throw unreachable();
  throw new ApiError(res.status, error.code, error.message);
}

const unreachable = () =>
  new ApiError(
    0,
    "UNREACHABLE",
    "We can't reach the server. Check your connection and try again.",
  );

export const messageOf = (error: unknown) =>
  error instanceof ApiError
    ? error.message
    : "Something went wrong. Please try again.";

export function homeOf(user: CurrentUser) {
  if (user.mustChangePassword) return "/change-password";
  return user.role === "PATIENT" ? "/portal" : "/dashboard";
}

export const ROLE_NAMES: Record<Role, string> = {
  ADMIN: "Admin",
  RECEPTIONIST: "Receptionist",
  DOCTOR: "Doctor",
  LAB_TECHNICIAN: "Lab technician",
  LAB_REVIEWER: "Lab reviewer",
  PATIENT: "Patient",
};
