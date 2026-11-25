// IFACE 8.1 (IFACE-R8.1; IFACE-P13). The `iface:hooks` block of docs/interfaces.md (section 10) against .kiro/hooks/*.json, the rule
// list in the block and the fixtures present per rule. READ ONLY: this file reads hook files, never writes one. Where the block and
// the files differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 8.1).
// This proves the files match the block. It does not prove Kiro fires a hook: only a line in .kiro/hooks/logs does.
// Run: node --test scripts/tests/hooks-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const HOOKS = ".kiro/hooks";
const block = parse(read("docs/interfaces.md")).blocks.get("hooks") ?? "";
const issues = read("docs/spec-issues.md");

const files = fs.readdirSync(path.join(root, HOOKS)).filter((f) => f.endsWith(".json")).sort();
const hooks = new Map(files.map((f) => [f.slice(0, -5), JSON.parse(read(`${HOOKS}/${f}`))]));
const fixtureDirs = fs.readdirSync(path.join(root, HOOKS, "fixtures")).filter((d) => fs.statSync(path.join(root, HOOKS, "fixtures", d)).isDirectory()).sort();

// The block's "Trigger names seen" line and its two rule lists.
const triggerLine = /Trigger names seen[^\n]*\n\s+([^\n]+)/.exec(block)?.[1] ?? "";
const BLOCK_TRIGGERS = triggerLine.split(",").map((s) => s.trim()).filter(Boolean);
const rulesText = /Rules \(each with fixtures[\s\S]*?\n(?=Process hooks)/.exec(block)?.[0] ?? "";
const BLOCK_RULES = rulesText.split(":").slice(1).join(":").split(",").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
const processText = /Process hooks: ([^\n]+)/.exec(block)?.[1] ?? "";
const WRITE_MATCHER = /Write matcher: ([^\n]+)/.exec(block)?.[1]?.trim() ?? "";
const SHELL_MATCHER = /Write\+shell matcher: ([^\n]+)/.exec(block)?.[1]?.trim() ?? "";
// "kind (TRIGGER)" pairs and the Stop group in the process line.
const BLOCK_PROCESS = [...processText.matchAll(/([a-z-]+(?: and [a-z-]+)*) \(([A-Za-z]+)\)/g)].flatMap((m) => m[1].split(" and ").map((n) => [n, m[2]]));

test("the block names the file shape, the trigger names, the matchers, the command, the exit codes and the log", () => {
  assert.match(block, /\{ "version": "v1", "hooks": \[ \{ "name": string, "trigger": Trigger, "matcher": string, "action": \{ "type": "command", "command": string \}, "timeout": integer \} \] \}/);
  assert.deepEqual(BLOCK_TRIGGERS, ["PreToolUse", "Stop", "SessionStart", "PostCompact", "PreTaskExec", "PostTaskExec", "PostFileSave", "PostFileCreate"]);
  assert.ok(WRITE_MATCHER.startsWith("write|fs_write|"));
  assert.match(block, /Write\+shell matcher: the write matcher plus \|shell\|execute_bash\|executeBash\|bash/);
  assert.match(block, /exit 0 allow; exit 2 block/);
  assert.match(block, /\.kiro\/hooks\/logs\/blocks\.jsonl/);
  assert.match(block, /HOOK_TEST=1/);
  assert.match(block, /node \.kiro\/hooks\/tests\/run\.mjs/);
});

test("every hook file has the block's shape: version v1, one or more hooks, a unique name that starts with the file name, an action and a trigger", () => {
  assert.ok(files.length > 0);
  const seen = new Set();
  for (const [name, h] of hooks) {
    assert.equal(h.version, "v1", name);
    assert.ok(Array.isArray(h.hooks) && h.hooks.length >= 1, name);
    for (const x of h.hooks) {
      assert.equal(typeof x.name, "string", name);
      assert.ok(x.name.startsWith(name), `${name}: hook name ${x.name} starts with the file name`);
      assert.ok(!seen.has(x.name), `${x.name} is unique`);
      seen.add(x.name);
      assert.ok(BLOCK_TRIGGERS.includes(x.trigger) || ["UserPromptSubmit", "PostToolUse", "AgentSpawn"].includes(x.trigger), `${name}: trigger ${x.trigger}`);
      if (x.action?.type === "command") {
        assert.equal(typeof x.action.command, "string", name);
        assert.ok(Number.isInteger(x.timeout) && x.timeout > 0, `${name} timeout`);
      } else {
        assert.equal(x.action?.type, "agent", `${name}: action type is command or agent`);
        assert.equal(typeof x.action.prompt, "string", name);
      }
    }
  }
});

test("DRIFT IFACE 8.1: the block's shape allows only a command action, but some hooks are agent reminders with a prompt and no timeout", () => {
  const agent = [...hooks].flatMap(([, h]) => h.hooks.filter((x) => x.action?.type === "agent").map((x) => x.name)).sort();
  assert.ok(agent.length >= 1, "at least one agent-type hook");
  assert.ok(agent.includes("pre-task-reminder"));
  for (const [, h] of hooks) for (const x of h.hooks) if (x.action.type === "agent") assert.ok(["PreTaskExec", "PostFileCreate", "UserPromptSubmit", "SessionStart", "AgentSpawn"].includes(x.trigger), x.name);
  assert.match(block, /"action": \{ "type": "command", "command": string \}/);
  assert.match(issues, /IFACE 8\.1 DRIFT/);
});

test("every command hook runs a script under .kiro/hooks/scripts that exists, rooted at the repository", () => {
  for (const [name, h] of hooks) for (const x of h.hooks.filter((y) => y.action.type === "command")) {
    assert.match(x.action.command, /git rev-parse --show-toplevel/, name);
    const m = /\.kiro\/hooks\/scripts\/([A-Za-z0-9-]+\.mjs)/.exec(x.action.command);
    assert.ok(m, `${name}: command names a hook script`);
    assert.ok(fs.existsSync(path.join(root, HOOKS, "scripts", m[1])), `${name}: ${m[1]} exists`);
  }
});

test("every PreToolUse hook fails closed (|| exit 2) with a timeout of at most 10 s; write guards cover every write tool name, no-secret-read covers the read and shell tools", () => {
  const writeTools = WRITE_MATCHER.split("|");
  const pre = [...hooks].flatMap(([n, h]) => h.hooks.filter((x) => x.trigger === "PreToolUse").map((x) => [n, x]));
  assert.ok(pre.length >= 10);
  for (const [n, x] of pre) {
    assert.match(x.action.command, /\|\| exit 2\s*$/, `${n} fails closed`);
    assert.ok(x.timeout <= 10, `${n} timeout ${x.timeout}`);
    const m = new Set(String(x.matcher ?? "").split("|"));
    const need = n === "no-secret-read" ? ["read", "fs_read", "read_file", "grep", "glob", "shell", "execute_bash", "bash"] : writeTools;
    for (const t of need) assert.ok(m.has(t) || m.has("*") || m.has(".*"), `${n} matcher covers ${t}`);
  }
});

test("protect-kiro and no-secret-read also match the shell tool names; the other write guards do not need to (the block's two matchers)", () => {
  for (const n of ["protect-kiro", "no-secret-read"]) {
    const m = new Set(String(hooks.get(n)?.hooks[0]?.matcher ?? "").split("|"));
    for (const t of ["shell", "execute_bash", "executeBash", "bash"]) assert.ok(m.has(t), `${n} matches ${t}`);
  }
  assert.ok(!String(hooks.get("guard-secrets")?.hooks[0]?.matcher).includes("bash"), "guard-secrets is a write-only guard");
});


test("every rule in the block's list that has a hook file has a violating and a compliant fixture directory with files", () => {
  const present = BLOCK_RULES.filter((r) => hooks.has(r));
  assert.ok(present.length >= 10, `rules present: ${present.join(", ")}`);
  for (const r of present) for (const kind of ["violating", "compliant"]) {
    const d = path.join(root, HOOKS, "fixtures", r, kind);
    assert.ok(fs.existsSync(d) && fs.readdirSync(d).length > 0, `${r}/${kind} has fixtures`);
  }
});

test("every fixture directory belongs to a hook file", () => {
  for (const d of fixtureDirs) assert.ok(hooks.has(d), `fixtures/${d} has a hook file`);
});

test("process hooks named in the block that exist use the trigger the block names", () => {
  const byName = new Map([...hooks].flatMap(([, h]) => h.hooks.map((x) => [x.name, x.trigger])));
  assert.deepEqual(BLOCK_PROCESS.map(([n]) => n).sort(), ["build-state-after-compaction", "build-state-on-start", "devlog-auto", "post-task-verify", "pre-task-reminder", "red-first-reminder", "session-log", "stop-gate"]);
  for (const [n, trigger] of BLOCK_PROCESS) assert.equal(byName.get(n), trigger, `${n} uses ${trigger}`);
});

test("hooks use none of the triggers the block lists as unverified; if one is added, spec-issues must name it", () => {
  const unverified = new Set(["PostToolUse", "UserPromptSubmit", "AgentSpawn"]);
  assert.match(block, /PostToolUse, UserPromptSubmit and AgentSpawn, listed by kiro-ready\.mjs, are unverified/);
  const used = [...new Set([...hooks].flatMap(([, h]) => h.hooks.map((x) => x.trigger)).filter((t) => unverified.has(t)))].sort();
  for (const t of used) assert.ok(issues.includes(`IFACE 8.1 DRIFT`) && issues.includes(t), `${t} (unverified) needs a DRIFT IFACE 8.1 entry`);
  assert.deepEqual(used, [], "no hook uses an unverified trigger today");
});

test("the block carries the honest limit and the stop-gate retry cap, and the test runner and manifest exist", () => {
  assert.match(block, /Stop gate: retry cap 3 per session/);
  assert.match(block, /Honest limit: the shell-text guard of protect-kiro can be bypassed/);
  for (const f of ["tests/run.mjs", "manifest.lock", "scripts/manifest.mjs"]) assert.ok(fs.existsSync(path.join(root, HOOKS, f)), f);
});

test("DRIFT IFACE 8.1: the block lists rules with no hook file, and hook files the block does not list", () => {
  const listed = new Set(BLOCK_RULES);
  const missing = [...listed].filter((r) => !hooks.has(r)).sort();
  const extra = [...hooks.keys()].filter((n) => !listed.has(n)).filter((n) => !/^(stop-gate|session-log|devlog-auto|pre-task-reminder|red-first-reminder|post-task-verify|build-state)$/.test(n)).sort();
  assert.deepEqual(missing, ["baby-witch-staging", "contract-ids"]);
  assert.deepEqual(extra, ["audio-label", "self-hosting", "session-rules"]);
  assert.match(issues, /IFACE 8\.1 DRIFT/);
});

test("DRIFT IFACE 8.1: build-state.json holds the two process hooks the block counts as separate hooks, in one file", () => {
  const names = (hooks.get("build-state")?.hooks ?? []).map((x) => x.name).sort();
  assert.deepEqual(names, ["build-state-after-compaction", "build-state-on-start"]);
  assert.ok(!hooks.has("build-state-on-start") && !hooks.has("build-state-after-compaction"), "no separate files today");
  assert.match(issues, /IFACE 8\.1 DRIFT/);
});

test("DRIFT IFACE 8.1: the block's two matchers fit neither no-secret-read (read and shell names) nor guard-secrets (write names, no shell names)", () => {
  const matcher = (n) => String(hooks.get(n)?.hooks[0]?.matcher ?? "");
  assert.ok(WRITE_MATCHER && SHELL_MATCHER, "the block names both matchers");
  assert.notEqual(matcher("no-secret-read"), WRITE_MATCHER);
  assert.notEqual(matcher("no-secret-read"), SHELL_MATCHER);
  assert.ok(matcher("no-secret-read").split("|").includes("read"), "no-secret-read matches read tools");
  assert.ok(!/shell|execute_bash|executeBash|bash/.test(matcher("guard-secrets")), "guard-secrets has no shell names");
  assert.match(issues, /IFACE 8\.1 DRIFT/);
});
