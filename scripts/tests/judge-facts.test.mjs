// JUDGE 1.1 (JUDGE-P3; JUDGE-R1.3, R1.4). Run: node --test scripts/tests/judge-facts.test.mjs
// Counts equal the filesystem, a missing gate record is "not run" (null), a missing counted directory exits 1.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collectFacts, FactsUnavailable, GATE_COMMANDS } from "../judge-facts.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/judge-facts.mjs");

function fixture({ specs = 2, hooks = 3, agents = 4, skills = 5, steering = 6, workflows = 7, gate = null } = {}) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "judge-facts-"));
  const k = path.join(r, ".kiro");
  const mk = (rel, names, file) => {
    fs.mkdirSync(path.join(k, rel), { recursive: true });
    for (const n of names) {
      if (file) fs.writeFileSync(path.join(k, rel, n), "x");
      else fs.mkdirSync(path.join(k, rel, n));
    }
  };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  mk("specs", many(specs, (i) => `spec-${i}`));
  mk("skills", many(skills, (i) => `skill-${i}`));
  mk("hooks", [...many(hooks, (i) => `h${i}.json`), "manifest.lock", "README.md"], true);
  fs.mkdirSync(path.join(k, "hooks/logs"), { recursive: true }); // directories are never counted as hooks
  mk("agents", many(agents, (i) => `a${i}.json`), true);
  mk("steering", [...many(steering, (i) => `s${i}.md`), "notes.txt"], true);
  mk("workflows", many(workflows, (i) => `w${i}.workflow.json`), true);
  if (gate) {
    fs.mkdirSync(path.join(r, "docs"), { recursive: true });
    fs.writeFileSync(path.join(r, "docs/gate-last-run.json"), typeof gate === "string" ? gate : JSON.stringify(gate));
  }
  return r;
}

test("counts equal what is on disk (JUDGE-P3)", () => {
  const f = collectFacts(fixture());
  assert.equal(f.generatedFrom, "filesystem");
  assert.deepEqual(f.counts, { specs: 2, hooks: 3, agents: 4, skills: 5, steering: 6, workflows: 7 });
});

test("counts follow the filesystem when it changes (property over a few shapes)", () => {
  for (const shape of [{ specs: 0 }, { hooks: 0, agents: 1 }, { workflows: 11, steering: 1 }]) {
    const f = collectFacts(fixture(shape));
    const want = { specs: 2, hooks: 3, agents: 4, skills: 5, steering: 6, workflows: 7, ...shape };
    assert.deepEqual(f.counts, want);
  }
});

// The seven commands of TATSU-R5.1, in the order the requirement names them.
const NOT_RUN_LIST = GATE_COMMANDS.map((command) => ({ command, exit: null }));

test("the gate list is the seven TATSU-R5.1 commands (S-1)", () => {
  assert.deepEqual(GATE_COMMANDS, [
    "node .kiro/hooks/tests/run.mjs",
    "node scripts/verify-tales.mjs",
    "node scripts/check-tale-sync.mjs",
    "node scripts/traceability.mjs --check",
    "node scripts/verify-interfaces.mjs",
    "node scripts/bundle-budget.mjs",
    "node scripts/kiro-ready.mjs",
  ]);
});

test("a missing gate record is not run: ranAt null and every command listed with exit null (R1.4, S-1)", () => {
  assert.deepEqual(collectFacts(fixture()).gate, { ranAt: null, results: NOT_RUN_LIST });
});

test("a malformed gate record is not run, never a guess", () => {
  for (const bad of ["{not json", JSON.stringify({ ranAt: 5 }), JSON.stringify({ ranAt: "t", results: "x" }), JSON.stringify({ ranAt: "t", results: [{ command: "a", exit: "0" }] })]) {
    assert.deepEqual(collectFacts(fixture({ gate: bad })).gate, { ranAt: null, results: NOT_RUN_LIST }, bad);
  }
});

