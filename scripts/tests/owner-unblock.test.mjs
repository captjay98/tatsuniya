// scripts/owner-unblock.sh: one script the owner runs to clear what an agent cannot clear itself.
// Check mode is read-only and offline-safe in tests (OWNER_UNBLOCK_OFFLINE=1); --apply needs TATSU_OWNER_EDIT=1 set by the owner.
// No test here sets TATSU_OWNER_EDIT, so nothing under .kiro/hooks is ever changed by this file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SCRIPT = join(ROOT, "scripts/owner-unblock.sh");
const run = (args = [], env = {}) => {
  const clean = { ...process.env };
  delete clean.TATSU_OWNER_EDIT;
  return spawnSync("bash", [SCRIPT, ...args], { cwd: ROOT, encoding: "utf8", env: { ...clean, OWNER_UNBLOCK_OFFLINE: "1", ...env }, timeout: 120000 });
};
const porcelain = () => spawnSync("git", ["status", "--porcelain"], { cwd: ROOT, encoding: "utf8" }).stdout;

test("the script exists and is valid bash", () => {
  assert.ok(existsSync(SCRIPT), "scripts/owner-unblock.sh");
  const r = spawnSync("bash", ["-n", SCRIPT], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
});

test("the script never pushes, never stages everything, never reads a secrets file", () => {
  const t = readFileSync(SCRIPT, "utf8");
  assert.doesNotMatch(t, /git\s+push/);
  assert.doesNotMatch(t, /git\s+add\s+(-A|--all|\.)(\s|$)/);
  assert.doesNotMatch(t, /(^|[\s;&|])(source|\.)\s+\S*\.env\b/m);
  assert.doesNotMatch(t, /\b(cat|head|tail|grep|sed|awk)\s+[^\n|;]*\.env\b/);
});

test("unknown arguments exit 2, and --apply without TATSU_OWNER_EDIT=1 exits 3 and changes nothing", () => {
  assert.equal(run(["--nope"]).status, 2);
  const before = porcelain();
  const r = run(["--apply"]);
  assert.equal(r.status, 3);
  assert.match(r.stderr, /TATSU_OWNER_EDIT=1/);
  assert.equal(porcelain(), before);
});

test("check mode is read-only, reports each section, and says whether patch 9 is applied", () => {
  const before = porcelain();
  const r = run([]);
  assert.ok([0, 1].includes(r.status), `exit ${r.status}: ${r.stderr}`);
  assert.equal(porcelain(), before, "check mode changed the tree");
  for (const s of ["Patch 9", "Git", "Tools", "Keys", "Owner decisions"]) assert.match(r.stdout, new RegExp(s), `section ${s}`);
  assert.match(r.stdout, /patch 9: (APPLIED|NOT APPLIED)/);
});

test("check mode names which keys are set but never prints a key value", () => {
  const secret = "sekret-value-do-not-print-123";
  const r = run([], { GEMINI_API_KEY: secret, SPITCH_API_KEY: "" });
  assert.doesNotMatch(r.stdout + r.stderr, new RegExp(secret));
  assert.match(r.stdout, /GEMINI_API_KEY: set/);
  assert.match(r.stdout, /SPITCH_API_KEY: not set/);
});

test("check mode exits 1 while an owner action remains and the last lines list the exact commands", () => {
  const r = run([]);
  if (r.status === 1) {
    assert.match(r.stdout, /NEXT STEPS/);
    assert.match(r.stdout, /bash scripts\/owner-unblock\.sh( --(apply|commit))?/);
  } else {
    assert.equal(r.status, 0);
    assert.match(r.stdout, /nothing blocks/i);
  }
});
