// DEPLOY 1.3 (DEPLOY-P2). Run: node --test scripts/tests/verify-script.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runSteps, STEPS } from "../verify.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const node = process.execPath;
const step = (name, code) => ({ name, cmd: [node, "-e", `process.exit(${code})`] });

test("all steps passing gives exit 0", () => {
  const r = runSteps([step("a", 0), step("b", 0)], { log: () => {} });
  assert.equal(r.code, 0);
  assert.deepEqual(r.failed, []);
});

test("one stubbed failing step makes the gate non-zero and names it; later steps still run", () => {
  const ran = [];
  const r = runSteps([step("a", 0), step("b", 3), step("c", 0)], { log: (l) => ran.push(l) });
  assert.equal(r.code, 1);
  assert.deepEqual(r.failed, ["b"]);
  assert.ok(ran.some((l) => l.includes("c")));
});

test("a step whose command cannot start fails the gate", () => {
  const r = runSteps([{ name: "nope", cmd: ["definitely-not-a-command-xyz"] }], { log: () => {} });
  assert.equal(r.code, 1);
});

test("a step marked notBuilt is reported as skipped and never counted as a pass", () => {
  const lines = [];
  const r = runSteps([{ name: "verify-tales", notBuilt: "TATSU 2.1" }], { log: (l) => lines.push(l) });
  assert.equal(r.code, 0);
  assert.deepEqual(r.skipped, ["verify-tales"]);
  assert.ok(lines.some((l) => /SKIPPED/.test(l) && l.includes("TATSU 2.1")));
});

test("the real step list covers hooks, pins, script tests, types, unit tests and e2e", () => {
  const names = STEPS.map((s) => s.name);
  for (const n of ["hook-tests", "check-pins", "script-tests", "types", "unit-tests", "e2e", "verify-tales", "bundle-budget"]) assert.ok(names.includes(n), n);
});

// TATSU-R5.1 / DEPLOY-R2.1: every command the spec names is a step, or is listed as SKIPPED (notBuilt) when its script does not exist.
test("every command named in TATSU-R5.1 is a step, or a notBuilt step only while its script is missing", () => {
  const req = fs.readFileSync(path.join(root, ".kiro/specs/tatsuniya/requirements.md"), "utf8");
  const line = req.split("\n").find((l) => l.startsWith("1. WHEN the gate is run"));
  assert.ok(line, "TATSU-R5.1 line not found");
  const cmds = [...line.matchAll(/`node ([^`]+)`/g)].map((m) => m[1]);
  assert.ok(cmds.length >= 7, `expected 7 commands in R5.1, got ${cmds.length}`);
  for (const c of cmds) {
    const script = c.split(" ")[0];
    const s = STEPS.find((x) => x.cmd && x.cmd.slice(1).join(" ") === c) ?? STEPS.find((x) => x.notBuilt && x.notBuilt.includes(script));
    assert.ok(s, `no step for "node ${c}"`);
    const exists = fs.existsSync(path.join(root, script));
    if (s.notBuilt) assert.ok(!exists, `${script} exists but its step is notBuilt`);
    else assert.ok(exists, `${script} is a step but does not exist`);
  }
});

test("package.json: verify script runs scripts/verify.mjs; node is pinned exactly", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.scripts.verify, "node scripts/verify.mjs");
  assert.match(pkg.engines.node, /^\d+\.\d+\.\d+$/);
});

test("--steps <json> runs a stub list (exit code passes through)", () => {
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "verify-")), "steps.json");
  fs.writeFileSync(f, JSON.stringify([{ name: "x", cmd: [node, "-e", "process.exit(2)"] }]));
  const r = spawnSync(node, [path.join(root, "scripts/verify.mjs"), "--steps", f], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAIL x/);
});

// READ 8.6: bundle-budget measures dist/, so the gate builds before the script tests (bundle-budget.test.mjs measures
// the real build too) and before the bundle-budget step; it is a real step now, never SKIPPED.
test("a vite build step runs before script-tests and before bundle-budget, and bundle-budget is a real step", () => {
  const names = STEPS.map((s) => s.name);
  const build = names.indexOf("build");
  assert.ok(build >= 0, "no build step");
  assert.deepEqual(STEPS[build].cmd.slice(-1), ["build"]);
  assert.ok(build < names.indexOf("script-tests"), "build runs before script-tests");
  assert.ok(build < names.indexOf("bundle-budget"), "build runs before bundle-budget");
  const bb = STEPS.find((s) => s.name === "bundle-budget");
  assert.equal(bb.notBuilt, undefined);
  assert.deepEqual(bb.cmd.slice(1), ["scripts/bundle-budget.mjs"]);
});
