// Pending plates (conductor ruling): an honestly pending scene (no file, alt "Plate not yet made.", no layers) is left
// out of the pack with a warning; a claimed plate that is missing, a missing scan or a missing audio file still fails.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildPacks } from "../lib/make-packs.mjs";

const cleanup = [];
test.after(() => { for (const d of cleanup) fs.rmSync(d, { recursive: true, force: true }); });

function fixture(tale, files = []) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "make-packs-"));
  cleanup.push(root);
  const put = (rel) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), Buffer.alloc(10, 1)); };
  put("public/data/tales/t.json");
  fs.writeFileSync(path.join(root, "public/data/tales/t.json"), JSON.stringify(tale));
  for (const f of files) put(f);
  return root;
}

test("a pending scene passes, its plate is left out of the pack, and a warning names the scene", () => {
  const tale = { slug: "t", scenes: { s1: { src: "art/t/s1.avif", alt: "Plate not yet made.", layers: [] } }, beats: [] };
  const root = fixture(tale);
  const warns = [];
  const { packs } = buildPacks(root, { warn: (m) => warns.push(m) });
  assert.ok(!packs.t.files.some((f) => f.url.includes("s1.avif")));
  assert.deepEqual(warns, ["pack t: plate pending for s1"]);
});

test("a scene that claims a real plate (real alt text) but has no file fails", () => {
  const tale = { slug: "t", scenes: { s1: { src: "art/t/s1.avif", alt: "A lamp-lit compound at night, a door ajar.", layers: [] } }, beats: [] };
  const root = fixture(tale);
  assert.throws(() => buildPacks(root, { warn() {} }), /art\/t\/s1\.avif/);
});

test("a pending-looking scene with layers still fails; a missing scan or audio file still fails", () => {
  const withLayers = { slug: "t", scenes: { s1: { src: "art/t/s1.avif", alt: "Plate not yet made.", layers: [{ role: "bg", src: "art/t/l.webp" }] } }, beats: [] };
  assert.throws(() => buildPacks(fixture(withLayers), { warn() {} }), /art\/t\//);
  const scan = { slug: "t", scenes: {}, beats: [{ n: 1, sourceSpread: { ajamiImg: "scans/t/a.webp" } }] };
  assert.throws(() => buildPacks(fixture(scan), { warn() {} }), /scans\/t\/a\.webp/);
  const audio = { slug: "t", scenes: {}, beats: [{ n: 1, audio: { src: "audio/t/01.opus" } }] };
  assert.throws(() => buildPacks(fixture(audio), { warn() {} }), /audio\/t\/01\.opus/);
});
