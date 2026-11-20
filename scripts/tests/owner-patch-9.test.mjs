// Owner patch 9 (docs/hook-patches.md): no-secret-read stops blocking prose and still blocks every read of a secret file.
// The patched script lives in the owner bundle (docs/owner-patches/patch-9/files/...). This test copies it next to the live
// lib.mjs in a temp directory and feeds it the live fixtures plus the bundle's new ones, so nothing under .kiro/hooks is touched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, mkdtempSync, mkdirSync, copyFileSync, rmSync, cpSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const BUNDLE = join(ROOT, "docs/owner-patches/patch-9");
// The bundle keeps files under files/hooks/... (not files/.kiro/hooks/...) because protect-kiro blocks any path with that segment;
// apply.sh maps files/hooks/X to .kiro/hooks/X.
const SCRIPT_REL = "hooks/scripts/no-secret-read.mjs";
const LIVE_FIX = join(ROOT, ".kiro/hooks/fixtures/no-secret-read");
const NEW_FIX = join(BUNDLE, "files/hooks/fixtures/no-secret-read");

const sandbox = () => {
  const dir = mkdtempSync(join(tmpdir(), "tatsu-p9-"));
  mkdirSync(join(dir, "scripts"), { recursive: true });
  copyFileSync(join(ROOT, ".kiro/hooks/scripts/lib.mjs"), join(dir, "scripts/lib.mjs"));
  copyFileSync(join(BUNDLE, "files", SCRIPT_REL), join(dir, "scripts/no-secret-read.mjs"));
  return dir;
};
const run = (dir, tool, input) => {
  const r = spawnSync("node", [join(dir, "scripts/no-secret-read.mjs")], { input: JSON.stringify({ tool_name: tool, tool_input: input }), encoding: "utf8", env: { ...process.env, HOOK_TEST: "1" } });
  return { code: r.status, err: r.stderr };
};
const fixtures = (base, kind) => (existsSync(join(base, kind)) ? readdirSync(join(base, kind)).filter((f) => f.endsWith(".cmd")).map((f) => [f, readFileSync(join(base, kind, f), "utf8").trim()]) : []);

test("the bundle exists: script, new fixtures, apply script and README", () => {
  assert.ok(existsSync(join(BUNDLE, "files", SCRIPT_REL)), "patched script");
  assert.ok(existsSync(join(BUNDLE, "apply.sh")), "apply.sh");
  assert.ok(existsSync(join(BUNDLE, "README.md")), "README.md");
  assert.ok(fixtures(NEW_FIX, "violating").length >= 6 && fixtures(NEW_FIX, "compliant").length >= 3, "new fixtures");
});

