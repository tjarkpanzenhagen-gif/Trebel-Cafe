import test, { describe, mock } from "node:test";
import assert from "node:assert/strict";

import { overlaps, type Booking } from "@/lib/bookings-store";
import { formatDateRange, isActiveWeek, isDateKey, nightsBetween, todayInBerlin } from "@/lib/dates";

describe("dates", () => {
  test("rejects days that do not exist", () => {
    assert.equal(isDateKey("2028-02-29"), true);
    for (const value of ["2027-02-29", "2027-13-01", "2027-1-1", "x", "", null, undefined, 20270101]) {
      assert.equal(isDateKey(value), false, String(value));
    }
  });

  test("counts nights across the change to summer time and the turn of the year", () => {
    assert.equal(nightsBetween("2027-03-27", "2027-03-29"), 2);
    assert.equal(nightsBetween("2026-12-30", "2027-01-02"), 3);
  });

  test("uses the Berlin calendar day, also shortly after midnight", () => {
    mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-31T23:30:00Z") });
    try {
      assert.equal(todayInBerlin(), "2027-01-01");
    } finally {
      mock.timers.reset();
    }
  });

  test("formats and matches menu weeks", () => {
    const week = { weekStart: "2026-09-17", weekEnd: "2026-09-21" };
    assert.equal(formatDateRange(week.weekStart, week.weekEnd), "17.9. – 21.9.");
    assert.equal(isActiveWeek(week, "2026-09-21"), true);
    assert.equal(isActiveWeek(week, "2026-09-22"), false);
  });
});

describe("overlaps", () => {
  const booking = { checkIn: "2027-05-10", checkOut: "2027-05-13", status: "confirmed" } as Booking;

  test("allows arriving on the day another stay ends and leaving on the day one starts", () => {
    assert.equal(overlaps(booking, "2027-05-13", "2027-05-15"), false);
    assert.equal(overlaps(booking, "2027-05-08", "2027-05-10"), false);
    assert.equal(overlaps(booking, "2027-05-12", "2027-05-15"), true);
    assert.equal(overlaps(booking, "2027-05-09", "2027-05-14"), true);
  });

  test("ignores cancelled bookings", () => {
    assert.equal(overlaps({ ...booking, status: "cancelled" }, "2027-05-10", "2027-05-13"), false);
  });
});
