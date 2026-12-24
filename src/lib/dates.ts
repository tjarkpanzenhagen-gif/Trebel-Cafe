import { closurePeriods } from "@/lib/content";

// Calendar days travel through the app as "YYYY-MM-DD" keys, which sort and compare as strings.

export function todayInBerlin(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function timeInBerlin(): string {
  return new Intl.DateTimeFormat("de-DE", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export function localDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Rejects impossible days such as 2026-02-31 as well as malformed input.
export function isDateKey(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000);
}

export function formatGermanDate(date: string): string {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function formatTimestamp(date: Date): string {
  return date.toLocaleString("de-DE", { timeZone: "Europe/Berlin" });
}

export function formatDateRange(from: string, to?: string): string {
  const format = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "numeric", timeZone: "UTC" });
  const start = format.format(new Date(from));
  return to ? `${start} – ${format.format(new Date(to))}` : start;
}

export function isActiveWeek(item: { weekStart?: string; weekEnd?: string }, today: string): boolean {
  return Boolean(item.weekStart && item.weekEnd && item.weekStart <= today && today <= item.weekEnd);
}

export function getClosedDayReason(date: string): string | null {
  const weekday = new Date(date + "T12:00:00").getDay();
  if (weekday === 2 || weekday === 3) {
    return "An diesem Tag hat das Café Ruhetag (Dienstag & Mittwoch geschlossen).";
  }
  if (closurePeriods.some((p) => date >= p.from && date <= p.to)) {
    return "Das Café ist in diesem Zeitraum geschlossen (Schließzeit).";
  }
  return null;
}
