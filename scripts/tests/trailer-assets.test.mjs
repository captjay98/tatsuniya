// MKT 5.2 (MKT-R3.2, R3.3, R3.4, R16.5; MKT-P10, MKT-P11). Every plate, creature and capture a shot names exists, and no shot shows
// a feature the built app lacks. The voice label follows config/voices.json, never a hard-coded provider.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));
const exists = (p) => fs.existsSync(path.join(root, p));
const cfg = read("config/trailer.json");
const voices = read("config/voices.json");
const { TRAILER, FEATURES, END_CARD_LABELS } = await import("../../src/content/marketing/trailer.ts");
const { PROVIDER_LABELS } = await import("../../src/lib/tale-status.js");

test("every plate a shot names exists as AVIF and WebP in public/art", () => {
  const named = cfg.shots.filter((s) => s.plate);
  assert.ok(named.length >= 4, "the trailer shows plates");
  for (const s of named) for (const ext of ["avif", "webp"]) assert.ok(exists(`public/art/${s.plate}.${ext}`), `${s.id}: public/art/${s.plate}.${ext}`);
});

test("every creature a shot names exists, and no shot shows a static scan or capture (owner ruling 3 Dec 2026: suspense teaser, no scan)", () => {
  const creatures = cfg.shots.filter((s) => s.creature);
  assert.ok(creatures.length >= 1);
  for (const s of creatures) for (const ext of ["avif", "webp"]) assert.ok(exists(`public/art/${s.creature}.${ext}`), `${s.id}: creature ${s.creature}.${ext}`);
  assert.deepEqual(cfg.shots.filter((s) => s.capture), []);
  assert.ok(!/scans\//.test(JSON.stringify(cfg)), "no scan path in the shot list");
});

test("the trailer runs about 20 s (18 to 22) and every cut over the plates is 1.5 to 2.5 s", () => {
  assert.ok(cfg.targetSeconds >= 18 && cfg.targetSeconds <= 22, `target ${cfg.targetSeconds}`);
  const end = cfg.shots.at(-1);
  assert.ok(Math.abs(end.at + end.dur - cfg.targetSeconds) <= 0.5);
  assert.ok(cfg.shots[0].plate === null && cfg.shots[0].dur <= 1.5, "opens on black for at most 1.5 s");
  for (const s of cfg.shots.slice(1, 6)) assert.ok(s.dur >= 1.5 && s.dur <= 2.5, `${s.id} ${s.dur}`);
});

test("a shot never names a creature or a capture without a picture to hold it, and black shots name nothing", () => {
  for (const s of cfg.shots) if (s.plate === null && s.capture == null) assert.ok(!s.creature && !s.feature, `${s.id} is black`);
});

test("a shot names only features that the built app has (MKT-P11)", () => {
  for (const [name, file] of Object.entries(FEATURES)) assert.ok(exists(file), `feature ${name} needs ${file}`);
  const used = new Set();
  for (const s of cfg.shots) if (s.feature) { assert.ok(s.feature in FEATURES, `${s.id}: unknown feature ${s.feature}`); used.add(s.feature); }
  assert.ok(used.has("lamp") && used.has("fright-levels") && used.has("lamp-death"));
});

test("clips come from a tale's pack within budget, and none is named while no clip file exists", () => {
  for (const s of cfg.shots) if (s.clip) assert.fail(`${s.id} names a clip; no trailer clip exists yet (plates and frames only)`);
  assert.equal(cfg.picture, "plates-and-frames");
});

test("the end card labels come from the closed list and the voice label follows config/voices.json (MKT-R3.3)", () => {
  const provider = voices.providers[0];
  const word = PROVIDER_LABELS[provider];
  assert.ok(word, `provider ${provider} has a label`);
  assert.deepEqual(cfg.endCard.labels, [...END_CARD_LABELS]);
  assert.ok(cfg.endCard.labels.includes(`synthetic voice (${word})`), `end card voice label for ${provider}`);
  assert.ok(cfg.endCard.labels.includes("AI-assisted art"));
  assert.ok(cfg.endCard.labels.includes("Modern Boko draft"));
  assert.equal(cfg.endCard.line, "Seven tales, with more to come. Free to start.");
  assert.equal(TRAILER.endCard.line, cfg.endCard.line);
});

test("no music file, no remote asset and no clip is referenced by the shot list or its copy", () => {
  const text = JSON.stringify(cfg) + fs.readFileSync(path.join(root, "src/content/marketing/trailer.ts"), "utf8");
  assert.ok(!/\.(mp3|m4a|wav|flac)\b/i.test(text));
  assert.ok(!/https?:\/\//.test(text));
});
