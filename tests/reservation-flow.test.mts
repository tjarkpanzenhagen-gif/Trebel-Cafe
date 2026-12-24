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
    contact: "maxi@example.de",
    date: OPEN_DATE,
    time: "14:00",
    persons: "4 Personen",
    message: "",
    ...overrides,
  };
}

describe("handleReservation", () => {
  test("sends the request to the cafe and to nobody else", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body(), send, CONFIG);

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true });
    assert.deepEqual(sent.map((m) => m.to), ["post@trebelcafe.test"]);
    assert.match(sent[0].text, /maxi@example\.de/);
  });

  test("rejects a request without a contact and sends nothing", async () => {
    const { sent, send } = collector();

    const result = await handleReservation(body({ contact: "" }), send, CONFIG);

    assert.equal(result.status, 400);
    assert.equal(sent.length, 0);
  });

  test("reports an error when the cafe notification cannot be delivered", async () => {
    const { send } = collector("post@trebelcafe.test");

    const result = await handleReservation(body(), send, CONFIG);

    assert.equal(result.status, 500);
    assert.match("error" in result.body ? result.body.error : "", /nicht gesendet/);
  });
});
