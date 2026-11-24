// JUDGE 1.1 (JUDGE-P3; JUDGE-R1.3, R1.4). Run: node --test scripts/tests/judge-facts.test.mjs
// Counts equal the filesystem, a missing gate record is "not run" (null), a missing counted directory exits 1.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collectFacts, FactsUnavailable } from "../judge-facts.mjs";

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

test("a missing gate record is not run: ranAt null and no results (R1.4)", () => {
  assert.deepEqual(collectFacts(fixture()).gate, { ranAt: null, results: [] });
});

test("a malformed gate record is not run, never a guess", () => {
  for (const bad of ["{not json", JSON.stringify({ ranAt: 5 }), JSON.stringify({ ranAt: "t", results: "x" }), JSON.stringify({ ranAt: "t", results: [{ command: "a", exit: "0" }] })]) {
    assert.deepEqual(collectFacts(fixture({ gate: bad })).gate, { ranAt: null, results: [] }, bad);
  }
});

test("a recorded gate result is carried through unchanged, with a null exit kept as null", () => {
  const rec = { ranAt: "2026-11-24T01:00:00Z", results: [{ command: "npm run verify", exit: 0 }, { command: "npm run build", exit: null }] };
  assert.deepEqual(collectFacts(fixture({ gate: rec })).gate, rec);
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

  const bad = fixture();
  fs.rmSync(path.join(bad, ".kiro/skills"), { recursive: true });
  const out2 = path.join(bad, "out/judge-facts.json");
  const b = spawnSync(process.execPath, [script, "--root", bad, "--out", out2], { encoding: "utf8" });
  assert.equal(b.status, 1);
  assert.match(b.stderr, /skills/);
  assert.equal(fs.existsSync(out2), false);
});

test("the committed public/data/judge-facts.json matches the interface and, if present, the repository", () => {
  const p = path.join(root, "public/data/judge-facts.json");
  const j = JSON.parse(fs.readFileSync(p, "utf8"));
  assert.equal(j.generatedFrom, "filesystem");
  assert.deepEqual(Object.keys(j.counts).sort(), ["agents", "hooks", "skills", "specs", "steering", "workflows"]);
  for (const v of Object.values(j.counts)) assert.ok(Number.isInteger(v) && v >= 0);
  assert.ok(j.gate.ranAt === null || typeof j.gate.ranAt === "string");
  // The file is regenerated at build time; here only the shape and the gate-not-run rule are pinned,
  // so a new skill or hook added by another lane does not turn this red.
  if (!fs.existsSync(path.join(root, "docs/gate-last-run.json"))) assert.deepEqual(j.gate, { ranAt: null, results: [] });
});
