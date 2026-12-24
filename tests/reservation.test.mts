import test, { describe, mock } from "node:test";
import assert from "node:assert/strict";

import type { Reservation } from "@/lib/reservation";
import {
  buildCafeNotification,
  buildGuestAcknowledgement,
  validateReservation,
} from "@/lib/reservation";
import { futureWeekday, openThursday } from "./helpers.mjs";

const OPEN_DATE = openThursday();
const RUHETAG = futureWeekday(2);

function input(overrides: Record<string, unknown> = {}) {
  return {
    name: "Maxi Mustermann",
    email: "maxi@example.de",
    phone: "038320 123456",
    date: OPEN_DATE,
    time: "14:00",
    persons: "4 Personen",
    message: "",
    ...overrides,
  };
}

function expectRejected(overrides: Record<string, unknown>) {
  const result = validateReservation(input(overrides));
  assert.equal(result.ok, false);
  return result.ok === false ? result.error : "";
}

function expectAccepted(overrides: Record<string, unknown> = {}) {
  const result = validateReservation(input(overrides));
  assert.equal(result.ok, true, result.ok === false ? result.error : "");
  return result.ok === true ? result.data : null!;
}

describe("validateReservation", () => {
  test("accepts a complete request", () => {
    const data = expectAccepted();
    assert.equal(data.name, "Maxi Mustermann");
    assert.equal(data.email, "maxi@example.de");
    assert.equal(data.phone, "038320 123456");
    assert.equal(data.time, "14:00");
  });

  test("requires an email address", () => {
    assert.match(expectRejected({ email: "" }), /E-Mail/);
  });

  test("requires an email address even when a phone number is given", () => {
    assert.match(expectRejected({ email: "   ", phone: "038320 123456" }), /E-Mail/);
  });

  test("rejects an address without an @ sign", () => {
    assert.match(expectRejected({ email: "maxi.example.de" }), /E-Mail/);
  });

  test("rejects an address without a domain suffix", () => {
    assert.match(expectRejected({ email: "maxi@example" }), /E-Mail/);
  });

  test("rejects an address containing a space", () => {
    assert.match(expectRejected({ email: "ma xi@example.de" }), /E-Mail/);
  });

  test("normalises the email to lowercase without surrounding spaces", () => {
    assert.equal(expectAccepted({ email: "  Maxi@Example.DE " }).email, "maxi@example.de");
  });

  test("accepts a request without a phone number", () => {
    assert.equal(expectAccepted({ phone: "" }).phone, "");
  });

  test("requires a name", () => {
    assert.match(expectRejected({ name: "   " }), /Name/);
  });

  test("rejects a date in the past", () => {
    assert.match(expectRejected({ date: "2020-01-02" }), /Vergangenheit/);
  });

  test("rejects a malformed date", () => {
    assert.match(expectRejected({ date: "11.09.2026" }), /Datum/);
  });

  test("rejects a closing day", () => {
    assert.match(expectRejected({ date: RUHETAG }), /Ruhetag/);
  });

  test("rejects a time before opening", () => {
    assert.match(expectRejected({ time: "08:30" }), /Uhrzeit/);
  });

  test("rejects a time after the last slot", () => {
    assert.match(expectRejected({ time: "16:30" }), /Uhrzeit/);
  });

  test("accepts the boundary times 09:00 and 16:00", () => {
    assert.equal(expectAccepted({ time: "09:00" }).time, "09:00");
    assert.equal(expectAccepted({ time: "16:00" }).time, "16:00");
  });

  test("rejects a name longer than 100 characters", () => {
    assert.match(expectRejected({ name: "a".repeat(101) }), /zu lang/);
  });

  test("rejects a message longer than 500 characters", () => {
    assert.match(expectRejected({ message: "a".repeat(501) }), /zu lang/);
  });

  test("rejects a time that has already passed today", () => {
    // Thursday, 5 November 2026, 14:30 in Berlin
    mock.timers.enable({ apis: ["Date"], now: new Date("2026-11-05T13:30:00Z") });
    try {
      expectRejected({ date: "2026-11-05", time: "14:00" });
      assert.equal(validateReservation(input({ date: "2026-11-05", time: "15:00" })).ok, true);
    } finally {
      mock.timers.reset();
    }
  });

  test("rejects a party size the form does not offer", () => {
    expectRejected({ persons: "Gewinn abholen: example.com" });
  });

  test("rejects a non-object payload", () => {
    const result = validateReservation(null);
    assert.equal(result.ok, false);
  });
});

// Fixed fixture: the mail builders do no date validation, so a literal date
// keeps the expected output hand-derived and stable over time.
const SAMPLE: Reservation = {
  name: "Maxi Mustermann",
  email: "maxi@example.de",
  phone: "038320 123456",
  date: "2026-09-17",
  time: "14:00",
  persons: "4 Personen",
  message: "Bitte einen Hochstuhl",
};

describe("buildCafeNotification", () => {
  test("carries both contact channels and a readable date to the cafe", () => {
    const mail = buildCafeNotification(SAMPLE);
    assert.match(mail.text, /maxi@example\.de/);
    assert.match(mail.text, /038320 123456/);
    assert.match(mail.text, /Donnerstag, 17\.09\.2026/);
    assert.match(mail.text, /Bitte einen Hochstuhl/);
    assert.match(mail.subject, /Maxi Mustermann/);
    assert.match(mail.subject, /17\.09\.2026/);
  });

  test("marks a missing phone number instead of leaving a blank line", () => {
    const mail = buildCafeNotification({ ...SAMPLE, phone: "" });
    assert.match(mail.text, /Telefon:\s+nicht angegeben/);
  });
});

describe("buildGuestAcknowledgement", () => {
  test("is addressed to the guest and repeats the requested slot", () => {
    const mail = buildGuestAcknowledgement(SAMPLE);
    assert.equal(mail.to, "maxi@example.de");
    assert.match(mail.text, /Donnerstag, 17\.09\.2026/);
    assert.match(mail.text, /14:00/);
    assert.match(mail.text, /4 Personen/);
    assert.match(mail.text, /Maxi Mustermann/);
  });

  test("does not promise a confirmed table", () => {
    const mail = buildGuestAcknowledgement(SAMPLE);
    const body = `${mail.subject}\n${mail.text}`.toLowerCase();
    for (const claim of ["bestätigt", "bestätigen wir", "reserviert für", "ist reserviert"]) {
      assert.ok(!body.includes(claim), `guest mail must not claim "${claim}"`);
    }
  });

  test("gives the guest a way to reach the cafe directly", () => {
    const mail = buildGuestAcknowledgement(SAMPLE);
    assert.match(mail.text, /trebelcafe@gmx\.de/);
    assert.match(mail.text, /038320 649921/);
  });

  test("never repeats a name that mail clients would turn into a link", () => {
    for (const name of ["Gewinn: bit.ly/abc", "Jetzt example.com", "https://example.com"]) {
      const mail = buildGuestAcknowledgement({ ...SAMPLE, name });
      assert.match(mail.text, /^Hallo,\n/);
      assert.ok(!mail.text.includes(name));
    }
  });
});
