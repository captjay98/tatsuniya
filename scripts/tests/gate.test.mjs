// TATSU 2.1 (TATSU-R5.1, TATSU-R5.2). scripts/gate.mjs runs every command of R5.1, prints each result, exits 1 if any fails,
// and writes docs/gate-last-run.json ({ ranAt, results: [{ command, exit }] }, docs/interfaces.md section 8).
// Stub commands only: the real gate is never run here, and the real docs/gate-last-run.json is never written.
// Run: node --test scripts/tests/gate.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { GATE_COMMANDS, runGate } from "../gate.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const node = process.execPath;
const tmps = [];
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "gate-")); tmps.push(d); return d; };
after(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });
const stub = (command, code) => ({ command, cmd: [node, "-e", `process.exit(${code})`] });

test("the gate runs exactly the seven commands of TATSU-R5.1, each with plain node from the repo root", () => {
  assert.deepEqual(
    GATE_COMMANDS.map((c) => c.command),
    [
      "node .kiro/hooks/tests/run.mjs",
      "node scripts/verify-tales.mjs",
      "node scripts/check-tale-sync.mjs",
      "node scripts/traceability.mjs --check",
      "node scripts/verify-interfaces.mjs",
      "node scripts/bundle-budget.mjs",
      "node scripts/kiro-ready.mjs",
    ],
  );
  for (const c of GATE_COMMANDS) assert.equal(c.cmd[0], node);
});

test("every script the gate names exists, so a green gate cannot be a skipped command", () => {
  for (const c of GATE_COMMANDS) assert.ok(fs.existsSync(path.join(root, c.cmd[1])), c.cmd[1]);
});

test("all stubs pass: exit 0, one PASS line per command, a summary, and the result file lists every exit", () => {
  const dir = tmp();
  const logs = [];
  const out = path.join(dir, "gate-last-run.json");
  const r = runGate([stub("a", 0), stub("b", 0)], { log: (l) => logs.push(l), outFile: out, now: () => "2026-11-25T12:00:00.000Z" });
  assert.equal(r.code, 0);
  assert.equal(logs.filter((l) => /^PASS /.test(l)).length, 2);
  assert.match(logs.at(-1), /gate: 2 passed, 0 failed/);
  assert.deepEqual(JSON.parse(fs.readFileSync(out, "utf8")), { ranAt: "2026-11-25T12:00:00.000Z", results: [{ command: "a", exit: 0 }, { command: "b", exit: 0 }] });
});

test("one failing stub: exit 1, FAIL names it, the later commands still run and are printed", () => {
  const dir = tmp();
  const logs = [];
  const out = path.join(dir, "gate-last-run.json");
  const r = runGate([stub("first", 0), stub("second", 3), stub("third", 0)], { log: (l) => logs.push(l), outFile: out });
  assert.equal(r.code, 1);
  assert.deepEqual(r.failed, ["second"]);
  assert.ok(logs.some((l) => /^FAIL second \(exit 3\)/.test(l)), logs.join("\n"));
  assert.ok(logs.some((l) => /^PASS third/.test(l)), "later commands still run");
  assert.match(logs.at(-1), /gate: 2 passed, 1 failed/);
  assert.deepEqual(JSON.parse(fs.readFileSync(out, "utf8")).results.map((x) => x.exit), [0, 3, 0]);
});

test("a command that cannot start counts as failed with a null exit, never as a pass", () => {
  const dir = tmp();
  const out = path.join(dir, "gate-last-run.json");
  const r = runGate([{ command: "missing", cmd: [path.join(dir, "no-such-binary")] }], { log: () => {}, outFile: out });
  assert.equal(r.code, 1);
  assert.equal(JSON.parse(fs.readFileSync(out, "utf8")).results[0].exit, null);
});

test("the CLI with --steps and a failing stub exits 1 and prints the result of each command", () => {
  const dir = tmp();
  const steps = path.join(dir, "steps.json");
  fs.writeFileSync(steps, JSON.stringify([stub("ok-one", 0), stub("bad-one", 1)]));
  const out = path.join(dir, "last.json");
  const r = spawnSync(node, ["scripts/gate.mjs", "--steps", steps, "--out", out], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /PASS ok-one/);
  assert.match(r.stdout, /FAIL bad-one \(exit 1\)/);
  assert.ok(fs.existsSync(out));
});

test("the CLI with a bad argument exits 2", () => {
  const r = spawnSync(node, ["scripts/gate.mjs", "--bogus"], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage/);
});

