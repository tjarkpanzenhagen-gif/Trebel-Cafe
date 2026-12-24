import { closurePeriods } from "@/lib/content";

function shiftDays(date, days) {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// Weekday helper that does not reuse the production closure logic, so the
// fixtures stay valid as the calendar moves on.
export function futureWeekday(weekday) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + 7);
  while (d.getUTCDay() !== weekday) d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function openThursday() {
  let date = futureWeekday(4);
  while (closurePeriods.some((p) => date >= p.from && date <= p.to)) {
    date = shiftDays(date, 7);
  }
  return date;
}