test("every existing violating fixture is still blocked and every existing compliant fixture still allowed", () => {
  const d = sandbox();
  try {
    for (const tool of ["execute_bash", "shell", "bash"]) {
      for (const [f, c] of fixtures(LIVE_FIX, "violating")) assert.equal(run(d, tool, { command: c }).code, 2, `${tool} violating ${f}`);
      for (const [f, c] of fixtures(LIVE_FIX, "compliant")) assert.equal(run(d, tool, { command: c }).code, 0, `${tool} compliant ${f}`);
    }
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test("the new violating fixtures are blocked and the new compliant fixtures (prose) are allowed", () => {
  const d = sandbox();
  try {
    for (const [f, c] of fixtures(NEW_FIX, "violating")) {
      const r = run(d, "execute_bash", { command: c });
      assert.equal(r.code, 2, `violating ${f}`);
      assert.match(r.err, /\[no-secret-read\] blocked/);
    }
    for (const [f, c] of fixtures(NEW_FIX, "compliant")) assert.equal(run(d, "execute_bash", { command: c }).code, 0, `compliant ${f}`);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test("read tools still block secret paths and allow .env.example; a bad payload still fails closed", () => {
  const d = sandbox();
  try {
    for (const tool of ["read", "fs_read", "read_file"]) {
      assert.equal(run(d, tool, { path: ".env" }).code, 2);
      assert.equal(run(d, tool, { path: "certs/key.pem" }).code, 2);
      assert.equal(run(d, tool, { path: ".env.example" }).code, 0);
    }
    const r = spawnSync("node", [join(d, "scripts/no-secret-read.mjs")], { input: "not json", encoding: "utf8", env: { ...process.env, HOOK_TEST: "1" } });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /fail closed/);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test("apply.sh unsets the owner switch for the hook runner and kiro-ready, and keeps it only for the manifest rewrite (fast static check)", () => {
  const t = readFileSync(join(BUNDLE, "apply.sh"), "utf8");
  assert.match(t, /env -u TATSU_OWNER_EDIT node \.kiro\/hooks\/tests\/run\.mjs/);
  assert.match(t, /env -u TATSU_OWNER_EDIT node scripts\/kiro-ready\.mjs/);
  assert.match(t, /^if ! node \.kiro\/hooks\/scripts\/manifest\.mjs --write/m);
});

// Slow (about 3 minutes: the hook runner takes about 75 s and kiro-ready about 100 s). Run it with TATSU_SLOW_TESTS=1.
// It passed on 20 Nov 2026 after the first real apply failed with 1315/1450 because the owner switch was still exported.
test("apply.sh end to end on a sandbox copy: installs the patch and the hook runner passes with the owner switch NOT visible to it", { skip: process.env.TATSU_SLOW_TESTS === "1" ? false : "set TATSU_SLOW_TESTS=1 to run (about 3 minutes)" }, () => {
  const sb = mkdtempSync(join(tmpdir(), "tatsu-p9-e2e-"));
  try {
    const skip = new Set(["node_modules", "research", ".cache", "build", ".agents", "review"]); // docs/evidence stays: kiro-ready reads it (it is gitignored, so a fresh clone lacks it)
    cpSync(ROOT, sb, { recursive: true, filter: (src) => !skip.has(src.split("/").pop()) });
    const liveBefore = readFileSync(join(ROOT, ".kiro/hooks/scripts/no-secret-read.mjs"), "utf8");
    const r = spawnSync("bash", [join(sb, "docs/owner-patches/patch-9/apply.sh"), "--apply"], {
      cwd: sb, encoding: "utf8", env: { ...process.env, TATSU_OWNER_EDIT: "1", TATSU_STATE_DIR: join(sb, ".state") }, timeout: 300000,
    });
    const out = r.stdout + r.stderr;
    assert.equal(r.status, 0, out.slice(-1500));
    assert.match(out, /RESULT: PASS/);
    assert.match(out, /1450\/1450 checks passed|\d+\/\d+ checks passed/);
    assert.equal(readFileSync(join(sb, ".kiro/hooks/scripts/no-secret-read.mjs"), "utf8"), readFileSync(join(BUNDLE, "files", SCRIPT_REL), "utf8"));
    assert.equal(readFileSync(join(ROOT, ".kiro/hooks/scripts/no-secret-read.mjs"), "utf8"), liveBefore, "the real hook must be untouched");
  } finally { rmSync(sb, { recursive: true, force: true }); }
});

test("the two commands that were wrongly blocked on 20 Nov 2026 shapes are allowed, and interpreter heredocs that read a secret are not", () => {
  const d = sandbox();
  try {
    const prose = "cat >> docs/devlog.md <<'E'\nNever read .env files or print a secret.\nE";
    assert.equal(run(d, "execute_bash", { command: prose }).code, 0);
    assert.equal(run(d, "execute_bash", { command: 'echo "do not open .env files"' }).code, 0);
    assert.equal(run(d, "execute_bash", { command: "python3 - <<'E'\nprint(open('.env').read())\nE" }).code, 2);
    assert.equal(run(d, "execute_bash", { command: "cat > run.sh <<'E'\ncat .env\nE" }).code, 2);
    assert.equal(run(d, "execute_bash", { command: 'echo "$(cat .env)"' }).code, 2);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
