// DEPLOY 1.4 (DEPLOY-P16). Run: node --test scripts/tests/task-order.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { isTicked, checkTaskOrder, checkNoRemote, checkNoNetworkWrite } from "../check-task-order.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/check-task-order.mjs");

test("isTicked reads the box of a numbered task", () => {
  const md = "- [x] 0.1 a\n- [ ] 1.2 b\n";
  assert.equal(isTicked(md, "0.1"), true);
  assert.equal(isTicked(md, "1.2"), false);
  assert.equal(isTicked(md, "9.9"), false);
});

test("another spec's task is refused while FRIGHT 0.1 is unrecorded", () => {
  const r = checkTaskOrder({ fright01: false, deploy12: true, spec: "reader-engine", task: "1.1" });
  assert.equal(r.ok, false);
  assert.match(r.reason, /FRIGHT 0\.1/);
});

test("another spec's task is refused while DEPLOY 1.2 is unticked", () => {
  const r = checkTaskOrder({ fright01: true, deploy12: false, spec: "reader-engine", task: "1.1" });
  assert.equal(r.ok, false);
  assert.match(r.reason, /DEPLOY 1\.2/);
});

test("another spec's task is allowed once both gates are met", () => {
  assert.equal(checkTaskOrder({ fright01: true, deploy12: true, spec: "reader-engine", task: "1.1" }).ok, true);
});

test("the gate tasks themselves are never refused", () => {
  assert.equal(checkTaskOrder({ fright01: false, deploy12: false, spec: "fright-engine", task: "0.1" }).ok, true);
  for (const t of ["1.1", "1.2", "1.3", "1.4", "1.5"]) {
    assert.equal(checkTaskOrder({ fright01: false, deploy12: false, spec: "deploy", task: t }).ok, true, t);
  }
});

test("a deploy task after the scaffold is refused while the gates are open", () => {
  assert.equal(checkTaskOrder({ fright01: true, deploy12: false, spec: "deploy", task: "2.1" }).ok, false);
});

test("a git config with a remote is refused; one without passes", () => {
  assert.equal(checkNoRemote('[core]\n\tbare = false\n[remote "origin"]\n\turl = x\n').ok, false);
  assert.equal(checkNoRemote("[core]\n\tbare = false\n").ok, true);
});

test("package scripts that push or deploy are refused", () => {
  assert.equal(checkNoNetworkWrite({ dev: "vite dev", verify: "node scripts/verify.mjs" }).ok, true);
  assert.equal(checkNoNetworkWrite({ ship: "git push origin main" }).ok, false);
  assert.equal(checkNoNetworkWrite({ deploy: "wrangler deploy" }).ok, false);
});

test("CLI: usage error exits 2", () => {
  assert.equal(spawnSync(process.execPath, [script], { encoding: "utf8" }).status, 2);
});

test("CLI: refuses with exit 1 in a root where the gates are open", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "order-"));
  for (const [spec, body] of [["fright-engine", "- [ ] 0.1 x\n"], ["deploy", "- [ ] 1.2 y\n"]]) {
    fs.mkdirSync(path.join(dir, ".kiro/specs", spec), { recursive: true });
    fs.writeFileSync(path.join(dir, ".kiro/specs", spec, "tasks.md"), body);
  }
  const r = spawnSync(process.execPath, [script, "--root", dir, "reader-engine", "1.1"], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /refused/);
});
