// 20 Nov 2026 trim of .kiro before the build starts: one narration skill instead of two, power skills generated from
// the repo skills, and a smaller always-on fright steering file. No network, no credits.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");

test("power skills are generated from .kiro/skills: sync --check passes, deploy and kiro-writeup stay out, tale-text-rules is power-only", () => {
  const r = spawnSync("node", ["scripts/sync-power-skills.mjs", "--check"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const power = readdirSync(join(ROOT, "powers/tatsuniya/skills")).sort();
  assert.ok(!power.includes("deploy") && !power.includes("kiro-writeup"));
  assert.ok(power.includes("tale-text-rules"));
  for (const s of power) if (s !== "tale-text-rules") assert.ok(existsSync(join(ROOT, ".kiro/skills", s, "SKILL.md")), `${s} has no repo source`);
});

test("sync-power-skills --check fails when a power copy drifts (proved on a temp copy)", () => {
  const r = spawnSync("node", ["scripts/sync-power-skills.mjs", "--check", "--self-test"], { cwd: ROOT, encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /self-test: drift detected/);
});

test("fright steering: the always-on file keeps the never-bend rules and drops the stale hook status; the table moves to an auto-loaded file", () => {
  const f = read(".kiro/steering/fright-and-safety.md");
  assert.ok(Buffer.byteLength(f) <= 3600, `fright-and-safety.md is ${Buffer.byteLength(f)} bytes (cap 3600)`);
  assert.doesNotMatch(f, /Hook status/);
  assert.doesNotMatch(f, /still enforce the OLD one-shock rule/);
  for (const s of ["Never autoplay sound", "Flash limit", "Always provide Gentle", "Reduced Motion is mandatory", "baby-witch-town", "dread-budget"]) {
    assert.ok(f.includes(s), `fright-and-safety.md lost: ${s}`);
  }
  const d = read(".kiro/steering/dread-budget.md");
  assert.match(d, /^---\ninclusion: fileMatch\n/);
  for (const s of ["peakThreshold", "maxPeaks", "maxTotalScore", "minRecoverySeconds", "Nightmare", "Sound first", "auta-dodo"]) {
    assert.ok(d.includes(s), `dread-budget.md lacks ${s}`);
  }
  assert.doesNotMatch(read("AGENTS.md"), /hooks enforce the old one-shock rule until/);
});

test("start-on-cloudflare loads for server and config files, not for every file under src", () => {
  const t = read(".kiro/steering/start-on-cloudflare.md");
  const m = /^fileMatchPattern:\s*(\[.*\])\s*$/m.exec(t);
  const pats = JSON.parse(m[1]);
  assert.ok(!pats.includes("src/**"));
  for (const must of ["wrangler.*", "vite.config.*", "package.json", "migrations/**", "src/server/**"]) assert.ok(pats.includes(must), `lacks ${must}`);
});
