import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@vercel/kv";

// One JSON document per store: in Vercel KV when the credentials are set, in data/*.json locally.
const KV_KEYS = {
  menu: "trebelcafe_menu_v4",
  fewo: "trebelcafe_fewo",
  bookings: "trebelcafe_bookings",
};

type StoreName = keyof typeof KV_KEYS;

const url = process.env.trebelcafe_KV_REST_API_URL;
const token = process.env.trebelcafe_KV_REST_API_TOKEN;

// no-store: a read must see the latest write. Caching happens one level up, on the pages.
const kv = url && token ? createClient({ url, token, cache: "no-store", retry: { retries: 3 } }) : null;

function localFile(name: StoreName): string {
  return path.join(process.cwd(), "data", `${name}.json`);
}

// Returns null only when nothing is stored yet. A failed read throws on purpose: every write
// sends the whole document, so carrying on with a default would wipe what is stored.
export async function readStore<T>(name: StoreName): Promise<T | null> {
  if (kv) return kv.get<T>(KV_KEYS[name]);
  if (process.env.VERCEL) return null;
  try {
    return JSON.parse(await readFile(localFile(name), "utf-8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function writeStore<T>(name: StoreName, data: T): Promise<void> {
  if (kv) {
    await kv.set(KV_KEYS[name], data);
    return;
  }
  if (process.env.VERCEL) {
    throw new Error("trebelcafe_KV_REST_API_URL und trebelcafe_KV_REST_API_TOKEN fehlen in den Vercel Env-Variablen.");
  }
  await writeFile(localFile(name), JSON.stringify(data, null, 2));
}

const LOCK_MS = 5_000;

// Serialises read-check-write sequences across serverless instances, so two bookings
// arriving together can neither overwrite each other nor take the same nights.
// shortcut: the lock is not owner-checked, needed once run() can take longer than LOCK_MS.
export async function withStoreLock<T>(name: StoreName, run: () => Promise<T>): Promise<T> {
  if (!kv) return run();
  const key = `${KV_KEYS[name]}_lock`;
  const deadline = Date.now() + LOCK_MS + 1_000;
  while (!(await kv.set(key, 1, { nx: true, px: LOCK_MS }))) {
    if (Date.now() > deadline) throw new Error(`Store "${name}" is locked`);
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  try {
    return await run();
  } finally {
    await kv.del(key).catch(() => {});
  }
}
