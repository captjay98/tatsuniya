// IFACE 11.1 (IFACE-R11.1, IFACE-R11.2; IFACE-P15). The mutation test: change one block, or one code constant, in a temp copy of the
// files and expect the gate to exit 1 and name what drifted; and `verify-interfaces` is a built step of the gate. Nothing in the real
// tree is written: every mutation is in os.tmpdir(). The build gate is scripts/verify.mjs (`npm run verify`); scripts/gate.mjs (TATSU 2.1, the seven R5.1 commands)
// is built and pinned by the last test below (IFACE 11.1; the earlier DRIFT entry in docs/spec-issues.md is resolved).
// Run: node --test scripts/tests/interfaces-drift.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { STEPS, runSteps } from "../verify.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const node = process.execPath;
const tmps = [];
after(() => { for (const d of tmps) fs.rmSync(d, { recursive: true, force: true }); });

function copy(rel, to) {
  const src = path.join(root, rel);
  const dst = path.join(to, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.cpSync(src, dst, { recursive: true });
}
/** A temp tree holding what verify-interfaces reads: the document, spec-issues and every spec's tasks.md. */
function docTree() {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "iface-drift-"));
  tmps.push(t);
  copy("docs/interfaces.md", t);
  copy("docs/spec-issues.md", t);
  for (const d of fs.readdirSync(path.join(root, ".kiro/specs"))) {
    const f = `.kiro/specs/${d}/tasks.md`;
    if (fs.existsSync(path.join(root, f))) copy(f, t);
  }
  return t;
}
const verifyIface = (t) => spawnSync(node, ["scripts/verify-interfaces.mjs", "--root", t], { cwd: root, encoding: "utf8" });
const edit = (t, rel, fn) => { const f = path.join(t, rel); fs.writeFileSync(f, fn(fs.readFileSync(f, "utf8"))); };

test("baseline: the real document passes verify-interfaces (exit 0), so a red below is caused by the mutation", () => {
  const r = verifyIface(root);
  assert.equal(r.status, 0, r.stdout);
  assert.match(r.stdout, /\d+ blocks, 0 problem/);
  assert.equal(verifyIface(docTree()).status, 0, "an unmutated temp copy passes too");
});

test("mutation 1: a block a task cites is removed from the document -> exit 1 and the block is named", () => {
  const t = docTree();
  edit(t, "docs/interfaces.md", (s) => s.replace("<!-- iface:mcp -->", "<!-- removed -->"));
  const r = verifyIface(t);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /cited block "mcp" is not in docs\/interfaces\.md|block "mcp"/);
});

test("mutation 2: a block is duplicated -> exit 1 and the block is named", () => {
  const t = docTree();
  edit(t, "docs/interfaces.md", (s) => s.replace("<!-- iface:env -->", "<!-- iface:errors -->"));
  const r = verifyIface(t);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /errors/);
});

test("mutation 3: a block loses its closing fence -> exit 1", () => {
  const t = docTree();
  edit(t, "docs/interfaces.md", (s) => s.replace(/(<!-- iface:deploy-target -->\n```\n[\s\S]*?\n)```\n/, "$1"));
  const r = verifyIface(t);
  assert.equal(r.status, 1, r.stdout);
});

test("mutation 4: a secret-shaped string is added to a block -> exit 1 naming the line and pattern, never the value", () => {
  const t = docTree();
  const fake = `AIza${"x".repeat(35)}`;
  edit(t, "docs/interfaces.md", (s) => s.replace("NODE_ENV           standard", `NODE_ENV           standard ${fake}`));
  const r = verifyIface(t);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /secret-like string/);
  assert.ok(!r.stdout.includes(fake), "the value is never printed");
});

