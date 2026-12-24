import test, { describe, mock } from "node:test";
import assert from "node:assert/strict";

// A stand-in for the Upstash REST API, so the KV code paths run without a network.
const documents = new Map<string, string>();
let offline = false;

type Command = [string, ...unknown[]];

function execute([name, key, value, ...options]: Command): unknown {
  const id = String(key);
  switch (name.toLowerCase()) {
    case "get":
      return documents.get(id) ?? null;
    case "set":
      if (options.map(String).some((o) => o.toLowerCase() === "nx") && documents.has(id)) return null;
      documents.set(id, String(value));
      return "OK";
    case "del":
      return documents.delete(id) ? 1 : 0;
    default:
      throw new Error(`Unexpected command ${name}`);
  }
}

mock.method(globalThis, "fetch", async (input: string | URL, init?: RequestInit) => {
  if (offline) throw new TypeError("fetch failed");
  const body = JSON.parse(String(init?.body));
  const isPipeline = String(input).endsWith("/pipeline");
  const encode = (result: unknown) =>
    typeof result === "string" && result !== "OK" ? Buffer.from(result).toString("base64") : result;
  return Response.json(
    isPipeline ? body.map((c: Command) => ({ result: encode(execute(c)) })) : { result: encode(execute(body)) }
  );
});

process.env.trebelcafe_KV_REST_API_URL = "https://kv.test";
process.env.trebelcafe_KV_REST_API_TOKEN = "test";

const { readMenu, readStoredMenu, writeMenu } = await import("@/lib/menu-store");
const { readBookings, writeBookings } = await import("@/lib/bookings-store");
const { readFewo } = await import("@/lib/fewo-store");
const { withStoreLock } = await import("@/lib/store");

describe("menu store", () => {
  test("a deleted dish of the built-in menu stays deleted", async () => {
    const items = await readStoredMenu();
    const index = items.findIndex((i) => i.id === "f1");
    assert.ok(index >= 0);

    await writeMenu(items.with(index, { ...items[index], deleted: true }));

    assert.equal((await readMenu()).some((i) => i.id === "f1"), false);
    assert.equal((await readMenu()).length, items.length - 1);
  });

  test("reading does not write", async () => {
    documents.clear();
    await readMenu();
    await readFewo();
    assert.equal(documents.size, 0);
  });
});

describe("failed reads", () => {
  test("throw instead of handing out defaults that the next write would save", async () => {
    offline = true;
    try {
      await assert.rejects(readBookings());
      await assert.rejects(readFewo());
      await assert.rejects(readStoredMenu());
    } finally {
      offline = false;
    }
  });
});

describe("apartment store", () => {
  test("still reads the Kinderbett fee of old records", async () => {
    documents.set(
      "trebelcafe_fewo",
      JSON.stringify({
        apartments: [{ id: "wohnung-2", slug: "wohnung-2", name: "Wohnung 2", pricing: { perNight: 60, extraBed: 12 } }],
      })
    );
    const { apartments, globalBlockedDates } = await readFewo();
    assert.deepEqual(globalBlockedDates, []);
    assert.deepEqual(apartments[0].pricing, { perNight: 60, kinderbettFee: 12, aufbettungFee: 15, cleaningFee: 0 });
    assert.equal(apartments[0].maxPersons, 3);
    assert.ok(apartments[0].images.length > 0);
  });
});

describe("withStoreLock", () => {
  test("keeps parallel read-modify-write cycles from overwriting each other", async () => {
    documents.clear();
    const add = (id: string) =>
      withStoreLock("bookings", async () => {
        const data = await readBookings();
        await new Promise((resolve) => setTimeout(resolve, 20));
        await writeBookings({ bookings: [...data.bookings, { id } as (typeof data.bookings)[number]] });
      });

    await Promise.all([add("a"), add("b"), add("c")]);

    assert.deepEqual((await readBookings()).bookings.map((b) => b.id).sort(), ["a", "b", "c"]);
  });

  test("releases the lock when the work fails", async () => {
    await assert.rejects(withStoreLock("bookings", async () => { throw new Error("boom"); }), /boom/);
    assert.equal(await withStoreLock("bookings", async () => "free"), "free");
  });
});
