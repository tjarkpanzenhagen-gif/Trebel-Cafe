import test, { describe } from "node:test";
import assert from "node:assert/strict";

import type { OutgoingMail } from "@/lib/mailer";
import { handleReservation } from "@/lib/reservation";
import { openThursday } from "./helpers.mjs";

const OPEN_DATE = openThursday();
const CONFIG = { from: '"Trebel Café" <trebelcafe@gmx.de>', cafeAddress: "post@trebelcafe.test" };

function collector(failFor?: string) {
  const sent: OutgoingMail[] = [];
  const send = async (mail: OutgoingMail) => {
    if (failFor && mail.to === failFor) throw new Error("SMTP unavailable");
    sent.push(mail);
  };
  return { sent, send };
}

function body(overrides: Record<string, unknown> = {}) {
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

describe("handleReservation", () => {
  test("notifies the cafe and acknowledges to the guest", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body(), send, CONFIG);

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true });
    assert.equal(sent.length, 2);

    const toCafe = sent.find((m) => m.to === "post@trebelcafe.test");
    const toGuest = sent.find((m) => m.to === "maxi@example.de");
    assert.ok(toCafe, "cafe notification missing");
    assert.ok(toGuest, "guest acknowledgement missing");
    assert.match(toCafe.text, /maxi@example\.de/);
    assert.match(toGuest.text, /Maxi Mustermann/);
    assert.equal(toGuest.from, CONFIG.from);
  });

  test("notifies the cafe before acknowledging to the guest", async () => {
    const { sent, send } = collector();

    await handleReservation(body(), send, CONFIG);

    assert.equal(sent[0].to, "post@trebelcafe.test");
  });

  test("lets the guest reply straight to the cafe", async () => {
    const { sent, send } = collector();

    await handleReservation(body(), send, CONFIG);

    assert.equal(sent.find((m) => m.to === "maxi@example.de")?.replyTo, "post@trebelcafe.test");
  });

  test("rejects a request without an email and sends nothing", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body({ email: "" }), send, CONFIG);

    assert.equal(result.status, 400);
    assert.equal(sent.length, 0);
    assert.match("error" in result.body ? result.body.error : "", /E-Mail/);
  });

  test("rejects a malformed email and sends nothing", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body({ email: "maxi(at)example.de" }), send, CONFIG);

    assert.equal(result.status, 400);
    assert.equal(sent.length, 0);
  });

  test("accepts a request without a phone number", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body({ phone: "" }), send, CONFIG);

    assert.equal(result.status, 200);
    assert.equal(sent.length, 2);
  });

  test("still succeeds when the guest acknowledgement cannot be delivered", async () => {
    const { sent, send } = collector("maxi@example.de");

    const result = await handleReservation(body(), send, CONFIG);

    assert.equal(result.status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].to, "post@trebelcafe.test");
  });

  test("reports an error when the cafe notification cannot be delivered", async () => {
    const { send } = collector("post@trebelcafe.test");

    const result = await handleReservation(body(), send, CONFIG);

    assert.equal(result.status, 500);
    assert.match("error" in result.body ? result.body.error : "", /nicht gesendet/);
  });
});
