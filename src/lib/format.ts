const format = (options: Intl.DateTimeFormatOptions) => (value: string, timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(new Date(value));

export const formatTime = format({ hour: "numeric", minute: "2-digit", hour12: true });
export const formatDay = format({ weekday: "short", day: "numeric", month: "short" });
export const formatDate = format({ day: "numeric", month: "short", year: "numeric" });
export const formatDateTime = format({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** Today's date as YYYY-MM-DD, in the clinic's zone when it is known. */
export const dateIn = (timeZone?: string, time = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { dateStyle: "short", timeZone }).format(time);

export const addDays = (date: string, days: number) => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

export const formatMoney = (minor: number) =>
  new Intl.NumberFormat("en-BD", { style: "currency", currency: "BDT", maximumFractionDigits: 0 }).format(minor / 100);

export const patientNumber = (number: number) => `P-${String(number).padStart(5, "0")}`;

export function ageOf(dateOfBirth: string) {
  const [year, month, day] = dateOfBirth.slice(0, 10).split("-").map(Number);
  const now = new Date();
  const hadBirthday = now.getMonth() + 1 > month || (now.getMonth() + 1 === month && now.getDate() >= day);
  return now.getFullYear() - year - (hadBirthday ? 0 : 1);
}

export const clock = (minutes: number) =>
  formatTime(new Date(Date.UTC(2000, 0, 1, 0, minutes)).toISOString(), "UTC");

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