test("the gate: verify.mjs given the mutated tree as a step exits 1 and its output names the block and the step", () => {
  const t = docTree();
  edit(t, "docs/interfaces.md", (s) => s.replace("<!-- iface:cli -->", "<!-- removed -->"));
  const steps = path.join(t, "steps.json");
  fs.writeFileSync(steps, JSON.stringify([{ name: "verify-interfaces", cmd: [node, "scripts/verify-interfaces.mjs", "--root", t] }]));
  const r = spawnSync(node, ["scripts/verify.mjs", "--steps", steps], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /cited block "cli"/);
  assert.match(r.stdout, /FAIL verify-interfaces \(exit 1\)/);
});

test("verify-interfaces is a built step of the gate, runs the real script, and a failing run is counted failed (not skipped)", () => {
  const step = STEPS.find((s) => s.name === "verify-interfaces");
  assert.ok(step, "verify.mjs has a verify-interfaces step");
  assert.ok(!step.notBuilt, "the step is built, so it cannot be SKIPPED");
  assert.deepEqual(step.cmd, [node, "scripts/verify-interfaces.mjs"]);
  const logs = [];
  const out = runSteps([{ name: "verify-interfaces", cmd: [node, "-e", "process.exit(1)"] }, { name: "later", cmd: [node, "-e", ""] }], { log: (l) => logs.push(l) });
  assert.equal(out.code, 1);
  assert.deepEqual(out.failed, ["verify-interfaces"]);
  assert.deepEqual(out.skipped, []);
});

test("mutation 5: one code constant changed in a temp tree -> a pin test exits 1 (mcp.json pins context7 with a caret)", () => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "iface-drift-"));
  tmps.push(t);
  for (const rel of ["scripts/tests/mcp-block-pin.test.mjs", "scripts/lib", "docs/interfaces.md", "docs/spec-issues.md", ".kiro/settings/mcp.json"]) copy(rel, t);
  const pin = ["--test", path.join(t, "scripts/tests/mcp-block-pin.test.mjs")];
  const childEnv = { ...process.env };
  delete childEnv.NODE_TEST_CONTEXT; // a nested `node --test` inherits the parent runner's context and reports 0
  const ok = spawnSync(node, pin, { cwd: t, encoding: "utf8", env: childEnv });
  assert.equal(ok.status, 0, `unmutated copy of the pin passes: ${ok.stdout.slice(-300)}`);
  edit(t, ".kiro/settings/mcp.json", (s) => s.replace("@upstash/context7-mcp@4.7.3", "@upstash/context7-mcp@^4.7.3"));
  const bad = spawnSync(node, pin, { cwd: t, encoding: "utf8", env: childEnv });
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /context7: @upstash\/context7-mcp@\^4\.7\.3 is name@x\.y\.z|exact version/);
});

test("IFACE 11.1: scripts/gate.mjs (TATSU 2.1) is built, runs verify-interfaces, and exits 1 naming the drifted block", async () => {
  const gate = path.join(root, "scripts/gate.mjs");
  assert.ok(fs.existsSync(gate), "scripts/gate.mjs exists");
  const { GATE_COMMANDS } = await import("../gate.mjs");
  const vi = GATE_COMMANDS.find((c) => c.command === "node scripts/verify-interfaces.mjs");
  assert.ok(vi, "gate.mjs runs node scripts/verify-interfaces.mjs");
  assert.deepEqual(vi.cmd, [node, "scripts/verify-interfaces.mjs"]);
  const t = docTree();
  edit(t, "docs/interfaces.md", (s) => s.replace("<!-- iface:cli -->", "<!-- removed -->"));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iface-gate-"));
  tmps.push(dir);
  const steps = path.join(dir, "steps.json");
  fs.writeFileSync(steps, JSON.stringify([{ command: "node scripts/verify-interfaces.mjs", cmd: [node, "scripts/verify-interfaces.mjs", "--root", t] }]));
  const r = spawnSync(node, ["scripts/gate.mjs", "--steps", steps, "--out", path.join(dir, "last.json")], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /cited block "cli"/);
  assert.match(r.stdout, /FAIL node scripts\/verify-interfaces\.mjs \(exit 1\)/);
});
