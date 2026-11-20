// Tests for scripts/ledger.mjs (the only writer of docs/RUN-LEDGER.json). No credits, no network.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import * as L from "../ledger.mjs";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "ledger.mjs");
const tmp = () => mkdtempSync(join(tmpdir(), "ledger-"));
const NOW = "2026-11-18T10:00:00.000Z";
const fresh = () => L.createLedger({ now: NOW });
const cli = (file, ...args) => spawnSync("node", [SCRIPT, "--file", file, ...args], { encoding: "utf8" });

test("createLedger has stages S0..S10, pending, with a title each", () => {
  const l = fresh();
  assert.deepEqual(Object.keys(l.stages), ["S0", "S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8", "S9", "S10"]);
  for (const s of Object.values(l.stages)) {
    assert.equal(s.status, "pending");
    assert.ok(s.title.length > 3);
    assert.equal(s.iterations, 0);
  }
  assert.equal(l.version, 1);
  assert.equal(l.createdAt, NOW);
  assert.equal(l.status, "RUNNING");
});

test("validate accepts a fresh ledger and rejects broken ones with a reason", () => {
  assert.deepEqual(L.validate(fresh()), []);
  const bad = fresh();
  bad.stages.S3.status = "weird";
  assert.match(L.validate(bad).join("\n"), /S3.*status/);
  const bad2 = fresh();
  delete bad2.stages.S5;
  assert.match(L.validate(bad2).join("\n"), /S5/);
  assert.match(L.validate(null).join("\n"), /object/);
});

test("setStage changes status, stamps times, counts iterations and rejects unknowns", () => {
  let l = fresh();
  l = L.setStage(l, "S0", "running", { now: "2026-11-18T10:01:00.000Z" });
  assert.equal(l.stages.S0.status, "running");
  assert.equal(l.stages.S0.startedAt, "2026-11-18T10:01:00.000Z");
  assert.equal(l.stages.S0.iterations, 1);
  l = L.setStage(l, "S0", "done", { now: "2026-11-18T10:05:00.000Z" });
  assert.equal(l.stages.S0.finishedAt, "2026-11-18T10:05:00.000Z");
  assert.equal(l.updatedAt, "2026-11-18T10:05:00.000Z");
  assert.throws(() => L.setStage(l, "S99", "done", { now: NOW }), /unknown stage/);
  assert.throws(() => L.setStage(l, "S1", "finished", { now: NOW }), /status/);
});

test("setStage does not mutate its input", () => {
  const l = fresh();
  L.setStage(l, "S1", "running", { now: NOW });
  assert.equal(l.stages.S1.status, "pending");
});

test("stage iteration cap: a stage past its cap becomes blocked instead of running", () => {
  let l = fresh();
  l.stages.S2.maxIterations = 2;
  l = L.setStage(l, "S2", "running", { now: NOW });
  l = L.setStage(l, "S2", "running", { now: NOW });
  assert.throws(() => L.setStage(l, "S2", "running", { now: NOW }), /iteration cap/);
});

test("task batches: add, update, and review rounds capped at 3 then blocked", () => {
  let l = fresh();
  l = L.setBatch(l, { id: "READ-1", stage: "S2", spec: "reader-engine", tasks: ["1.1", "1.2"], status: "building" }, { now: NOW });
  assert.equal(l.batches["READ-1"].tasks.length, 2);
  l = L.setBatch(l, { id: "READ-1", status: "in-review", round: 1 }, { now: NOW });
  assert.equal(l.batches["READ-1"].round, 1);
  assert.equal(l.batches["READ-1"].spec, "reader-engine");
  assert.throws(() => L.setBatch(l, { id: "READ-1", round: 4 }, { now: NOW }), /3 review rounds/);
  assert.throws(() => L.setBatch(l, { id: "NEW", status: "building" }, { now: NOW }), /stage/);
  assert.throws(() => L.setBatch(l, { id: "READ-1", status: "ticked-by-shell" }, { now: NOW }), /status/);
});

test("a batch can never be marked ticked by the ledger: only recorded as audited", () => {
  const l = L.setBatch(fresh(), { id: "B", stage: "S1", status: "building" }, { now: NOW });
  assert.throws(() => L.setBatch(l, { id: "B", status: "ticked" }, { now: NOW }), /status/);
  const ok = L.setBatch(l, { id: "B", status: "audited-done" }, { now: NOW });
  assert.equal(ok.batches.B.status, "audited-done");
});

test("verdicts are recorded newest last, parsed from a final line, capped to 50", () => {
  let l = fresh();
  l = L.addVerdict(l, { lane: "task-auditor", batch: "B", text: "blah\nVERDICT: APPROVED\n" }, { now: NOW });
  assert.equal(l.verdicts.at(-1).verdict, "APPROVED");
  l = L.addVerdict(l, { lane: "tale-auditor", text: "VERDICT: BLOCKED: no scan page" }, { now: NOW });
  assert.equal(l.verdicts.at(-1).verdict, "BLOCKED");
  assert.equal(l.verdicts.at(-1).reason, "no scan page");
  l = L.addVerdict(l, { lane: "x", text: "no verdict here" }, { now: NOW });
  assert.equal(l.verdicts.at(-1).verdict, "NONE");
  for (let i = 0; i < 60; i++) l = L.addVerdict(l, { lane: "x", text: "VERDICT: PASS" }, { now: NOW });
  assert.equal(l.verdicts.length, 50);
});

