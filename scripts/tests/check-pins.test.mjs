// DEPLOY 1.1 / 1.5 (DEPLOY-P3, DEPLOY-P17). Run: node --test scripts/tests/check-pins.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkPins, readPinRecord, recordSection, EXACT } from "../check-pins.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/check-pins.mjs");

const good = () => ({
  engines: { node: "26.3.0" },
  dependencies: { "@tanstack/react-start": "1.169.7", react: "19.3.1" },
  devDependencies: { vite: "8.3.8", beta: "1.0.0-rc.1" },
});
const rec = { date: "2026-11-22", pair: "newer" };
const section = "registry:\n@tanstack/react-start 1.169.7\nreact / react-dom 19.3.1\nvite 8.3.8\nbeta 1.0.0-rc.1\n";
const ok = { pkg: good(), hasLock: true, record: rec, now: "2026-11-22", section };

test("exact pattern accepts x.y.z and pre-release suffix, nothing else", () => {
  for (const v of ["1.2.3", "1.0.0-rc.1"]) assert.match(v, EXACT);
  for (const v of ["^1.2.3", "~1.2.3", "1.2", "latest", ">=1.0.0", "1.x", "*", "next", "workspace:*", ""]) assert.doesNotMatch(v, EXACT);
});

test("a fully pinned package.json with a lock and a fresh record passes", () => {
  assert.deepEqual(checkPins(ok), []);
});

test("caret, tilde, range and dist-tag versions fail, naming the package", () => {
  for (const bad of ["^1.0.0", "~1.0.0", "latest", ">=1.0.0", "1.x"]) {
    const pkg = good();
    pkg.dependencies.react = bad;
    const out = checkPins({ ...ok, pkg });
    assert.ok(out.some((l) => l.includes("react") && l.includes(bad)), bad);
  }
});

test("engines.node must be exact; missing engines fails", () => {
  const a = good(); a.engines.node = ">=22";
  assert.ok(checkPins({ ...ok, pkg: a }).some((l) => l.includes("engines.node")));
  const b = good(); delete b.engines;
  assert.ok(checkPins({ ...ok, pkg: b }).some((l) => l.includes("engines.node")));
});

test("missing lock file fails", () => {
  assert.ok(checkPins({ ...ok, hasLock: false }).some((l) => /lock/i.test(l)));
});

test("a pin record older than 30 days fails; 30 days passes", () => {
  assert.ok(checkPins({ ...ok, now: "2026-12-23" }).some((l) => /older than 30/.test(l)));
  assert.deepEqual(checkPins({ ...ok, now: "2026-12-22" }), []);
});

test("missing record, missing pair choice or a future date fails (DEPLOY-P17)", () => {
  assert.ok(checkPins({ ...ok, record: null }).some((l) => /pin record/i.test(l)));
  assert.ok(checkPins({ ...ok, record: { date: "2026-11-22", pair: null } }).some((l) => /pair/i.test(l)));
  assert.ok(checkPins({ ...ok, record: { date: "2026-12-01", pair: "newer" } }).some((l) => /future/i.test(l)));
});

test("@tanstack/react-start must be a stable release, not a pre-release (DEPLOY-P10)", () => {
  const pkg = good(); pkg.dependencies["@tanstack/react-start"] = "1.168.33-pre.0";
  assert.ok(checkPins({ ...ok, pkg }).some((l) => l.includes("@tanstack/react-start") && /stable|pre-release/.test(l)));
});

test("every dependency in package.json must be listed in the pin record section (DEPLOY-R6.1)", () => {
  const pkg = good(); pkg.devDependencies["@playwright/test"] = "1.65.1";
  assert.ok(checkPins({ ...ok, pkg }).some((l) => l.includes("@playwright/test") && /pin record/.test(l)));
  assert.ok(checkPins({ ...ok, section: null }).some((l) => /pin record section/.test(l)));
  const pkg2 = good(); pkg2.dependencies["react-d"] = "1.0.0"; // a prefix of a listed name must not count as listed
  assert.ok(checkPins({ ...ok, pkg: pkg2 }).some((l) => l.includes("react-d")));
});

test("recordSection returns the text from the scaffold-day heading to the next heading", () => {
  const t = recordSection("a\n## Scaffold-day record (x)\nvite 8\n## Tool pins\nzod 4\n");
  assert.match(t, /vite/);
  assert.doesNotMatch(t, /zod/);
  assert.equal(recordSection("nothing"), null);
});

test("readPinRecord parses the two lines of docs/framework-pins.md", () => {
  const md = "x\nScaffold pin record: 2026-11-22\nCloudflare pair chosen: newer (1.70.1 + 4.166.0)\n";
  assert.deepEqual(readPinRecord(md), { date: "2026-11-22", pair: "newer (1.70.1 + 4.166.0)" });
  assert.equal(readPinRecord("nothing"), null);
});

function tmpRoot({ pkg, lock = true, md }) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "pins-"));
  fs.mkdirSync(path.join(d, "docs"));
  if (pkg) fs.writeFileSync(path.join(d, "package.json"), JSON.stringify(pkg));
  if (lock) fs.writeFileSync(path.join(d, "package-lock.json"), "{}");
  if (md) fs.writeFileSync(path.join(d, "docs/framework-pins.md"), md);
  return d;
}
const md = "## Scaffold-day record\nScaffold pin record: 2026-11-22\nCloudflare pair chosen: newer\n@tanstack/react-start react react-dom vite beta\n";
const cli = (d, ...a) => spawnSync(process.execPath, [script, "--root", d, ...a], { encoding: "utf8" });

test("CLI: exit 0 on a good root, 1 on a bad pin, 2 when package.json is unreadable", () => {
  assert.equal(cli(tmpRoot({ pkg: good(), md }), "--now", "2026-11-22").status, 0);
  const bad = good(); bad.dependencies.react = "^19.0.0";
  const r = cli(tmpRoot({ pkg: bad, md }), "--now", "2026-11-22");
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /react/);
  assert.equal(cli(tmpRoot({ pkg: null, md })).status, 2);
});

test("the real repository passes (DEPLOY-P3, DEPLOY-P17)", () => {
  const r = spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
