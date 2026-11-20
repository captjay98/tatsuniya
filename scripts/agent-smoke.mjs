#!/usr/bin/env node
// One-off smoke harness: starts every .kiro/agents/<name>.json once with
//   kiro-cli chat --no-interactive --agent <name> --trust-tools= "<no-op prompt>"
// and records pass/fail. It is a test harness, NOT the autopilot. It trusts no tool, so the
// agent cannot change anything. It spends a small amount of credits (one short turn per agent).
//
// Usage: node scripts/agent-smoke.mjs [--out docs/evidence/agents/smoke-run.txt] [--only a,b] [--timeout 180]
// Env:   KIRO_CLI=<path> to use another binary.
import { readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b\[[0-9;?]*[ -/]*[@-~]/g;

export const markerFor = (agent) => `SMOKE-OK ${agent}`;

export const listAgents = (dir = join(ROOT, ".kiro/agents")) =>
  readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, "")).sort();

export const buildPrompt = (agent) =>
  `Smoke test only. Do not use any tool. Do not read, write or change any file. ` +
  `Reply with exactly two lines and nothing else. Line 1: ${markerFor(agent)} ` +
  `Line 2: MODEL: followed by the model id you believe you are running on (or "unknown").`;

export const buildArgs = (agent, prompt) => ["chat", "--no-interactive", "--agent", agent, "--trust-tools=", prompt];

export const judge = (agent, { code, stdout, timedOut }) => {
  const text = (stdout ?? "").replace(ANSI, "");
  const model = (text.match(/MODEL:\s*(claude-(?:opus|sonnet|haiku)-\d+(?:\.\d+)?|auto|unknown)/i) ?? [])[1] ?? null;
  if (timedOut) return { pass: false, model, reason: "timeout" };
  if (code !== 0) return { pass: false, model, reason: `exit ${code}` };
  if (!text.includes(markerFor(agent))) return { pass: false, model, reason: "marker missing in output" };
  return { pass: true, model, reason: "ok" };
};

export const runAgent = (agent, { bin = process.env.KIRO_CLI || "kiro-cli", timeoutMs = 180000, cwd = ROOT } = {}) =>
  new Promise((done) => {
    const t0 = Date.now();
    const child = spawn(bin, buildArgs(agent, buildPrompt(agent)), { cwd, stdio: ["ignore", "pipe", "pipe"], detached: true });
    let stdout = "";
    let stderr = "";
    let finished = false;
    const finish = (code, timedOut) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      const j = judge(agent, { code, stdout, timedOut });
      done({ agent, code, ...j, seconds: +((Date.now() - t0) / 1000).toFixed(1), stdout: stdout.replace(ANSI, ""), stderr: stderr.replace(ANSI, "").slice(-2000) });
    };
    const timer = setTimeout(() => {
      try { process.kill(-child.pid, "SIGKILL"); } catch { child.kill("SIGKILL"); }
      finish(null, true);
    }, timeoutMs);
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("error", (e) => { stderr += String(e); finish(127, false); });
    child.on("close", (code) => finish(code, false));
  });

export const runAll = async (agents, opts = {}) => {
  const out = [];
  for (const a of agents) out.push(await runAgent(a, opts)); // sequential: no rate-limit surprises
  return out;
};

export const renderTable = (rs) => {
  const w = Math.max(5, ...rs.map((r) => r.agent.length));
  const rows = rs.map((r) => `${r.agent.padEnd(w)} | ${r.pass ? "PASS" : "FAIL"} | ${(r.model ?? "-").padEnd(18)} | ${String(r.seconds).padStart(6)} s | ${r.reason}`);
  const n = rs.filter((r) => r.pass).length;
  return [`${"agent".padEnd(w)} | verdict | model it reported | time | reason`, ...rows, `${n} of ${rs.length} passed`].join("\n");
};

const main = async () => {
  const argv = process.argv.slice(2);
  const get = (k, d) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : d);
  const only = get("--only", null);
  const agents = only ? only.split(",") : listAgents();
  const out = resolve(ROOT, get("--out", "docs/evidence/agents/smoke-run.txt"));
  const timeoutMs = Number(get("--timeout", "180")) * 1000;
  const started = new Date().toISOString();
  const rs = await runAll(agents, { timeoutMs });
  const body = [
    `agent smoke run, ${started}`,
    `command per agent: kiro-cli chat --no-interactive --agent <name> --trust-tools= "<no-op prompt>"`,
    "",
    renderTable(rs),
    "",
    ...rs.flatMap((r) => [`--- ${r.agent} (exit ${r.code}) ---`, r.stdout.trim().slice(0, 3000), r.stderr.trim() ? `[stderr tail]\n${r.stderr.trim()}` : ""]),
  ].join("\n");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, body + "\n");
  console.log(renderTable(rs));
  console.log(`written: ${out}`);
  process.exit(rs.every((r) => r.pass) ? 0 : 1);
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
