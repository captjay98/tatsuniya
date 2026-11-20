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

test("narration: spitch-narration is merged into synthetic-narration, in the repo and in the power", () => {
  assert.equal(existsSync(join(ROOT, ".kiro/skills/spitch-narration")), false);
  assert.equal(existsSync(join(ROOT, "powers/tatsuniya/skills/spitch-narration")), false);
  assert.ok(existsSync(join(ROOT, ".kiro/skills/synthetic-narration/SKILL.md")));
  assert.ok(existsSync(join(ROOT, "powers/tatsuniya/skills/synthetic-narration/SKILL.md")));
  const s = read(".kiro/skills/synthetic-narration/SKILL.md");
  assert.match(s, /scripts\/narrate\.mjs/);
  assert.match(s, /\.spitch\.opus/, "records what the script writes today");
  assert.match(s, /config\/voices\.json/, "records the target");
  assert.match(s, /TATSU-SI-61/, "points at the spec issue for the code and docs gap");
});

test("narration: no live file still points at the removed spitch-narration skill", () => {
  const files = [".kiro/agents/narration-pipeline.json", ".kiro/skills/new-tale/SKILL.md", "powers/tatsuniya/skills/new-tale/SKILL.md",
    "powers/tatsuniya/README.md", ".kiro/README.md", ".kiro/workflows/narrate-a-tale.workflow.json"];
  for (const f of files) assert.doesNotMatch(read(f), /spitch-narration/, `${f} still names spitch-narration`);
  assert.match(read("docs/spec-issues.md"), /## TATSU-SI-61/);
});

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

test("host is Cloudflare (D12): no start-on-aws steering, no aws-docs or semgrep MCP entry, no live file points at them", () => {
  assert.equal(existsSync(join(ROOT, ".kiro/steering/start-on-aws.md")), false);
  const mcp = JSON.parse(read(".kiro/settings/mcp.json"));
  assert.deepEqual(Object.keys(mcp.mcpServers).sort(), ["cloudflare-docs", "context7", "playwright"]);
  for (const k of Object.values(mcp.mcpServers)) assert.deepEqual(k.autoApprove, [], "autoApprove stays empty");
  for (const f of [".kiro/workflows/deploy-and-verify.workflow.json", ".kiro/skills/deploy/SKILL.md", ".kiro/steering/framework-pins.md",
    ".kiro/specs/deploy/requirements.md", ".kiro/README.md"]) {
    assert.doesNotMatch(read(f), /start-on-aws|aws-docs|semgrep/, `${f} still names the AWS steering or a removed server`);
  }
});

test("start-on-cloudflare loads for server and config files, not for every file under src", () => {
  const t = read(".kiro/steering/start-on-cloudflare.md");
  const m = /^fileMatchPattern:\s*(\[.*\])\s*$/m.exec(t);
  const pats = JSON.parse(m[1]);
  assert.ok(!pats.includes("src/**"));
  for (const must of ["wrangler.*", "vite.config.*", "package.json", "migrations/**", "src/server/**"]) assert.ok(pats.includes(must), `lacks ${must}`);
});