test("review B-3: a steps file that parses but is not an array of commands exits 2, never 1 (1 means a check failed)", () => {
  const dir = tmp();
  const bad = [
    ["object", { not: "an array" }],
    ["string entry", ["node x"]],
    ["entry without cmd", [{ command: "x" }]],
    ["empty cmd", [{ command: "x", cmd: [] }]],
    ["non-string cmd item", [{ command: "x", cmd: [1] }]],
  ];
  for (const [label, body] of bad) {
    const steps = path.join(dir, "steps.json");
    fs.writeFileSync(steps, JSON.stringify(body));
    const out = path.join(dir, "last.json");
    const r = spawnSync(node, ["scripts/gate.mjs", "--steps", steps, "--out", out], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 2, `${label}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, /steps/, label);
    assert.ok(!fs.existsSync(out), `${label}: no result file is written for a usage error`);
    assert.doesNotMatch(r.stderr, /TypeError/, label);
  }
});

test("review S-2: the bad-argument and missing-value forms both exit 2 with usage", () => {
  for (const args of [["--bogus"], ["--steps"], ["--out"]]) {
    const r = spawnSync(node, ["scripts/gate.mjs", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 2, args.join(" "));
    assert.match(r.stderr, /usage/, args.join(" "));
  }
});

test("review S-5: every gate command that verify.mjs also runs is the same command, so the two lists cannot drift", async () => {
  const { STEPS } = await import("../verify.mjs");
  const verifyCmds = new Set(STEPS.filter((s) => s.cmd).map((s) => s.cmd.slice(1).join(" ")));
  const missing = GATE_COMMANDS.filter((g) => !verifyCmds.has(g.cmd.slice(1).join(" "))).map((g) => g.command);
  assert.deepEqual(missing, [], "each gate command is also a verify.mjs step");
});

test("review S-8: an empty command list is refused (exit 2 on the CLI), never a green record", () => {
  const dir = tmp();
  const steps = path.join(dir, "steps.json");
  fs.writeFileSync(steps, "[]");
  const out = path.join(dir, "last.json");
  const r = spawnSync(node, ["scripts/gate.mjs", "--steps", steps, "--out", out], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.ok(!fs.existsSync(out), "no record for an empty list");
  assert.throws(() => runGate([], { log: () => {}, outFile: out }), /no commands/);
});

test("review S-8: --steps without --out is refused (exit 2) and writes nothing to the real record", () => {
  const dir = tmp();
  const steps = path.join(dir, "steps.json");
  fs.writeFileSync(steps, JSON.stringify([stub("ok", 0)]));
  const real = path.join(root, "docs/gate-last-run.json");
  const before = fs.existsSync(real) ? fs.statSync(real).mtimeMs : null;
  const r = spawnSync(node, ["scripts/gate.mjs", "--steps", steps], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, /--out/);
  assert.equal(fs.existsSync(real) ? fs.statSync(real).mtimeMs : null, before);
});

test("review S-8: the real record path only accepts the full seven-command list (a partial or stub run cannot write it)", () => {
  const real = path.join(root, "docs/gate-last-run.json");
  const before = fs.existsSync(real) ? fs.statSync(real).mtimeMs : null;
  assert.throws(() => runGate([stub("x", 0)], { log: () => {}, outFile: real }), /full/);
  assert.throws(() => runGate(GATE_COMMANDS.slice(0, 6), { log: () => {}, outFile: real }), /full/);
  assert.equal(fs.existsSync(real) ? fs.statSync(real).mtimeMs : null, before);
});

test("review S-8: a tree that changed during the run is not green: exit 1, FAIL line, and the record says treeChanged", () => {
  const dir = tmp();
  const out = path.join(dir, "o.json");
  const logs = [];
  let n = 0;
  const r = runGate([stub("a", 0), stub("b", 0)], { log: (l) => logs.push(l), outFile: out, fingerprint: () => `fp${n++}` });
  assert.equal(r.code, 1);
  assert.ok(logs.some((l) => /^FAIL tree changed during the run/.test(l)), logs.join("\n"));
  const rec = JSON.parse(fs.readFileSync(out, "utf8"));
  assert.equal(rec.treeChanged, true);
});

test("review S-8: an unchanged tree and all passing writes the plain record with no extra field", () => {
  const dir = tmp();
  const out = path.join(dir, "o.json");
  const r = runGate([stub("a", 0)], { log: () => {}, outFile: out, fingerprint: () => "same", now: () => "t" });
  assert.equal(r.code, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(out, "utf8")), { ranAt: "t", results: [{ command: "a", exit: 0 }] });
});

test("the real docs/gate-last-run.json is not touched by this test file", () => {
  const real = path.join(root, "docs/gate-last-run.json");
  const before = fs.existsSync(real) ? fs.statSync(real).mtimeMs : null;
  runGate([stub("x", 0)], { log: () => {}, outFile: path.join(tmp(), "o.json") });
  assert.equal(fs.existsSync(real) ? fs.statSync(real).mtimeMs : null, before);
});