test("blockers need an owner command or decision; resolve closes, never deletes", () => {
  let l = fresh();
  assert.throws(() => L.addBlocker(l, { id: "spitch", reason: "balance 0" }, { now: NOW }), /owner/);
  l = L.addBlocker(l, { id: "spitch", reason: "balance 0", ownerCommand: "top up Spitch, then node scripts/narrate.mjs auta-dodo --real", stage: "S4" }, { now: NOW });
  assert.equal(l.blockers.length, 1);
  assert.equal(l.blockers[0].open, true);
  l = L.addBlocker(l, { id: "spitch", reason: "again", ownerCommand: "same" }, { now: NOW });
  assert.equal(l.blockers.length, 1, "same id updates, not duplicates");
  assert.equal(l.blockers[0].reason, "again");
  l = L.resolveBlocker(l, "spitch", { now: "2026-11-18T12:00:00.000Z" });
  assert.equal(l.blockers[0].open, false);
  assert.equal(l.blockers[0].resolvedAt, "2026-11-18T12:00:00.000Z");
  assert.throws(() => L.resolveBlocker(l, "nope", { now: NOW }), /no blocker/);
});

test("usage adds credits and minutes, rejects negatives and non-numbers", () => {
  let l = fresh();
  l = L.addUsage(l, { stage: "S1", credits: 12.5, minutes: 30 }, { now: NOW });
  l = L.addUsage(l, { stage: "S1", credits: 2.5, minutes: 5 }, { now: NOW });
  assert.equal(l.usage.credits, 15);
  assert.equal(l.usage.minutes, 35);
  assert.equal(l.stages.S1.credits, 15);
  assert.throws(() => L.addUsage(l, { credits: -1 }, { now: NOW }), /non-negative/);
  assert.throws(() => L.addUsage(l, { credits: "x" }, { now: NOW }), /non-negative/);
  assert.throws(() => L.addUsage(l, { stage: "S77", credits: 1 }, { now: NOW }), /unknown stage/);
});

test("notes are timestamped and capped to 200", () => {
  let l = fresh();
  for (let i = 0; i < 205; i++) l = L.addNote(l, `n${i}`, { now: NOW });
  assert.equal(l.notes.length, 200);
  assert.equal(l.notes.at(-1).text, "n204");
});

test("resume: first pending stage, open batch, blockers, stop file, and a DONE state", () => {
  let l = fresh();
  assert.match(L.resumeSummary(l, { stopFile: false }), /continue with S0/);
  l = L.setStage(l, "S0", "done", { now: NOW });
  l = L.setStage(l, "S1", "running", { now: NOW });
  l = L.setBatch(l, { id: "B1", stage: "S1", spec: "deploy", tasks: ["1.1"], status: "in-review", round: 2 }, { now: NOW });
  l = L.addBlocker(l, { id: "b", reason: "r", ownerCommand: "wrangler login", stage: "S8" }, { now: NOW });
  const s = L.resumeSummary(l, { stopFile: false });
  assert.match(s, /S1/);
  assert.match(s, /B1/);
  assert.match(s, /round 2/);
  assert.match(s, /wrangler login/);
  assert.match(L.resumeSummary(l, { stopFile: true }), /STOP/);
});

test("resume reports DONE when all stages are done, and ALL BLOCKED when only blocked remain", () => {
  let l = fresh();
  for (const id of Object.keys(l.stages)) l = L.setStage(l, id, "done", { now: NOW });
  assert.match(L.resumeSummary(l, { stopFile: false }), /DONE/);
  let m = fresh();
  for (const id of Object.keys(m.stages)) m = L.setStage(m, id, id === "S5" ? "blocked" : "done", { now: NOW });
  assert.match(L.resumeSummary(m, { stopFile: false }), /ALL REMAINING BLOCKED/);
});

test("finalStatus: DONE vs BLOCKED vs RUNNING", () => {
  let l = fresh();
  assert.equal(L.computeStatus(l), "RUNNING");
  for (const id of Object.keys(l.stages)) l = L.setStage(l, id, "done", { now: NOW });
  assert.equal(L.computeStatus(l), "DONE");
  l = L.setStage(l, "S6", "blocked", { now: NOW });
  assert.equal(L.computeStatus(l), "BLOCKED");
});

