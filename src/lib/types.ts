import type { Colors } from "./themes";
import type { Role } from "./api";

export interface Site {
  name: string;
  tagline: string;
  preset: string;
  colors: Partial<Colors>;
  version: number;
  texts: Record<string, string>;
  assets: Partial<Record<"logo" | "icon" | "favicon", string>>;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  timezone: string;
}

export type BranchRef = Pick<Branch, "id" | "name" | "timezone">;

export interface Doctor {
  id: string;
  userId: string;
  fullName: string;
  specialty: string;
  feeMinor: number;
  branches: BranchRef[];
}

export type Status =
  | "BOOKED"
  | "CHECKED_IN"
  | "IN_CONSULTATION"
  | "COMPLETED"
  | "SKIPPED"
  | "NO_SHOW"
  | "CANCELLED"
  | "NEEDS_RESCHEDULE";

export interface Visit {
  id: string;
  startsAt: string;
  endsAt: string;
  serial: number;
  status: Status;
  version: number;
  doctorId: string;
  doctorName: string;
  specialty: string;
  branch: BranchRef;
  patient: { id: string; number: number; fullName: string; phone: string };
}

export interface Slot {
  startsAt: string;
  endsAt: string;
  branchId: string;
  serial: number;
  free: boolean;
}

export interface Patient {
  id: string;
  number: number;
  fullName: string;
  phone: string;
  dateOfBirth: string;
  sex: "FEMALE" | "MALE" | "OTHER";
  address: string | null;
  version: number;
  user: { email: string } | null;
}

export interface PatientDetails extends Patient {
  appointments: {
    id: string;
    startsAt: string;
    status: Status;
    note: string | null;
    doctorName: string;
    branch: { name: string; timezone: string };
  }[];
}

export interface QueueItem {
  id: string;
  serial: number;
  status: Status;
  startsAt: string;
  calledAt: string | null;
  version: number;
  note: string | null;
  patient: { id: string; number: number; fullName: string };
}

export interface Queue {
  currentId: string | null;
  averageMinutes: number;
  waitingIds: string[];
  items: QueueItem[];
}

export interface QueuePlace {
  id: string;
  serial: number;
  status: Status;
  startsAt: string;
  doctorName: string;
  branchName: string;
  timezone: string;
  nowSeeing: number | null;
  ahead: number | null;
  waitMinutes: number | null;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface Summary {
  today: string;
  timezone: string;
  days: { date: string; seen: number; open: number; missed: number; waiting: number }[];
  doctors: { name: string; specialty: string; visits: number }[];
  needNewTime: number;
}

export interface Plan {
  schedules: {
    id: string;
    weekday: number;
    startMinute: number;
    endMinute: number;
    slotMinutes: number;
    branch: { name: string; timezone: string };
  }[];
  leaves: { id: string; startsAt: string; endsAt: string; reason: string | null }[];
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  active: boolean;
  mustChangePassword: boolean;
  branch: { id: string; name: string } | null;
}

export interface AuditRow {
  id: string;
  at: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actor: { fullName: string; role: Role } | null;
}
