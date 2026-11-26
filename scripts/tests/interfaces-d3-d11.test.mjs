// IFACE 12.2. Requirements IFACE-R12.2 to R12.5, property IFACE-P16. The doc blocks for the shapes that decisions D3 to
// D11 added (tale keys, events, settings, pack file kinds, a script) are pinned to the code and the data.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");
const doc = read("docs/interfaces.md");
const block = (name) => {
  const m = doc.match(new RegExp(`<!-- iface:${name} -->([\\s\\S]*?)(?=<!-- iface:|\\n## )`));
  assert.ok(m, `no iface:${name} block`);
  return m[1];
};
const srcFiles = [];
const walk = (d) => { for (const e of readdirSync(join(root, d))) { const p = `${d}/${e}`; if (statSync(join(root, p)).isDirectory()) walk(p); else if (/\.(m?js|ts|tsx)$/.test(e)) srcFiles.push(p); } };
walk("src/stage"); walk("src/lib");
const srcText = srcFiles.map(read).join("\n");

test("R12.2: iface:tale-v2 names every key added by D3 to D11 and the validator knows each", () => {
  const b = block("tale-v2");
  const schema = read("src/lib/tale-schema.js");
  for (const k of ["reason", "brief", "aiAssisted", "layers", "atlas", "effects", "clips", "speaker", "events", "budget", "interactiveSkipLabel"]) {
    assert.ok(new RegExp(`\\b${k}\\b`).test(b), `iface:tale-v2 does not name ${k}`);
    assert.ok(new RegExp(`\\b${k}\\b`).test(schema), `tale-schema.js does not know ${k}`);
  }
});

test("R12.2: fright.shock is removed from the block's shape and from non-mock validation; the mock exception stays", () => {
  const b = block("tale-v2");
  assert.ok(!/^\s*shock\s*:/m.test(b), "iface:tale-v2 still declares a shock key as live");
  const schema = read("src/lib/tale-schema.js");
  assert.match(schema, /mock \? \{ shock/, "shock is accepted only behind the mock flag");
  assert.match(doc, /validates only in the validator's `--mock` mode/);
});

test("R12.3: iface:events names the D4 to D7 events and the engine emits each", () => {
  const b = block("events");
  for (const t of ["dread", "dread-dropped", "lamp", "haptic", "density", "show-text", "level", "clip"]) {
    assert.ok(b.includes(`type: "${t}"`), `iface:events does not name ${t}`);
    assert.ok(srcText.includes(`"${t}"`), `no source file emits or handles "${t}"`);
  }
});

test("R12.3: no event named shock is emitted or listed", () => {
  assert.ok(!/type:\s*"shock"/.test(block("events")), "iface:events lists a shock event");
  assert.ok(!/emit\(\s*\{\s*type:\s*"shock"/.test(srcText), "the engine still emits a shock event");
});

test("R12.3: iface:mount-stage names the settings added by D5 to D7", () => {
  const b = block("mount-stage");
  for (const k of ["density", "intensityCap", "vibration", "firstRunDone"]) {
    assert.ok(new RegExp(`\\b${k}\\b`).test(b), `iface:mount-stage does not name ${k}`);
    assert.ok(new RegExp(`\\b${k}\\b`).test(srcText), `no source file uses the setting ${k}`);
  }
});

test("R12.4: iface:pack lists the kinds layer, sprite, shader, clip, poster and the lazy flag, and packs.json uses only listed kinds", () => {
  const b = block("pack");
  for (const k of ["layer", "sprite", "shader", "clip", "poster"]) assert.ok(b.includes(`"${k}"`), `iface:pack does not list the kind ${k}`);
  assert.ok(/lazy: boolean/.test(b));
  const listed = new Set([...b.match(/kind: ([^,]+),/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]));
  const packs = JSON.parse(read("public/data/packs.json")).packs;
  for (const [slug, p] of Object.entries(packs)) for (const f of p.files) {
    assert.ok(listed.has(f.kind), `${slug}: ${f.url} has kind ${f.kind}, not in iface:pack`);
    assert.equal(f.lazy, ["sprite", "shader", "clip"].includes(f.kind), `${slug}: ${f.url} lazy flag`);
  }
});

test("R12.5: iface:cli lists check-tale-done.mjs, the script exists, and bundle-budget reads its limits from config/pack.json", () => {
  const b = block("cli");
  assert.match(b, /scripts\/check-tale-done\.mjs\s+\w+\s+node scripts\/check-tale-done\.mjs <slug>/);
  assert.ok(existsSync(join(root, "scripts/check-tale-done.mjs")));
  assert.match(b, /read from config\/pack\.json/);
  assert.match(read("scripts/bundle-budget.mjs"), /config\/pack\.json/);
});