test("atomic write: file is valid JSON after write, no temp files left, 2-space + newline", () => {
  const d = tmp();
  const f = join(d, "RUN-LEDGER.json");
  L.writeLedger(f, fresh());
  const raw = readFileSync(f, "utf8");
  assert.ok(raw.endsWith("}\n"));
  assert.deepEqual(JSON.parse(raw).version, 1);
  assert.deepEqual(readdirSync(d), ["RUN-LEDGER.json"]);
  const l2 = L.setStage(L.readLedger(f), "S0", "done", { now: NOW });
  L.writeLedger(f, l2);
  assert.equal(L.readLedger(f).stages.S0.status, "done");
  assert.deepEqual(readdirSync(d), ["RUN-LEDGER.json"]);
});

test("writeLedger refuses an invalid ledger and leaves the old file intact", () => {
  const d = tmp();
  const f = join(d, "RUN-LEDGER.json");
  L.writeLedger(f, fresh());
  const before = readFileSync(f, "utf8");
  const bad = fresh();
  bad.stages.S1.status = "nope";
  assert.throws(() => L.writeLedger(f, bad), /invalid/);
  assert.equal(readFileSync(f, "utf8"), before);
  assert.deepEqual(readdirSync(d), ["RUN-LEDGER.json"]);
});

test("readLedger on a corrupt file throws a clear error", () => {
  const d = tmp();
  const f = join(d, "x.json");
  writeFileSync(f, "{not json");
  assert.throws(() => L.readLedger(f), /not valid JSON/);
  assert.throws(() => L.readLedger(join(d, "missing.json")), /run .*init/);
});

test("CLI: init, stage, batch, verdict, block, usage, note, resume, show, validate", () => {
  const d = tmp();
  const f = join(d, "L.json");
  assert.equal(cli(f, "init").status, 0);
  assert.equal(cli(f, "init").status, 1, "init twice refuses without --force");
  assert.equal(cli(f, "init", "--force").status, 0);
  assert.equal(cli(f, "stage", "S0", "running").status, 0);
  assert.equal(cli(f, "batch", "B1", "--stage", "S1", "--spec", "deploy", "--tasks", "1.1,1.2", "--status", "building").status, 0);
  assert.equal(cli(f, "verdict", "--lane", "task-auditor", "--batch", "B1", "--text", "x\nVERDICT: DONE").status, 0);
  assert.equal(cli(f, "block", "spitch", "--reason", "balance 0", "--owner", "top up", "--stage", "S4").status, 0);
  assert.equal(cli(f, "usage", "--stage", "S0", "--credits", "3", "--minutes", "4").status, 0);
  assert.equal(cli(f, "note", "hello").status, 0);
  const r = cli(f, "resume");
  assert.equal(r.status, 0);
  assert.match(r.stdout, /S0/);
  assert.match(r.stdout, /top up/);
  assert.equal(cli(f, "validate").status, 0);
  const show = cli(f, "show");
  assert.equal(JSON.parse(show.stdout).blockers.length, 1);
  assert.equal(cli(f, "unblock", "spitch").status, 0);
  assert.equal(cli(f, "stage", "S0", "bogus").status, 1);
});

test("CLI: resume with no ledger prints the init command and exits 2", () => {
  const f = join(tmp(), "none.json");
  const r = cli(f, "resume");
  assert.equal(r.status, 2);
  assert.match(r.stdout + r.stderr, /ledger\.mjs init/);
});

test("CLI: resume sees .autopilot-stop next to the ledger root via --stop-file", () => {
  const d = tmp();
  const f = join(d, "L.json");
  cli(f, "init");
  const stop = join(d, ".autopilot-stop");
  writeFileSync(stop, "");
  const r = cli(f, "resume", "--stop-file", stop);
  assert.match(r.stdout, /STOP/);
  assert.ok(existsSync(stop), "resume never deletes the stop file");
});

test("the ledger never touches tasks.md and has no tick command", () => {
  const src = readFileSync(SCRIPT, "utf8");
  assert.ok(!/tasks\.md/.test(src.replace(/\/\/.*$/gm, "")), "no code path may open tasks.md");
  const r = cli(join(tmp(), "L.json"), "tick");
  assert.notEqual(r.status, 0);
});

test("the ledger records no secrets: refuses text that looks like a key", () => {
  assert.throws(() => L.addNote(fresh(), "key " + "sk" + "-abcdefghijklmnopqrstuvwxyz123456", { now: NOW }), /secret/);
  assert.throws(() => L.addNote(fresh(), "SPITCH_API_KEY=abcdef123456789", { now: NOW }), /secret/);
});

test("resume names the workflows of the stage to continue (D24)", () => {
  let l = fresh();
  for (const id of ["S0", "S1", "S2", "S3"]) l = L.setStage(l, id, "done", { now: NOW });
  assert.match(L.resumeSummary(l, { stopFile: false }), /continue with S4.*workflows: compile-and-audit-a-tale > render-plates > narrate-a-tale > visual-gate/);
  assert.match(L.resumeSummary(fresh(), { stopFile: false }), /continue with S0.*scripts, no workflow/);
  assert.deepEqual(Object.keys(L.STAGE_WORKFLOWS), Object.keys(L.STAGE_TITLES));
});
