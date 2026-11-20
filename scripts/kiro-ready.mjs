#!/usr/bin/env node
// Readiness gate for the Tatsuniya .kiro. "Good to go" means this exits 0.
//   node scripts/kiro-ready.mjs            static + behavioural checks (free)
//   node scripts/kiro-ready.mjs --live     also loads every agent on V3 and runs the smoke script (spends Kiro credits)
//   node scripts/kiro-ready.mjs --strict   PLANNED and MANUAL items also fail
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const live = process.argv.includes("--live");
const strict = process.argv.includes("--strict");

// Tool names observed in real V3 sessions (see the probe run of 15 Nov 2026).
const WRITE_TOOLS = ["fs_write", "fs_append", "str_replace"];
// Every write tool name the hooks must match (docs/hook-patches.md patch 2), and the other tool families.
const ALL_WRITE_TOOLS = ["write", "fs_write", "fsWrite", "create_file", "str_replace", "strReplace", "fs_append", "fsAppend", "edit_file", "apply_patch"];
const SHELL_TOOLS = ["shell", "execute_bash", "executeBash", "bash"];
const READ_TOOLS = ["read", "fs_read", "fsRead", "read_file", "readFile", "grep", "glob"];
// Guards whose fixtures are not "write this file" fixtures (shell commands, read tools, tick state): their
// behaviour is proved by .kiro/hooks/tests/run.mjs, which this script runs below.
const COVERED_BY_RUNNER = new Set(["protect-kiro", "tick-gate", "no-secret-read"]);
// Guards that apply to every path, so "an unrelated file is allowed" does not apply.
const UNIVERSAL_GUARDS = new Set(["guard-secrets"]);
const INCLUSION = ["always", "fileMatch", "manual", "auto"];
// Trigger names verified 2026-11-16: see docs/hook-patches.md (kiro-cli 3.4.0 binary strings + hook definitions from earlier projects).
const TRIGGERS = ["PreToolUse", "PostToolUse", "Stop", "SessionStart", "PostCompact", "PreTaskExec", "PostTaskExec", "PostFileSave", "PostFileCreate", "UserPromptSubmit", "AgentSpawn"];
// Files that implementation tasks are expected to create. They are reported, not failed.
const PLANNED = ["scripts/verify-tales.mjs", "scripts/bundle-budget.mjs", "corpus/clean", "corpus/proofread", "docs/narration", "art/briefs", "docs/ui/shots", "docs/evidence/ui", "scripts/copy-lint.mjs", "docs/ui/marketing", "src/", "public/sw.js", "public/data/tales", "public/audio", "scripts/verify-interfaces.mjs", "scripts/compile-tales.mjs", "scripts/check-pins.mjs", "scripts/check-headers.mjs", "scripts/smoke-url.mjs", "scripts/gate.mjs", "scripts/judge-facts.mjs", "bin/deploy", "docs/deploy-log.md", "docs/review-packs", "docs/gate-last-run.json", "docs/kiro-writeup.md"];

const rows = [];
const add = (area, name, status, detail = "") => rows.push({ area, name, status, detail });
const abs = (p) => path.join(root, p);
const exists = (p) => fs.existsSync(abs(p));
const read = (p) => fs.readFileSync(abs(p), "utf8");
const list = (d, f = () => true) => (exists(d) ? fs.readdirSync(abs(d)).filter(f).sort() : []);
const isPlanned = (p) => PLANNED.some((x) => p === x || p.startsWith(x + "/") || p.startsWith(x));

function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fm = {};
  for (const line of m[1].split("\n")) {
    const k = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (k) fm[k[1]] = k[2];
  }
  return fm;
}
const kiro = (args, timeout = 60000) => spawnSync("kiro-cli", args, { encoding: "utf8", timeout });
const hasKiro = spawnSync("kiro-cli", ["--version"], { encoding: "utf8" }).status === 0;

