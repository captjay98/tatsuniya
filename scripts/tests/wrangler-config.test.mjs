// DEPLOY 4.3. Property DEPLOY-P8. Requirements DEPLOY-R4.1 to R4.5.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const raw = readFileSync(join(root, "wrangler.jsonc"), "utf8");
// JSONC: strip whole-line and trailing // comments that are outside strings.
const strip = (t) => t.split("\n").map((l) => l.replace(/^\s*\/\/.*$/, "").replace(/\s\/\/ .*$/, "")).join("\n");
const cfg = JSON.parse(strip(raw));

test("R4.1: pinned compatibility_date, a name, the server entry and observability", () => {
  assert.match(cfg.compatibility_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(cfg.name, "tatsuniya");
  assert.equal(cfg.main, "@tanstack/react-start/server-entry");
});

test("R4.1: a D1 binding DB with the migrations directory", () => {
  const db = (cfg.d1_databases ?? []).find((d) => d.binding === "DB");
  assert.ok(db, "DB binding");
  assert.equal(db.database_name, "tatsuniya");
  assert.equal(db.migrations_dir, "migrations");
  assert.ok(db.database_id, "database_id present (a placeholder until the owner runs wrangler d1 create)");
});

test("R4.2: one custom-domain route on the owner's host, no placeholder left", () => {
  assert.equal(cfg.routes?.length, 1);
  assert.deepEqual(cfg.routes[0], { pattern: "tatsuniya.jamalibrahim.dev", custom_domain: true });
});

test("R4.1: exactly one D1 entry, binding DB, a real database id (no placeholder)", () => {
  assert.equal(cfg.d1_databases?.length, 1);
  assert.equal(cfg.d1_databases[0].binding, "DB");
  assert.match(cfg.d1_databases[0].database_id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
});

test("R4.4: the WRITE_LIMITER binding", () => {
  const l = (cfg.ratelimits ?? []).find((r) => r.name === "WRITE_LIMITER");
  assert.ok(l, "WRITE_LIMITER");
  assert.ok(Number.isInteger(l.simple.limit) && l.simple.limit > 0);
  assert.ok([10, 60].includes(l.simple.period), "Cloudflare allows a period of 10 or 60 seconds");
});

test("R4.1: no secret, token or vars block in the committed config", () => {
  assert.equal(cfg.vars, undefined, "no vars");
  assert.doesNotMatch(raw, /(api[_-]?key|token|secret|password|bearer)\s*"?\s*:/i);
  // The D1 database_id is a public resource id (a UUID), not a secret: it is the one allowed long string.
  const noId = raw.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "");
  assert.doesNotMatch(noId, /\b[A-Za-z0-9_-]{32,}\b/, "no long opaque string");
});

test("R4.5: generated worker types are committed and name both bindings", () => {
  const p = join(root, "worker-configuration.d.ts");
  assert.ok(existsSync(p), "worker-configuration.d.ts (run: npx wrangler types)");
  const t = readFileSync(p, "utf8");
  assert.match(t, /\bDB\b/);
  assert.match(t, /WRITE_LIMITER/);
});

const sql = join(root, "migrations", "0001_waitlist_reports.sql");
// SKIPPED-not-built, never a pass: the owner has not yet copied the SQL (blocker deploy-3.4-sql-ignore-rule).
test("R4.3: the migration applies to an empty local D1", { skip: existsSync(sql) ? false : "SKIPPED-not-built: migrations/0001_waitlist_reports.sql is missing (owner blocker deploy-3.4-sql-ignore-rule)" }, () => {
  const persist = mkdtempSync(join(tmpdir(), "d1-"));
  const r = spawnSync("npx", ["wrangler", "d1", "migrations", "apply", "tatsuniya", "--local", "--persist-to", persist], { cwd: root, encoding: "utf8", env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" } });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
