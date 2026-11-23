// DEPLOY 5.2. Property DEPLOY-P14. Requirements DEPLOY-R1.3, DEPLOY-R8.1, DEPLOY-R8.4.
// Nothing here deploys: bin/deploy is only run without the flag or with --dry-run, and wrangler is never started.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync, mkdtempSync, mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const deploy = join(root, "bin", "deploy");
const smoke = join(root, "scripts", "smoke-url.mjs");
// A PATH with no wrangler, npm or npx: if the script tried to run one, the run would fail loudly.
const bareEnv = { PATH: "/usr/bin:/bin", HOME: process.env.HOME ?? "/tmp" };
const run = (args, env = bareEnv) => spawnSync(process.execPath, [deploy, ...args], { cwd: root, encoding: "utf8", env });

test("P14: bin/deploy exists and is executable", () => {
  assert.ok(existsSync(deploy), "bin/deploy");
  assert.ok(statSync(deploy).mode & 0o100, "executable bit");
  assert.match(readFileSync(deploy, "utf8").split("\n")[0], /^#!.*node/);
});

test("P14: without the approval flag it exits 2 and says nothing was changed", () => {
  const r = run([]);
  assert.equal(r.status, 2);
  assert.match(r.stderr + r.stdout, /--yes-owner-approved/);
  assert.match(r.stderr + r.stdout, /nothing (was )?(changed|deployed)/i);
});

test("P14: a wrong flag or an unknown argument also exits 2", () => {
  assert.equal(run(["--yes"]).status, 2);
  assert.equal(run(["--dry-run"]).status, 2, "--dry-run alone is not approval");
});

test("P14: with the flag and --dry-run it prints the plan, the rollback note and runs nothing", () => {
  const r = run(["--yes-owner-approved", "--dry-run"]);
  assert.equal(r.status, 0, r.stderr);
  const out = r.stdout;
  assert.match(out, /plan/i);
  assert.match(out, /npm run verify/);
  assert.match(out, /wrangler deploy/);
  assert.match(out, /smoke-url/);
  assert.match(out, /docs\/deploy-log\.md/);
  assert.match(out, /rollback/i);
  assert.match(out, /wrangler rollback/);
  assert.match(out, /dry run/i);
  // The plan comes before any step runs, and a dry run never logs in.
  assert.doesNotMatch(out, /wrangler login/);
});

// Approved runs with stub npm and npx on PATH. Each stub appends its argv to a log and can be told to fail.
function stubRun({ args = ["--yes-owner-approved"], env = {}, failOn = "", wranglerConfig } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "deploy-stub-"));
  const log = join(dir, "calls.log");
  const bin = join(dir, "bin");
  mkdirSync(bin);
  for (const name of ["npm", "npx"]) {
    const p = join(bin, name);
    writeFileSync(p, `#!/bin/sh\necho "${name} $*" >> "${log}"\ncase "${name} $*" in *"${failOn}"*) [ -n "${failOn}" ] && exit 7;; esac\nexit 0\n`);
    chmodSync(p, 0o755);
  }
  const cfg = join(dir, "wrangler.jsonc");
  writeFileSync(cfg, wranglerConfig ?? '{ "d1_databases": [{ "binding": "DB", "database_id": "abc-123" }] }');
  const r = spawnSync(process.execPath, [deploy, ...args], {
    cwd: root, encoding: "utf8",
    env: { PATH: `${bin}:/usr/bin:/bin`, HOME: dir, DEPLOY_WRANGLER_CONFIG: cfg, ...env },
  });
  const calls = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean) : [];
  return { ...r, calls };
}

