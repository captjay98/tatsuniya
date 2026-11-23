// CORP 5.2 (CORP-R9.1, R9.3; property CORP-P16): config/pack.json and scripts/lib/pack-config.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PACK_KEYS, validatePackConfig, parsePackConfig, loadPackConfig } from "../lib/pack-config.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DEFAULTS = {
  maxBytes: 8000000, plateTargetBytes: 250000, clipMaxBytes: 1000000, clipsPerTaleMax: 2,
  clipBytesPerTaleMax: 2000000, scanMaxBytes: 140000, audioBeatMaxBytes: 100000,
};
const keysOf = (r) => r.errors.map((e) => e.key);

test("config/pack.json carries the seven keys with their proposed defaults (the numbers live only here)", () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(repo, "config/pack.json"), "utf8"));
  for (const [k, v] of Object.entries(DEFAULTS)) assert.equal(cfg[k], v, k);
  assert.deepEqual(PACK_KEYS, Object.keys(DEFAULTS));
  assert.deepEqual(validatePackConfig(cfg), { ok: true, errors: [] });
});

test("a missing key is refused and the key is named", () => {
  for (const k of PACK_KEYS) {
    const cfg = { ...DEFAULTS };
    delete cfg[k];
    assert.deepEqual(keysOf(validatePackConfig(cfg)), [k]);
  }
});

test("a non-integer, zero, negative or non-number value is refused and the key is named", () => {
  for (const k of PACK_KEYS) {
    for (const bad of [1.5, 0, -3, "8000000", null, NaN, Infinity]) {
      const r = validatePackConfig({ ...DEFAULTS, [k]: bad });
      assert.ok(keysOf(r).includes(k), `${k}=${String(bad)}`);
      assert.equal(r.ok, false);
    }
  }
});

test("clipBytesPerTaleMax above maxBytes is inconsistent and is refused naming that key", () => {
  const r = validatePackConfig({ ...DEFAULTS, maxBytes: 1500000 });
  assert.deepEqual(keysOf(r), ["clipBytesPerTaleMax"]);
  assert.match(r.errors[0].message, /clipBytesPerTaleMax/);
  assert.match(r.errors[0].message, /maxBytes/);
});

test("clipBytesPerTaleMax equal to maxBytes is allowed", () => {
  assert.equal(validatePackConfig({ ...DEFAULTS, clipBytesPerTaleMax: DEFAULTS.maxBytes }).ok, true);
});

test("the two other keys of interfaces section 8 are checked when present: clipMaxSeconds > 0, lazyAheadBeats >= 0 integer", () => {
  assert.equal(validatePackConfig({ ...DEFAULTS, clipMaxSeconds: 6, lazyAheadBeats: 0 }).ok, true);
  assert.deepEqual(keysOf(validatePackConfig({ ...DEFAULTS, clipMaxSeconds: 0 })), ["clipMaxSeconds"]);
  assert.deepEqual(keysOf(validatePackConfig({ ...DEFAULTS, lazyAheadBeats: 1.5 })), ["lazyAheadBeats"]);
});

test("a config that is not an object is refused", () => {
  assert.equal(validatePackConfig(null).ok, false);
  assert.equal(validatePackConfig([]).ok, false);
});

test("parsePackConfig throws an error that names the key, and returns the config when valid", () => {
  assert.deepEqual(parsePackConfig({ ...DEFAULTS }).maxBytes, DEFAULTS.maxBytes);
  assert.throws(() => parsePackConfig({ ...DEFAULTS, scanMaxBytes: "x" }), /scanMaxBytes/);
});

test("loadPackConfig reads root/config/pack.json and refuses a bad file naming the key", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pack-config-"));
  try {
    fs.mkdirSync(path.join(root, "config"));
    fs.writeFileSync(path.join(root, "config/pack.json"), JSON.stringify({ ...DEFAULTS, maxBytes: 9 }));
    assert.throws(() => loadPackConfig(root), /clipBytesPerTaleMax/);
    fs.writeFileSync(path.join(root, "config/pack.json"), JSON.stringify(DEFAULTS));
    assert.equal(loadPackConfig(root).plateTargetBytes, 250000);
    fs.writeFileSync(path.join(root, "config/pack.json"), "{not json");
    assert.throws(() => loadPackConfig(root), /config\/pack\.json/);
    fs.rmSync(path.join(root, "config/pack.json"));
    assert.throws(() => loadPackConfig(root), /config\/pack\.json/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