test("a partial record keeps what ran and lists the commands it omits as not run (S-1)", () => {
  const rec = { ranAt: "2026-11-24T01:00:00Z", results: [{ command: "node scripts/verify-tales.mjs", exit: 0 }, { command: "node scripts/kiro-ready.mjs", exit: 1 }] };
  const g = collectFacts(fixture({ gate: rec })).gate;
  assert.equal(g.ranAt, rec.ranAt);
  assert.deepEqual(g.results.map((r) => r.command), GATE_COMMANDS);
  assert.deepEqual(g.results.find((r) => r.command === "node scripts/verify-tales.mjs"), { command: "node scripts/verify-tales.mjs", exit: 0 });
  assert.deepEqual(g.results.find((r) => r.command === "node scripts/kiro-ready.mjs"), { command: "node scripts/kiro-ready.mjs", exit: 1 });
  assert.deepEqual(g.results.find((r) => r.command === "node scripts/bundle-budget.mjs"), { command: "node scripts/bundle-budget.mjs", exit: null });
});

test("a recorded gate result is carried through, with a null exit kept as null and an extra command kept after the seven", () => {
  const rec = { ranAt: "2026-11-24T01:00:00Z", results: [{ command: "npm run verify", exit: 0 }, { command: "node scripts/kiro-ready.mjs", exit: null }] };
  const g = collectFacts(fixture({ gate: rec })).gate;
  assert.equal(g.ranAt, rec.ranAt);
  assert.deepEqual(g.results.slice(0, 7).map((r) => r.command), GATE_COMMANDS);
  assert.deepEqual(g.results[7], { command: "npm run verify", exit: 0 });
  assert.equal(g.results.length, 8);
});

test("a missing counted directory throws FactsUnavailable (R1.4)", () => {
  const r = fixture();
  fs.rmSync(path.join(r, ".kiro/agents"), { recursive: true });
  assert.throws(() => collectFacts(r), (e) => e instanceof FactsUnavailable && /agents/.test(e.message));
});

test("CLI writes the file and exits 0; a missing directory exits 1 and writes no numbers", () => {
  const ok = fixture();
  const out = path.join(ok, "out/judge-facts.json");
  const a = spawnSync(process.execPath, [script, "--root", ok, "--out", out], { encoding: "utf8" });
  assert.equal(a.status, 0, a.stderr);
  const j = JSON.parse(fs.readFileSync(out, "utf8"));
  assert.equal(j.counts.specs, 2);
  assert.equal(j.gate.ranAt, null);
  assert.equal(j.gate.results.length, 7);

  const bad = fixture();
  fs.rmSync(path.join(bad, ".kiro/skills"), { recursive: true });
  const out2 = path.join(bad, "out/judge-facts.json");
  const b = spawnSync(process.execPath, [script, "--root", bad, "--out", out2], { encoding: "utf8" });
  assert.equal(b.status, 1);
  assert.match(b.stderr, /skills/);
  assert.equal(fs.existsSync(out2), false);
});

test("the committed public/data/judge-facts.json has the interface shape and equals what the script writes now (S-2)", () => {
  const p = path.join(root, "public/data/judge-facts.json");
  const j = JSON.parse(fs.readFileSync(p, "utf8"));
  assert.equal(j.generatedFrom, "filesystem");
  assert.deepEqual(Object.keys(j.counts).sort(), ["agents", "hooks", "skills", "specs", "steering", "workflows"]);
  for (const v of Object.values(j.counts)) assert.ok(Number.isInteger(v) && v >= 0);
  assert.ok(j.gate.ranAt === null || typeof j.gate.ranAt === "string");
  // Counts are compared with the files on disk. Nothing regenerates the file at build time (package.json is not changed by this lane;
  // docs/spec-issues.md, 24 Nov 2026), so after adding a skill, hook, agent, steering file, spec or workflow run
  // `node scripts/judge-facts.mjs`; this test fails until you do.
  assert.deepEqual(j, collectFacts(root));
  // /judges imports a copy that sits under src/, because Vite refuses JavaScript imports from public/ (the build output carries the same facts).
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, "src/lib/judges/judge-facts.json"), "utf8")), j);
});