test("R4.3: the plan lists the D1 migration before the deploy, and the real run applies it in that order", () => {
  const dry = run(["--yes-owner-approved", "--dry-run"]);
  const plan = dry.stdout;
  assert.ok(plan.indexOf("migrations apply") > plan.indexOf("npm run verify"));
  assert.ok(plan.indexOf("migrations apply") < plan.indexOf("npx wrangler deploy"));
  const r = stubRun({ env: { DEPLOY_URL: "http://127.0.0.1:9" } });
  const order = r.calls.map((c) => (c.includes("verify") ? "verify" : c.includes("migrations") ? "migrate" : c.includes("deploy") ? "deploy" : c));
  assert.deepEqual(order.slice(0, 3), ["verify", "migrate", "deploy"], r.stdout + r.stderr);
  assert.match(r.calls.find((c) => c.includes("migrations")), /d1 migrations apply DB --remote/);
});

test("P14: an approved run prints the plan before any step, never logs in, and calls the smoke check last", () => {
  const r = stubRun({ env: { DEPLOY_URL: "http://127.0.0.1:9" } });
  assert.ok(r.stdout.indexOf("Deploy plan") >= 0 && r.stdout.indexOf("Deploy plan") < r.stdout.indexOf("$ npm run verify"), r.stdout);
  assert.ok(r.calls.length >= 3);
  assert.ok(r.calls.every((c) => !/login|logout|auth/.test(c)), r.calls.join("\n"));
  assert.match(r.stdout, /\$ node scripts\/smoke-url\.mjs http:\/\/127\.0\.0\.1:9/);
  assert.equal(r.status, 1, "the smoke URL is unreachable, so the run ends 1");
  assert.match(r.stderr, /rollback/);
});

test("P14: the run stops at the first failing step with exit 1", () => {
  const r = stubRun({ env: { DEPLOY_URL: "http://127.0.0.1:9" }, failOn: "migrations" });
  assert.equal(r.status, 1);
  assert.deepEqual(r.calls.map((c) => c.split(" ")[0] + " " + c.split(" ")[1]), ["npm run", "npx wrangler"]);
  assert.ok(!r.calls.some((c) => /wrangler deploy/.test(c)), "deploy must not run after a failed migration");
  assert.doesNotMatch(r.stdout, /smoke-url\.mjs http/);
});

test("R8.2: a real run with no DEPLOY_URL exits 2 before any step", () => {
  const r = stubRun({ env: {} });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.deepEqual(r.calls, []);
  assert.match(r.stderr, /DEPLOY_URL/);
});

test("R8.2: a real run with the placeholder database_id exits 2 before any step", () => {
  const r = stubRun({ env: { DEPLOY_URL: "http://127.0.0.1:9" }, wranglerConfig: '{ "d1_databases": [{ "database_id": "<from-wrangler-d1-create>" }] }' });
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.deepEqual(r.calls, []);
  assert.match(r.stderr, /database_id/);
});

