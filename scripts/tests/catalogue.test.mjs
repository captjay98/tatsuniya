// D22 (18 Nov 2026): launch set of seven tales, three stretch. Run: node --test scripts/tests/catalogue.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import crypto from "node:crypto";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { LAUNCH_ORDER, STRETCH_ORDER, FREE_TIER, readCatalogue, launchStatus } from "../lib/catalogue.mjs";
import { run } from "../narrate.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const candidates = JSON.parse(fs.readFileSync(path.join(root, "corpus/candidates.json"), "utf8"));
const byId = Object.fromEntries(candidates.map((c) => [c.id, c]));

test("catalogue: exactly seven locked, in build order (D22)", () => {
  const locked = candidates.filter((c) => c.launch === "locked").map((c) => c.id);
  assert.deepEqual([...locked].sort(), [...LAUNCH_ORDER].sort());
  assert.equal(LAUNCH_ORDER.length, 7);
  assert.deepEqual(LAUNCH_ORDER, ["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"]);
});

test("catalogue: exactly three stretch, in stretch order", () => {
  const stretch = candidates.filter((c) => c.launch === "stretch").map((c) => c.id);
  assert.deepEqual([...stretch].sort(), [...STRETCH_ORDER].sort());
  assert.deepEqual(STRETCH_ORDER, ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"]);
});

test("catalogue: no other tale carries a launch or stretch status; values are known", () => {
  for (const c of candidates) {
    assert.ok([null, "reserve", "locked", "stretch"].includes(c.launch), `${c.id}: unknown launch value ${c.launch}`);
    if (![...LAUNCH_ORDER, ...STRETCH_ORDER].includes(c.id)) assert.ok(c.launch !== "locked" && c.launch !== "stretch", c.id);
  }
});

test("catalogue: free tier is auta-dodo, gizo-greedy-birds, lion-leopard, all launch tales", () => {
  assert.deepEqual(FREE_TIER, ["auta-dodo", "gizo-greedy-birds", "lion-leopard"]);
  for (const id of FREE_TIER) assert.equal(byId[id].launch, "locked");
});

test("catalogue: seven tales total 4,455 Hausa words and 59 plan minutes", () => {
  assert.equal(LAUNCH_ORDER.reduce((a, id) => a + byId[id].hausa_words, 0), 4455);
  assert.equal(LAUNCH_ORDER.reduce((a, id) => a + byId[id].minutes, 0), 59);
});

test("catalogue: the five scary tales are the late-night core, the gentle pair is two small tales", () => {
  for (const id of ["auta-dodo", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"]) assert.ok(byId[id], id);
  assert.ok(byId["gizo-greedy-birds"].hausa_words < 300 && byId["lion-leopard"].hausa_words < 300);
});

test("readCatalogue and launchStatus agree with the file", () => {
  const cat = readCatalogue(root);
  assert.deepEqual(cat.launch, LAUNCH_ORDER);
  assert.deepEqual(cat.stretch, STRETCH_ORDER);
  assert.equal(launchStatus(root, "goat-hyena"), "stretch");
  assert.equal(launchStatus(root, "auta-dodo"), "locked");
  assert.equal(launchStatus(root, "gizo-rubber-girl"), "none");
});

test("readCatalogue refuses a file where the sets differ from D22", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cat-"));
  fs.mkdirSync(path.join(dir, "corpus"));
  const bad = candidates.map((c) => (c.id === "gizo-lion" ? { ...c, launch: "locked" } : c));
  fs.writeFileSync(path.join(dir, "corpus/candidates.json"), JSON.stringify(bad));
  assert.throws(() => readCatalogue(dir), /D22/);
});

// narrate eligibility: a stretch tale is labelled in the dry run so nobody narrates it by accident before the seven.
test("narrate dry run labels a stretch tale and a launch tale", async () => {
  const mk = (id) => {
    const r = fs.mkdtempSync(path.join(os.tmpdir(), "nar-"));
    fs.mkdirSync(path.join(r, "public/data/tales"), { recursive: true });
    fs.writeFileSync(path.join(r, "corpus-link"), "");
    fs.mkdirSync(path.join(r, "corpus"), { recursive: true });
    fs.copyFileSync(path.join(root, "corpus/candidates.json"), path.join(r, "corpus/candidates.json"));
    const beats = [{ n: 1, ha: "Wani mutum ya zo.", audio: null }];
    fs.writeFileSync(path.join(r, "public/data/tales", `${id}.json`), JSON.stringify({ id, slug: id, beats, review: { status: "retelling-draft", needsNativeReview: true, haSha256: crypto.createHash("sha256").update(beats.map((b) => b.ha.trim()).join("\n")).digest("hex") } }));
    return r;
  };
  const go = async (id) => { const out = []; await run(["--tale", id, "--dry-run", "--include-unreviewed"], { root: mk(id), env: {}, stdout: (s) => out.push(s), stderr: (s) => out.push(s) }); return out.join("\n"); };
  assert.match(await go("goat-hyena"), /STRETCH/);
  assert.match(await go("auta-dodo"), /launch tale 1 of 7/);
});

test("narrate speed estimate uses the measured 16.7 characters per second", async () => {
  const { estimateSeconds } = await import("../narrate.mjs");
  assert.equal(estimateSeconds("a".repeat(167)), 10);
});

test("traceability --check exits 0", () => {
  const r = spawnSync(process.execPath, [path.join(root, "scripts/traceability.mjs"), "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