// ---------------------------------------------------------------- agents
for (const f of list(".kiro/agents", (n) => n.endsWith(".json"))) {
  const p = `.kiro/agents/${f}`;
  let a;
  try { a = JSON.parse(read(p)); } catch { add("agents", f, "FAIL", "invalid JSON"); continue; }
  const probs = [];
  if (a.name !== f.replace(/\.json$/, "")) probs.push("name differs from file name");
  if (!a.description) probs.push("no description");
  if (!a.prompt || a.prompt.length < 200) probs.push("prompt missing or very short");
  if (!Array.isArray(a.tools) || a.tools.length === 0) probs.push("tools missing");
  for (const r of a.resources ?? []) {
    const m = r.match(/^(file|skill):\/\/(.+)$/);
    if (!m) { probs.push(`bad resource ${r}`); continue; }
    const prefix = m[2].split("*")[0];
    const target = m[2].includes("*") ? (prefix.endsWith("/") ? prefix : path.dirname(prefix)) : prefix;
    if (!exists(target.replace(/\/$/, ""))) probs.push(`resource not found: ${r}`);
  }
  for (const rule of a.permissions?.rules ?? []) {
    if (!rule.capability || !Array.isArray(rule.match) || !["allow", "deny"].includes(rule.effect)) probs.push("malformed permission rule");
  }
  if (hasKiro) {
    const v = kiro(["agent", "validate", "--path", p]);
    const out = ((v.stdout || "") + (v.stderr || "")).replace(/\x1b\[[0-9;]*m/g, "").trim();
    if (v.status !== 0 || out) probs.push(`kiro-cli validate: ${out.slice(0, 100)}`);
  }
  add("agents", f, probs.length ? "FAIL" : "PASS", probs.join("; "));
}

// ---------------------------------------------------------------- steering
const steeringTexts = {};
for (const f of list(".kiro/steering", (n) => n.endsWith(".md"))) {
  const p = `.kiro/steering/${f}`;
  const t = read(p);
  steeringTexts[f] = t;
  const fm = frontMatter(t);
  const probs = [];
  if (!fm) probs.push("no front matter (defaults to always; set it on purpose)");
  else {
    if (!INCLUSION.includes(fm.inclusion)) probs.push(`inclusion is "${fm.inclusion}"`);
    if (fm.inclusion === "fileMatch" && !fm.fileMatchPattern) probs.push("fileMatch without fileMatchPattern");
    if (fm.inclusion === "auto" && !(fm.name && fm.description)) probs.push("auto without name and description");
  }
  for (const m of t.matchAll(/#\[\[file:([^\]:]+)(?::[^\]]*)?\]\]/g)) if (!exists(m[1])) probs.push(`reference not found: ${m[1]}`);
  add("steering", f, probs.length ? "FAIL" : "PASS", probs.join("; "));
}

// ---------------------------------------------------------------- skills
for (const d of list(".kiro/skills", (n) => fs.statSync(abs(`.kiro/skills/${n}`)).isDirectory())) {
  const p = `.kiro/skills/${d}/SKILL.md`;
  if (!exists(p)) { add("skills", d, "FAIL", "no SKILL.md"); continue; }
  const fm = frontMatter(read(p));
  const probs = [];
  if (!fm) probs.push("no front matter");
  else { if (fm.name !== d) probs.push("name differs from folder"); if (!fm.description) probs.push("no description"); }
  add("skills", d, probs.length ? "FAIL" : "PASS", probs.join("; "));
}

// ---------------------------------------------------------------- mcp
if (exists(".kiro/settings/mcp.json")) {
  try {
    const m = JSON.parse(read(".kiro/settings/mcp.json"));
    for (const [name, s] of Object.entries(m.mcpServers ?? {})) {
      const state = s.disabled ? "disabled" : "enabled";
      if (s.url) {
        // A hosted server has no version to pin. Require https, no literal secret in headers, an empty autoApprove.
        const hdr = Object.values(s.headers ?? {}).some((v) => !/\$\{[A-Z0-9_]+\}/.test(String(v)));
        const ok = /^https:\/\//.test(s.url) && !hdr && (s.autoApprove ?? []).length === 0;
        add("mcp", name, ok ? "PASS" : "FAIL", ok ? `${state}; hosted, not pinnable (.kiro/steering/mcp-and-tools.md)` : "remote server needs https, ${ENV}-only headers and an empty autoApprove");
        continue;
      }
      if (!["npx", "uvx", "bunx", "pipx"].includes(s.command)) {
        add("mcp", name, "MANUAL", `${state}; local binary "${s.command}", its version is the installed one (.kiro/steering/mcp-and-tools.md)`);
        continue;
      }
      const last = (s.args ?? []).filter((x) => !x.startsWith("-")).pop() ?? "";
      const pinned = /@\d+\.\d+\.\d+/.test(last);
      add("mcp", name, pinned ? "PASS" : "FAIL", pinned ? state : `version not pinned: ${last}`);
    }
  } catch { add("mcp", "mcp.json", "FAIL", "invalid JSON"); }
} else add("mcp", "mcp.json", "FAIL", "missing");

// ---------------------------------------------------------------- referenced paths
{
  const files = [...list(".kiro/agents").map((f) => `.kiro/agents/${f}`), ...list(".kiro/steering").map((f) => `.kiro/steering/${f}`),
    ...list(".kiro/skills").map((d) => `.kiro/skills/${d}/SKILL.md`).filter(exists)];
  const refs = new Map();
  for (const f of files) for (const m of read(f).matchAll(/`((?:scripts|corpus|contract|docs|mocks|src|art|public)\/[^`\s<>*]+)`/g)) refs.set(m[1].replace(/[.,;:]+$/, ""), f);
  let missing = 0, planned = 0;
  for (const [p, f] of refs) {
    if (exists(p)) continue;
    if (isPlanned(p)) { planned++; add("references", p, "PLANNED", `named in ${f}; an implementation task creates it`); }
    else { missing++; add("references", p, "FAIL", `named in ${f} but does not exist`); }
  }
  add("references", `${refs.size} paths named`, missing ? "FAIL" : "PASS", `${missing} missing, ${planned} planned`);
}

// ---------------------------------------------------------------- stage contract
if (exists("contract/stage-contract.json") && exists("mocks/theater/index.html")) {
  const c = JSON.parse(read("contract/stage-contract.json"));
  const html = read("mocks/theater/index.html");
  const css = read("mocks/theater/motion-theater.css");
  const have = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  // An id may be absent only if an approved amendment retires it.
  const retired = new Set((c.amendments ?? []).filter((a) => a.approvedBy).flatMap((a) => a.retiredIds ?? []));
  const gone = c.ids.filter((i) => !have.has(i) && !retired.has(i));
  add("contract", "locked ids present in the reader", gone.length ? "FAIL" : "PASS", gone.length ? `missing: ${gone.slice(0, 6).join(", ")}${gone.length > 6 ? "..." : ""}` : `${c.ids.length} ids (${retired.size} retired by amendment)`);
  const bad = c.tokens.filter((t) => (css.match(new RegExp(`${t}\\s*:`, "g")) ?? []).length !== 1);
  add("contract", "tokens declared exactly once", bad.length ? "FAIL" : "PASS", bad.join(", "));
}

// ---------------------------------------------------------------- hooks: static
const hookFiles = list(".kiro/hooks", (n) => n.endsWith(".json"));
const guards = [];
for (const f of hookFiles) {
  let h;
  try { h = JSON.parse(read(`.kiro/hooks/${f}`)); } catch { add("hooks", f, "FAIL", "invalid JSON"); continue; }
  const probs = [];
  if (h.version !== "v1") probs.push('version is not "v1"');
  for (const hook of h.hooks ?? []) {
    if (!TRIGGERS.includes(hook.trigger)) probs.push(`unknown trigger ${hook.trigger}`);
    // PreToolUse guards and Stop/PostTaskExec/SessionStart scripts are commands; reminders are agent hooks with a prompt.
    if (hook.action?.type === "agent") {
      if (hook.trigger === "PreToolUse") probs.push("a PreToolUse guard must be a command (an agent hook cannot block)");
      if (typeof hook.action.prompt !== "string" || hook.action.prompt.length < 40) probs.push("agent hook has no prompt");
    } else if (hook.action?.type !== "command") probs.push("action is neither a command nor an agent hook");
    const cmd = hook.action?.command ?? "";
    const script = cmd.match(/\.kiro\/hooks\/scripts\/[\w.-]+/)?.[0];
    if (hook.action?.type !== "agent" && (!script || !exists(script))) probs.push("script missing");
    if (hook.trigger === "PreToolUse") {
      if (!/\|\|\s*exit 2/.test(cmd)) probs.push("command does not fail closed (|| exit 2)");
      if (!(hook.timeout <= 10)) probs.push("timeout over 10 s or unset");
      const re = new RegExp(`^(?:${hook.matcher ?? ".*"})$`);
      const stem0 = f.replace(/\.json$/, "");
      const need = stem0 === "no-secret-read" ? [...READ_TOOLS, ...SHELL_TOOLS] : stem0 === "protect-kiro" ? [...ALL_WRITE_TOOLS, ...SHELL_TOOLS] : ALL_WRITE_TOOLS;
      const missed = need.filter((t) => !re.test(t));
      if (missed.length) probs.push(`matcher does not match ${missed.join(", ")}: those calls bypass this guard`);
      if (!/git rev-parse --show-toplevel/.test(cmd)) probs.push("command does not run from the git root");
      if (!COVERED_BY_RUNNER.has(stem0)) guards.push({ file: f, stem: stem0, command: cmd });
      else add(`behaviour:${stem0}`, "fixtures run by tests/run.mjs (above)", "PASS", "shell, read or tick-state fixtures");
    }
  }
  add("hooks", f, probs.length ? "FAIL" : "PASS", probs.join("; "));
}

// ---------------------------------------------------------------- hooks: own test suite
if (exists(".kiro/hooks/tests/run.mjs")) {
  const r = spawnSync(process.execPath, [abs(".kiro/hooks/tests/run.mjs")], { cwd: root, encoding: "utf8" });
  add("hooks", "tests/run.mjs", r.status === 0 ? "PASS" : "FAIL", r.status === 0 ? "" : (r.stdout + r.stderr).split("\n").filter((l) => /FAIL/.test(l)).slice(0, 3).join(" | "));
} else add("hooks", "tests/run.mjs", "FAIL", "missing");

// ---------------------------------------------------------------- hooks: behaviour with real V3 payload shapes
const fixtureTarget = (text) => text.match(/@target\s+(\S+)/)?.[1] ?? null;
const targetFor = (ext) => ({ ".json": "mocks/theater/data/tales/zz-ready.json", ".css": "mocks/theater/zz-ready.css", ".js": "mocks/theater/zz-ready.js" })[ext] ?? "mocks/theater/zz-ready.txt";
function editPayload(a, b) { // a str_replace turning a into b
  if (a === b) return null;
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  for (let ctx = 0; ctx <= 96; ctx += 8) {
    const start = Math.max(0, p - ctx);
    const oldStr = a.slice(start, a.length - s), newStr = b.slice(start, b.length - s);
    if (oldStr.length && a.split(oldStr).length === 2) return { oldStr, newStr };
  }
  return null;
}
if (guards.length) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "kiro-ready-"));
  for (const d of [".kiro/hooks", "mocks", "scripts", "contract", "corpus"]) if (exists(d)) fs.cpSync(abs(d), path.join(tmp, d), { recursive: true });
  const logFile = path.join(tmp, ".kiro/hooks/logs/blocks.jsonl");
  let extraEnv = {};
  const run = (command, payload) => {
    const r = spawnSync("sh", ["-c", command], { cwd: tmp, env: { ...process.env, ...extraEnv }, input: JSON.stringify({ hook_event_name: "PreToolUse", session_id: "ready", cwd: tmp, ...payload }), encoding: "utf8" });
    return { code: r.status, err: (r.stderr || "").trim().slice(0, 110) };
  };
  const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), text); };
  const drop = (rel) => fs.rmSync(path.join(tmp, rel), { force: true });
  for (const g of guards) {
    const fx = (k) => list(`.kiro/hooks/fixtures/${g.stem}/${k}`).map((n) => ({ n, t: read(`.kiro/hooks/fixtures/${g.stem}/${k}/${n}`) }));
    const bad = fx("violating"), good = fx("compliant");
    if (!bad.length || !good.length) { add(`behaviour:${g.stem}`, "fixtures", "FAIL", "needs one violating and one compliant fixture"); continue; }
    const check = (name, expectBlock, got) => {
      const ok = expectBlock ? got.code === 2 : got.code === 0;
      add(`behaviour:${g.stem}`, name, ok ? "PASS" : "FAIL", ok ? "" : `exit ${got.code}, expected ${expectBlock ? "2 (block)" : "0 (allow)"} ${got.err}`);
    };
    const V = bad[0], C = good[0];
    const T = fixtureTarget(V.t) ?? targetFor(path.extname(V.n));
    extraEnv = {};
    if (exists(`.kiro/hooks/fixtures/${g.stem}/env.json`)) {
      for (const [k, val] of Object.entries(JSON.parse(read(`.kiro/hooks/fixtures/${g.stem}/env.json`)))) extraEnv[k] = String(val).replace("@root", tmp);
    }
    const abT = path.join(tmp, T);
    fs.rmSync(logFile, { force: true });
    check("create violating -> blocked", true, run(g.command, { tool_name: "fs_write", tool_input: { path: abT, text: V.t } }));
    const logged = fs.existsSync(logFile) && fs.readFileSync(logFile, "utf8").includes(`"hook":"${g.stem}"`);
    add(`behaviour:${g.stem}`, "block is logged to blocks.jsonl", logged ? "PASS" : "FAIL", logged ? "" : "no line in .kiro/hooks/logs/blocks.jsonl");
    check("create compliant -> allowed", false, run(g.command, { tool_name: "fs_write", tool_input: { path: abT, text: C.t } }));
    const e1 = editPayload(C.t, V.t);
    if (e1) { put(T, C.t); check("edit compliant->violating -> blocked", true, run(g.command, { tool_name: "str_replace", tool_input: { path: abT, ...e1, replace_all: false } })); drop(T); }
    const e2 = editPayload(V.t, C.t);
    if (e2) { put(T, V.t); check("edit that fixes a violation -> allowed", false, run(g.command, { tool_name: "str_replace", tool_input: { path: abT, ...e2, replace_all: false } })); drop(T); }
    if (V.t.startsWith(C.t) && V.t.length > C.t.length) { put(T, C.t); check("append violating fragment -> blocked", true, run(g.command, { tool_name: "fs_append", tool_input: { path: abT, text: V.t.slice(C.t.length) } })); drop(T); }
    if (g.stem === "reduced-motion-fallback") {
      put(T, C.t);
      const frag = "\n#btn-play { animation: zz-pulse 1.2s ease-in-out infinite; }\n@keyframes zz-pulse { 50% { transform: scale(1.1); } }\n";
      check("append animation with no reduced-motion override -> blocked", true, run(g.command, { tool_name: "fs_append", tool_input: { path: abT, text: frag } }));
      drop(T);
    }
    if (g.stem === "fright-budget") {
      // The shape of a real agent edit: a minimal snippet with no surrounding context (seen in a live V3 run, 15 Nov).
      const real = "mocks/theater/data/tales/86-auta-da-dodo.json";
      if (exists(real) && read(real).split('"once": true').length === 2) {
        check("minimal edit of the real tale (shock once true -> false) -> blocked", true, run(g.command, { tool_name: "str_replace", tool_input: { path: path.join(tmp, real), oldStr: '"once": true', newStr: '"once": false', replace_all: false } }));
      }
    }
    if (!UNIVERSAL_GUARDS.has(g.stem)) check("unrelated file -> allowed", false, run(g.command, { tool_name: "fs_write", tool_input: { path: path.join(tmp, "docs/zz-ready.md"), text: V.t } }));
    check("unrecognisable payload -> blocked (fail closed)", true, run(g.command, { tool_name: "fs_write", tool_input: { weird: 1 } }));
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------------------------------------------------------------- repo hygiene
{
  const ig = spawnSync("git", ["check-ignore", "-v", ".kiro/steering/product-and-scope.md", "contract/stage-contract.json", ".kiro/hooks/logs/blocks.jsonl"], { cwd: root, encoding: "utf8" });
  add("repo", ".kiro, contract and block log are not gitignored", ig.stdout.trim() ? "FAIL" : "PASS", ig.stdout.trim().slice(0, 100));
  add("repo", "LICENSE present", exists("LICENSE") ? "PASS" : "FAIL");
  add("repo", "docs/kiro-usage-log.md present", exists("docs/kiro-usage-log.md") ? "PASS" : "FAIL");
  const secrets = spawnSync("grep", ["-rEl", "--exclude-dir=fixtures", "(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY)", ".kiro", "docs", "scripts", "contract"], { cwd: root, encoding: "utf8" });
  add("repo", "no key-like strings in .kiro (fixtures excluded: they hold fake keys on purpose), docs, scripts", secrets.stdout.trim() ? "FAIL" : "PASS", secrets.stdout.trim().slice(0, 100));
}

// ---------------------------------------------------------------- consistency with decisions
{
  const pipeline = steeringTexts["tale-pipeline.md"] ?? "";
  const orth = steeringTexts["orthography-and-provenance.md"] ?? "";
  const awaiting = /awaiting Jamal's confirmation/.test(pipeline);
  add("decisions", "one-transcript version confirmed", awaiting ? "MANUAL" : "PASS", awaiting ? "tale-pipeline.md still says it awaits confirmation" : "");
  const dual = /Modern Kano Boko|beat\.ha\b|b\.ha\b|review\.needsNativeReview|alongside the verbatim/.test(orth);
  // Decision (Jamal, 2026-11-15 20:00): two Hausa texts, modern Boko `ha` first and the proofread print beside it.
  add("decisions", "steering describes the two-text model", dual ? "PASS" : "FAIL", dual ? "" : "orthography-and-provenance.md does not describe beat.ha (modern Boko) + colonial1913 (print)");
  const oneText = Object.entries(steeringTexts).filter(([, t]) => /no modernised text|one Hausa text only|not a second Hausa text|never a second Hausa text/i.test(t)).map(([n]) => n);
  add("decisions", "no steering file still says one Hausa text", oneText.length ? "FAIL" : "PASS", oneText.join(", "));
  const amendments = exists("contract/stage-contract.json") ? (JSON.parse(read("contract/stage-contract.json")).amendments ?? []) : [];
  const approved = [...amendments].reverse().find((a) => a.approvedBy && (a.restoredIds ?? []).includes("sub-boko"));
  add("decisions", "contract amendment restoring the dual-text ids approved", approved ? "PASS" : "MANUAL", approved ? `approved by ${approved.approvedBy} on ${approved.date}` : "Jamal approves, then record it in the contract's amendments");
  const narrDecision = exists("docs/decisions.md") ? read("docs/decisions.md") : "";
  const narrNamed = /^## D26\b/m.test(narrDecision) && /Gemini 3\.8 Flash TTS is the default synthetic narrator/.test(narrDecision) && /Hausa reviewer: Jamal/.test(narrDecision);
  add("decisions", "Hausa narrator and native reviewer named", narrNamed ? "PASS" : "MANUAL", narrNamed ? "docs/decisions.md D26: Gemini narrator, Jamal reviewer" : "the owner names them in docs/decisions.md (D26), needed before audio or 'complete'");
}

// ---------------------------------------------------------------- live (spends credits)
if (live) {
  if (!hasKiro) add("live", "kiro-cli", "FAIL", "not found");
  else {
    for (const f of list(".kiro/agents", (n) => n.endsWith(".json"))) {
      const name = f.replace(/\.json$/, "");
      const r = kiro(["chat", "--v3", "--no-interactive", "--trust-all-tools", "--agent", name, "Reply with the single word READY and nothing else."], 180000);
      const out = ((r.stdout || "") + (r.stderr || "")).replace(/\x1b\[[0-9;]*m/g, "");
      add("live", `${name} loads on V3`, /READY/.test(out) ? "PASS" : "FAIL", /READY/.test(out) ? "" : out.split("\n").filter((l) => l && !l.startsWith("[INFO]")).slice(-2).join(" | ").slice(0, 120));
    }
    if (exists("scripts/kiro-hook-smoke.sh")) {
      const r = spawnSync("bash", [abs("scripts/kiro-hook-smoke.sh")], { cwd: root, encoding: "utf8", timeout: 900000 });
      add("live", "kiro-hook-smoke.sh", r.status === 0 ? "PASS" : "FAIL", r.status === 0 ? "" : (r.stdout || "").split("\n").filter((l) => /FAIL/.test(l)).slice(0, 3).join(" | "));
    }
  }
} else add("live", "agent loads on V3 and smoke script", "MANUAL", "run with --live (spends credits)");

// ---------------------------------------------------------------- report
const order = { FAIL: 0, MANUAL: 1, PLANNED: 2, PASS: 3 };
const count = (s) => rows.filter((r) => r.status === s).length;
const areas = [...new Set(rows.map((r) => r.area))];
for (const a of areas) {
  const rs = rows.filter((r) => r.area === a);
  console.log(`\n== ${a}  (${rs.filter((r) => r.status === "PASS").length}/${rs.length} pass)`);
  for (const r of rs.sort((x, y) => order[x.status] - order[y.status])) {
    if (r.status === "PASS" && rs.length > 14) continue; // keep long lists readable; failures always show
    console.log(`  ${r.status.padEnd(7)} ${r.name}${r.detail ? "  -- " + r.detail : ""}`);
  }
}
const fails = count("FAIL"), manual = count("MANUAL"), planned = count("PLANNED");
console.log(`\nPASS ${count("PASS")}   FAIL ${fails}   MANUAL ${manual}   PLANNED ${planned}`);
console.log(fails === 0 && (!strict || (manual === 0 && planned === 0)) ? "READY" : "NOT READY");
process.exit(fails + (strict ? manual + planned : 0) ? 1 : 0);
