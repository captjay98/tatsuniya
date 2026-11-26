// IFACE 12.1. Requirement IFACE-R12.1, property IFACE-P16. The `iface:config` block of docs/interfaces.md is pinned to
// the real config files and their loaders, and no source file holds a literal limit the config owns.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const doc = read("docs/interfaces.md");

function block(name) {
  const m = doc.match(new RegExp(`<!-- iface:${name} -->([\\s\\S]*?)(?=<!-- iface:|\\n## )`));
  assert.ok(m, `docs/interfaces.md has no iface:${name} block`);
  return m[1];
}

test("iface:config names the three config files and each exists as JSON", () => {
  const b = block("config");
  for (const f of ["config/fright.json", "config/pack.json", "config/reader.json"]) {
    assert.ok(b.includes(f), `iface:config does not name ${f}`);
    JSON.parse(read(f));
  }
});

test("every key of config/pack.json appears in the iface:config block", () => {
  const b = block("config");
  for (const k of Object.keys(JSON.parse(read("config/pack.json")))) assert.ok(b.includes(k), `pack.json key ${k} is not in iface:config`);
});

test("every top-level key of config/fright.json and config/reader.json appears in the iface:config block", () => {
  const b = block("config");
  for (const f of ["config/fright.json", "config/reader.json"]) {
    for (const k of Object.keys(JSON.parse(read(f)))) if (!k.startsWith("$")) assert.ok(b.includes(k), `${f} key ${k} is not in iface:config`);
  }
});

test("each config file has a loader or consumer in src/ or scripts/", () => {
  const files = [];
  const walk = (d) => { for (const e of readdirSync(join(root, d))) { const p = `${d}/${e}`; const s = statSync(join(root, p)); if (s.isDirectory()) { if (e !== "node_modules" && e !== "tests") walk(p); } else if (/\.(m?js|ts|tsx)$/.test(e)) files.push(p); } };
  walk("src"); walk("scripts");
  for (const f of ["fright.json", "pack.json", "reader.json"]) {
    assert.ok(files.some((p) => read(p).includes(`config/${f}`) || read(p).includes(`../config/${f}`) || read(p).includes(`/${f}`)), `nothing loads ${f}`);
  }
});

test("the no-literal-limit check exists and is a test the gate runs", () => {
  const t = read("scripts/tests/no-hardcoded-limits.test.mjs");
  assert.match(t, /pack\.json|clipMaxBytes|lazyAheadBeats/, "no-hardcoded-limits.test.mjs does not look for config-owned limits");
});

test("iface:config also names config/voices.json and each of its top-level keys", () => {
  const b = block("config");
  assert.ok(b.includes("config/voices.json"));
  for (const k of Object.keys(JSON.parse(read("config/voices.json")))) if (!k.startsWith("$")) assert.ok(b.includes(k), `voices.json key ${k} is not in iface:config`);
});

test("a limit named in iface:config is never a literal in the compiler, the verifier or the budget script (IFACE-R12.1)", () => {
  const limits = Object.entries(JSON.parse(read("config/pack.json"))).filter(([k, v]) => typeof v === "number" && v >= 100000).map(([k, v]) => [k, v]);
  assert.ok(limits.length >= 4);
  for (const f of ["scripts/compile-tales.mjs", "scripts/verify-tales.mjs", "scripts/bundle-budget.mjs"]) {
    const src = read(f).replace(/\/\/.*$/gm, "");
    for (const [k, v] of limits) assert.ok(!new RegExp(`(?<![\\w.])${v}(?![\\w])`).test(src.replace(/_/g, "")) && !src.includes(String(v).replace(/0{3}$/, "_000")), `${f} holds the literal ${v} (${k})`);
  }
});
