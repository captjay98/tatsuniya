// Tests for scripts/checkpoint.sh. Every test runs in a scratch git repo under the OS temp dir.
// The real repository is never touched, nothing is pushed, no credits are spent.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), "..", "checkpoint.sh");
const GIT_ENV = {
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.invalid",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.invalid",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_SYSTEM: "/dev/null",
};
const env = (extra = {}) => ({ ...process.env, ...GIT_ENV, ...extra });
const git = (cwd, ...a) => spawnSync("git", a, { cwd, encoding: "utf8", env: env() });
const run = (cwd, args = [], extra = {}) => spawnSync("bash", [SCRIPT, ...args], { cwd, encoding: "utf8", env: env(extra) });

const scratch = () => {
  const d = mkdtempSync(join(tmpdir(), "ckpt-"));
  git(d, "init", "-q", "-b", "main");
  writeFileSync(join(d, ".gitignore"), ".env\nnode_modules/\n");
  writeFileSync(join(d, "a.txt"), "one\n");
  git(d, "add", "-A");
  git(d, "commit", "-q", "-m", "base");
  return d;
};
const head = (d, ref = "HEAD") => git(d, "rev-parse", ref).stdout.trim();
const branch = (d) => git(d, "branch", "--show-current").stdout.trim();

test("--dry-run prints what it would commit and changes nothing", () => {
  const d = scratch();
  writeFileSync(join(d, "a.txt"), "two\n");
  writeFileSync(join(d, "b.txt"), "new\n");
  const before = head(d);
  const r = run(d, ["--dry-run"]);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /autopilot\/run-1/);
  assert.match(r.stdout, /a\.txt/);
  assert.match(r.stdout, /b\.txt/);
  assert.match(r.stdout, /dry run/i);
  assert.equal(head(d), before);
  assert.equal(branch(d), "main");
  assert.equal(git(d, "branch", "--list", "autopilot/run-1").stdout.trim(), "");
});

test("a real run commits on autopilot/run-1 and leaves main where it was", () => {
  const d = scratch();
  const mainBefore = head(d, "main");
  writeFileSync(join(d, "a.txt"), "two\n");
  writeFileSync(join(d, ".env"), "SECRET_NAME=do-not-commit\n");
  writeFileSync(join(d, ".autopilot-stop"), "");
  const r = run(d);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(branch(d), "autopilot/run-1");
  assert.equal(head(d, "main"), mainBefore, "main must not move");
  assert.notEqual(head(d), mainBefore);
  const files = git(d, "show", "--name-only", "--format=", "HEAD").stdout;
  assert.match(files, /a\.txt/);
  assert.doesNotMatch(files, /\.env/);
  assert.doesNotMatch(files, /autopilot-stop/);
  assert.match(git(d, "log", "-1", "--format=%s").stdout, /^chore\(autopilot\): checkpoint/);
});

test("a second run reuses the branch and adds one more commit", () => {
  const d = scratch();
  writeFileSync(join(d, "a.txt"), "two\n");
  assert.equal(run(d).status, 0);
  const first = head(d);
  writeFileSync(join(d, "a.txt"), "three\n");
  const r = run(d);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(branch(d), "autopilot/run-1");
  assert.equal(git(d, "rev-parse", "HEAD~1").stdout.trim(), first);
});

test("nothing to commit exits 0 and creates no commit", () => {
  const d = scratch();
  const before = head(d);
  const r = run(d);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /nothing to commit/i);
  assert.equal(head(d), before);
});

test("refuses main and master as the target branch", () => {
  for (const b of ["main", "master"]) {
    const d = scratch();
    writeFileSync(join(d, "a.txt"), "two\n");
    const before = head(d);
    const r = run(d, [], { CHECKPOINT_BRANCH: b });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /refus/i);
    assert.equal(head(d), before);
  }
});

test("refuses any push request and the script contains no push command", () => {
  const d = scratch();
  writeFileSync(join(d, "a.txt"), "two\n");
  const r = run(d, ["--push"]);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /never pushes/i);
  const src = readFileSync(SCRIPT, "utf8");
  const code = src.split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
  assert.doesNotMatch(code, /git\s+push/);
});

test("refuses outside a git repository", () => {
  const d = mkdtempSync(join(tmpdir(), "ckpt-nogit-"));
  const r = run(d);
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /not a git repository/i);
});
