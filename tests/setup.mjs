// Resolves the "@/*" tsconfig path alias for `node --test`, which has no
// knowledge of tsconfig.json.
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const srcDir = path.resolve(import.meta.dirname, "..", "src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (!specifier.startsWith("@/")) return nextResolve(specifier, context);
    const base = path.join(srcDir, specifier.slice(2));
    const target = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")].find(existsSync);
    return nextResolve(target ? pathToFileURL(target).href : specifier, context);
  },
});
