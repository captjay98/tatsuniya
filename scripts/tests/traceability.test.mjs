// TATSU-R3.2, TATSU-R5.1, TATSU-P6 (task 1.1): scripts/traceability.mjs parses requirements, properties and tasks,
// exits 1 and lists a task that cites an unknown id, regenerates docs/traceability.md, and --check exits 1 when
// the file is stale. Runs against a fixture tree (--root), never the real docs, except the last test.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const SCRIPT = path.join(REPO, "scripts", "traceability.mjs");

const REQ = `# Requirements\n\n### TATSU-R1: First\n\n1. One.\n2. Two.\n\n### TATSU-R2: Second\n\n1. Three.\n`;
const DESIGN = `# Design\n\n- **P1: Alpha. Validates: TATSU-R1.1, TATSU-R2.1.**\n`;
const TASKS = (extra = "") => `# Tasks\n\n- [ ] 1.1 Do it.\n  - _Requirements: TATSU-R1.1, TATSU-R1.2_\n  - _Properties: TATSU-P1_\n  - _Test: \`scripts/tests/a.test.mjs\`_\n- [ ] 1.2 Do more.\n  - _Requirements: TATSU-R2.1${extra}_\n  - _Test: \`tests/unit/b.test.ts\`_\n`;

function fixture({ req = REQ, design = DESIGN, tasks = TASKS() } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "trace-"));
  const dir = path.join(root, ".kiro", "specs", "tatsuniya");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "requirements.md"), req);
  fs.writeFileSync(path.join(dir, "design.md"), design);
  fs.writeFileSync(path.join(dir, "tasks.md"), tasks);
  return { root, tasksFile: path.join(dir, "tasks.md"), out: path.join(root, "docs", "traceability.md") };
}
const run = (root, ...args) => spawnSync(process.execPath, [SCRIPT, "--root", root, ...args], { encoding: "utf8" });

test("a consistent tree exits 0 and writes docs/traceability.md with the counts and the tests", () => {
  const f = fixture();
  const r = run(f.root);
  assert.equal(r.status, 0, r.stderr);
  const md = fs.readFileSync(f.out, "utf8");
  assert.match(md, /2 requirements, 3 acceptance criteria, 3 covered by at least one task; 1 properties, 1 cited by at least one task; 2 tasks, 0 ticked\./);
  assert.match(md, /\| TATSU-R1\.1 \| TATSU 1\.1 \| `scripts\/tests\/a\.test\.mjs` \|/);
  assert.match(md, /\| TATSU-P1 \| TATSU-R1\.1, TATSU-R2\.1 \| TATSU 1\.1 \|/);
});

test("a task that cites an unknown requirement id exits 1 and names the task and the id", () => {
  const f = fixture({ tasks: TASKS(", TATSU-R9.9") });
  const r = run(f.root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /PROBLEM: TATSU 1\.2 cites unknown id TATSU-R9\.9/);
});

test("a task that cites an unknown property exits 1", () => {
  const f = fixture({ tasks: TASKS().replace("TATSU-P1", "TATSU-P7") });
  const r = run(f.root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /TATSU 1\.1 cites unknown property TATSU-P7/);
});

test("a property that validates an unknown id exits 1", () => {
  const f = fixture({ design: DESIGN.replace("TATSU-R2.1", "TATSU-R8.1") });
  const r = run(f.root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /TATSU-P1 validates unknown id TATSU-R8\.1/);
});

test("a criterion that no task cites exits 1", () => {
  const f = fixture({ req: REQ.replace("2. Two.", "2. Two.\n3. Extra.") });
  const r = run(f.root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /criterion TATSU-R1\.3 is cited by no task/);
});

test("--check exits 0 on a freshly written file and does not write", () => {
  const f = fixture();
  assert.equal(run(f.root).status, 0);
  const before = fs.statSync(f.out).mtimeMs;
  const r = run(f.root, "--check");
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /is current/);
  assert.equal(fs.statSync(f.out).mtimeMs, before);
});

test("--check exits 1 when a task is ticked after the file was written (stale), and a rewrite fixes it", () => {
  const f = fixture();
  run(f.root);
  fs.writeFileSync(f.tasksFile, TASKS().replace("- [ ] 1.1", "- [x] 1.1"));
  const stale = run(f.root, "--check");
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /is stale/);
  assert.equal(run(f.root).status, 0);
  assert.equal(run(f.root, "--check").status, 0);
});

test("--check exits 1 when the file is missing, and when it was edited by hand", () => {
  const f = fixture();
  assert.equal(run(f.root, "--check").status, 1);
  run(f.root);
  fs.appendFileSync(f.out, "\nhand edit\n");
  assert.equal(run(f.root, "--check").status, 1);
});

test("--check is date-blind: the same tree written on another date is still current", () => {
  const f = fixture();
  run(f.root, "--date", "1 Jan 2026");
  assert.equal(run(f.root, "--check", "--date", "2 Feb 2026").status, 0);
});

test("--check on a tree with a bad id exits 1 even when the file matches", () => {
  const f = fixture({ tasks: TASKS(", TATSU-R9.9") });
  run(f.root);
  assert.equal(run(f.root, "--check").status, 1);
});

test("an unknown option exits 2", () => {
  assert.equal(run(fixture().root, "--nope").status, 2);
});

test("the real docs/traceability.md is current", () => {
  const r = spawnSync(process.execPath, [SCRIPT, "--check"], { cwd: REPO, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});