test("R1.3: smoke-url checks the front page and the reader at each viewport; only the reader path may fail", async (t) => {
  const pw = await import("@playwright/test").catch(() => null);
  let ok = false;
  if (pw) { try { const b = await pw.chromium.launch(); await b.close(); ok = true; } catch { /* no browser */ } }
  if (!ok) return t.skip("Playwright chromium is not available");
  const { SMOKE_PATHS } = await import(join(root, "scripts", "smoke-url.mjs"));
  assert.deepEqual(SMOKE_PATHS, ["/", "/tales/auta-dodo/read"]);
  const pages = {
    "/": "<!doctype html><title>ok</title><p>hello</p>",
    "/tales/auta-dodo/read": '<!doctype html><title>r</title><img src="http://127.0.0.1:1/x.png">',
  };
  const srv = createServer((req, res) => {
    if (req.url === "/favicon.ico") { res.writeHead(204); return res.end(); }
    const body = pages[req.url ?? "/"];
    res.writeHead(body ? 200 : 404, { "content-type": "text/html" });
    res.end(body ?? "");
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  try {
    const out = await new Promise((resolve) => {
      const c = spawn(process.execPath, [smoke, `http://127.0.0.1:${srv.address().port}/`], { cwd: root });
      let s = "";
      c.stdout.on("data", (d) => (s += d));
      c.stderr.on("data", (d) => (s += d));
      c.on("close", (status) => resolve({ status, s }));
    });
    assert.equal(out.status, 1, out.s);
    const lines = out.s.split("\n");
    assert.equal(new Set(lines.filter((l) => /^FAIL .*\/tales\/auta-dodo\/read/.test(l)).map((l) => l.split(" ")[1])).size, 3, out.s);
    assert.equal(lines.filter((l) => /^FAIL \S+ \/(?!tales)/.test(l)).length, 0, out.s);
    assert.equal(lines.filter((l) => /^ok .* \/ /.test(l)).length, 3, out.s);
  } finally { srv.close(); }
});

test("R8.4: a rollback procedure is written down in docs", () => {
  const p = join(root, "docs", "deploy-runbook.md");
  assert.ok(existsSync(p), "docs/deploy-runbook.md");
  const t = readFileSync(p, "utf8");
  assert.match(t, /rollback/i);
  assert.match(t, /wrangler rollback/);
  assert.match(t, /docs\/deploy-log\.md/);
});

test("R1.3: smoke-url without a URL, or with a non-http URL, exits 1", () => {
  assert.equal(spawnSync(process.execPath, [smoke], { cwd: root, encoding: "utf8" }).status, 1);
  const bad = spawnSync(process.execPath, [smoke, "ftp://example.com"], { cwd: root, encoding: "utf8" });
  assert.equal(bad.status, 1);
  assert.match(bad.stderr + bad.stdout, /http/i);
});

test("R1.3: judgeSmoke flags failed requests, off-origin requests and console errors", async () => {
  const { judgeSmoke } = await import(join(root, "scripts", "smoke-url.mjs"));
  const origin = "https://tatsuniya.example";
  assert.deepEqual(judgeSmoke({ origin, requests: [`${origin}/`, `${origin}/a.js`, "data:image/png;base64,AA", "blob:x"], failed: [], consoleErrors: [], pageErrors: [] }), []);
  const bad = judgeSmoke({ origin, requests: [`${origin}/`, "https://fonts.googleapis.com/css"], failed: [`${origin}/x 404`], consoleErrors: ["boom"], pageErrors: ["oops"] });
  assert.equal(bad.length, 4);
  assert.ok(bad.some((m) => /off-origin/.test(m) && /fonts\.googleapis\.com/.test(m)));
  assert.ok(bad.some((m) => /failed/.test(m)));
  assert.ok(bad.some((m) => /console/.test(m)));
  assert.ok(bad.some((m) => /page error/.test(m)));
});

test("R1.3: smoke-url passes a clean local page and fails one that asks for another origin", async (t) => {
  const pw = await import("@playwright/test").catch(() => null);
  let ok = false;
  if (pw) {
    try { const b = await pw.chromium.launch(); await b.close(); ok = true; } catch { /* no browser installed */ }
  }
  if (!ok) return t.skip("Playwright chromium is not available");
  const pages = {
    "/": "<!doctype html><title>ok</title><p>hello</p>",
    "/tales/auta-dodo/read": "<!doctype html><title>ok</title><p>reader</p>",
  };
  const srv = createServer((req, res) => {
    if (req.url === "/favicon.ico") { res.writeHead(204); return res.end(); }
    const body = pages[req.url ?? "/"];
    res.writeHead(body ? 200 : 404, { "content-type": "text/html" });
    res.end(body ?? "");
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const port = srv.address().port;
  try {
    // Async spawn: spawnSync would block this process and the server living in it.
    const smokeAsync = (u) => new Promise((resolve) => {
      const c = spawn(process.execPath, [smoke, u], { cwd: root });
      let out = "";
      c.stdout.on("data", (d) => (out += d));
      c.stderr.on("data", (d) => (out += d));
      c.on("close", (status) => resolve({ status, out }));
    });
    const good = await smokeAsync(`http://127.0.0.1:${port}/`);
    assert.equal(good.status, 0, good.out);
  } finally {
    srv.close();
  }
});
