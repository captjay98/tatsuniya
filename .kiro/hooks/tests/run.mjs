import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Hook test suite for Tatsuniya (node .kiro/hooks/tests/run.mjs). One runner for every rule.
 *
 * - Every PreToolUse guard runs against its violating and compliant fixtures (fixtures/<hook>/violating|compliant)
 *   in 8 payload shapes Kiro sends, is fed malformed/empty/multi-file payloads (fail closed), and is run through
 *   /bin/sh exactly as the hook JSON does (also with node missing).
 * - Every hook JSON is checked: valid trigger, matcher covers every write tool name (and the shell tools for the
 *   shell guards), PreToolUse hooks fail closed and have a timeout of at most 10 s.
 * - The process hooks (stop-gate, session-log, devlog-auto, post-task-verify, tick-gate, protect-kiro manifest) are
 *   exercised through their own entry points with temp state, never the real logs.
 * HOOK_TEST=1 is set for every child process: nothing is written to .kiro/hooks/logs except in the one test
 * that asserts the block log, which runs in a temp working directory.
 * This suite proves the scripts behave. It does NOT prove Kiro fires them: see docs/hook-patches.md.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../../..");
process.chdir(root);

const WRITE_TOOLS = ["write", "fs_write", "fsWrite", "create_file", "str_replace", "strReplace", "fs_append", "fsAppend", "edit_file", "apply_patch"];
const SHELL_TOOLS = ["shell", "execute_bash", "executeBash", "bash"];
const READ_TOOLS = ["read", "fs_read", "fsRead", "read_file", "readFile", "grep", "glob"];

const TREE_GUARDS = ["fright-budget", "silence-check", "reduced-motion-fallback", "provenance-lock", "audio-label", "no-ai-plot-text", "no-external-requests", "self-hosting", "bundle-budget", "a11y-min-target", "guard-secrets"];
const WRITE_HOOKS = [...TREE_GUARDS, "protect-kiro", "tick-gate"];
const UNIVERSAL = new Set(["guard-secrets", "protect-kiro"]); // in scope for every path
const PROCESS_JSON = ["stop-gate", "session-log", "devlog-auto", "post-task-verify", "pre-task-reminder", "red-first-reminder", "session-rules", "build-state"];
const TRIGGERS = ["PreToolUse", "PostToolUse", "Stop", "SessionStart", "PostCompact", "PreTaskExec", "PostTaskExec", "PostFileSave", "PostFileCreate", "UserPromptSubmit", "AgentSpawn"];

function runProc(cmd, args, stdin = "", opts = {}) {
  const env = { ...process.env, HOOK_TEST: "1", ...(opts.env || {}) };
  if (opts.path) env.PATH = opts.path;
  const res = spawnSync(cmd, args, { input: stdin, encoding: "utf8", env, cwd: opts.cwd || root });
  return [res.status ?? 1, res.stdout || "", res.stderr || ""];
}
const runHook = (hook, stdin, opts) => runProc(process.execPath, [`.kiro/hooks/scripts/${hook}.mjs`], stdin, opts);
const runShell = (command, stdin, opts) => runProc("/bin/sh", ["-c", command], stdin, opts);

let failures = 0;
let total = 0;
function check(label, ok, detail = "") {
  total++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok || !detail ? "" : `  -> ${detail}`}`);
  if (!ok) failures++;
}

/** Extra environment a rule's fixtures need (fixtures/<hook>/env.json, "@root" = repo root). */
function fixtureEnv(hook) {
  const f = path.join(root, ".kiro/hooks/fixtures", hook, "env.json");
  if (!fs.existsSync(f)) return {};
  const env = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const k of Object.keys(env)) env[k] = String(env[k]).replace("@root", root);
  return env;
}
const fixtureFiles = (hook, kind) => {
  const dir = path.join(root, ".kiro/hooks/fixtures", hook, kind);
  return fs.existsSync(dir) ? fs.readdirSync(dir).sort().map((f) => path.join(dir, f)) : [];
};
const targetOf = (content, fallback) => content.match(/@target\s+(\S+)/)?.[1] ?? fallback;
const payloadShapes = (target, content) => {
  const patch = `*** Begin Patch\n*** Add File: ${target}\n+${content.replace(/\n/g, "\n+")}\n*** End Patch\n`;
  return {
    "write (CLI)": { tool_name: "write", tool_input: { path: target, content } },
    "fs_write create": { tool_name: "fs_write", tool_input: { command: "create", path: target, file_text: content } },
    "fs_write (IDE text)": { tool_name: "fs_write", tool_input: { path: target, text: content } },
    fsWrite: { tool_name: "fsWrite", tool_input: { path: target, text: content } },
    create_file: { tool_name: "create_file", tool_input: { path: target, file_text: content } },
    strReplace: { tool_name: "strReplace", tool_input: { path: target, oldStr: "", newStr: content } },
    fsAppend: { tool_name: "fsAppend", tool_input: { path: target, text: content } },
    apply_patch: { tool_name: "apply_patch", tool_input: { input: patch } },
  };
};

// ---------------------------------------------------------------- 1. hook JSON files
{
  const files = fs.readdirSync(".kiro/hooks").filter((f) => f.endsWith(".json")).sort();
  const names = new Set();
  for (const f of files) {
    let def;
    try {
      def = JSON.parse(fs.readFileSync(`.kiro/hooks/${f}`, "utf8"));
    } catch (e) {
      check(`${f} parses as JSON`, false, e.message);
      continue;
    }
    check(`${f} has version v1 and a hooks array`, def.version === "v1" && Array.isArray(def.hooks) && def.hooks.length > 0);
    for (const h of def.hooks ?? []) {
      check(`${f}/${h.name} has a unique name and a known trigger`, !!h.name && !names.has(h.name) && TRIGGERS.includes(h.trigger), `trigger ${h.trigger}`);
      names.add(h.name);
      check(`${f}/${h.name} has a description`, typeof h.description === "string" && h.description.length > 20);
      if (h.trigger === "PreToolUse") {
        const re = new RegExp(`^(?:${h.matcher ?? ".*"})$`);
        const isRead = f === "no-secret-read.json";
        const need = isRead ? [...READ_TOOLS, ...SHELL_TOOLS] : f === "protect-kiro.json" ? [...WRITE_TOOLS, ...SHELL_TOOLS] : WRITE_TOOLS;
        const missed = need.filter((t) => !re.test(t));
        check(`${f} matcher covers ${isRead ? "read and shell" : f === "protect-kiro.json" ? "write and shell" : "every write"} tool name`, missed.length === 0, `misses ${missed.join(", ")}`);
        check(`${f} fails closed (|| exit 2) and has timeout <= 10`, /\|\|\s*exit 2/.test(h.action?.command ?? "") && h.timeout <= 10);
        check(`${f} runs from the git root`, /git rev-parse --show-toplevel/.test(h.action?.command ?? ""));
      }
      const script = (h.action?.command ?? "").match(/\.kiro\/hooks\/scripts\/[\w.-]+/)?.[0];
      if (h.action?.type === "command") check(`${f}/${h.name} script exists`, !!script && fs.existsSync(script), String(script));
      else check(`${f}/${h.name} agent hook carries a prompt`, h.action?.type === "agent" && typeof h.action.prompt === "string" && h.action.prompt.length > 40);
    }
  }
  for (const hook of WRITE_HOOKS) check(`${hook}.json exists`, files.includes(`${hook}.json`));
  for (const p of PROCESS_JSON) check(`${p}.json exists`, files.includes(`${p}.json`));
  check("no-secret-read.json exists", files.includes("no-secret-read.json"));
}

// ---------------------------------------------------------------- 2. write guards against fixtures
for (const hook of TREE_GUARDS.concat(["protect-kiro", "tick-gate"])) {
  const env = fixtureEnv(hook);
  const stateEnv = hook === "tick-gate" ? { TATSU_GREEN_FILE: path.join(os.tmpdir(), "tatsu-no-such-green.json") } : {};
  for (const [kind, expected] of [["violating", 2], ["compliant", 0]]) {
    const files = fixtureFiles(hook, kind);
    check(`${hook} has ${kind} fixtures`, files.length > 0);
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const target = targetOf(content, file);
      for (const [shape, payload] of Object.entries(payloadShapes(target, content))) {
        const [code, , err] = runHook(hook, JSON.stringify(payload), { env: { ...env, ...stateEnv } });
        const ok = code === expected && (expected === 0 || err.includes(`[${hook}] blocked`));
        check(`${hook} ${kind} ${path.basename(file)} (${shape})`, ok, `exit ${code}, stderr: ${err.trim()}`);
      }
    }
  }
  // shell fixtures (.cmd): one command per file
  for (const [dir, expected] of [["shell-violating", 2], ["shell-compliant", 0]]) {
    for (const file of fixtureFiles(hook, dir)) {
      const command = fs.readFileSync(file, "utf8").trim();
      for (const tool of SHELL_TOOLS) {
        const [code, , err] = runHook(hook, JSON.stringify({ tool_name: tool, tool_input: { command } }), { env });
        check(`${hook} ${dir} ${path.basename(file)} (${tool})`, code === expected && (expected === 0 || err.includes(`[${hook}] blocked`)), `exit ${code}, stderr: ${err.trim()}`);
      }
    }
  }

  // Fail closed: anything the hook cannot read is blocked (exit 2), never waved through.
  const closedCases = {
    "a payload that is not JSON": "not json",
    "an empty payload": "",
    "a write with no tool input": JSON.stringify({ tool_name: "write", tool_input: {} }),
    "a write with no recognisable file path": JSON.stringify({ tool_name: "write", tool_input: { content: "{}" } }),
    "a patch that writes two files": JSON.stringify({
      tool_name: "apply_patch",
      tool_input: { input: "*** Update File: public/data/tales/a.json\n+x\n*** Update File: public/data/tales/b.json\n+y\n" },
    }),
  };
  for (const [label, stdin] of Object.entries(closedCases)) {
    const [code, , err] = runHook(hook, stdin, { env });
    check(`${hook} blocks ${label}`, code === 2 && err.includes("fail closed"), `exit ${code}, stderr: ${err.trim()}`);
  }

  // The command in the hook's JSON, run through /bin/sh as Kiro does.
  const def = JSON.parse(fs.readFileSync(`.kiro/hooks/${hook}.json`, "utf8"));
  const command = def.hooks[0].action.command;
  const okFile = fixtureFiles(hook, "compliant")[0];
  const c = fs.readFileSync(okFile, "utf8");
  const okPayload = JSON.stringify({ tool_name: "write", tool_input: { path: targetOf(c, okFile), content: c } });
  const [allowCode, , allowErr] = runShell(command, okPayload, { env: { ...env, ...stateEnv } });
  check(`${hook} command allows a compliant write`, allowCode === 0, `exit ${allowCode} ${allowErr.trim()}`);
  const [noNode] = runShell(command, okPayload, { env, path: "/nonexistent" });
  check(`${hook} command blocks when node cannot be found`, noNode === 2, `exit ${noNode}`);

  // A write outside the rule's scope is allowed even if its content field is unfamiliar.
  if (!UNIVERSAL.has(hook)) {
    const [code, , err] = runHook(hook, JSON.stringify({ tool_name: "write", tool_input: { path: "docs/notes.md", body: "x" } }), { env: { ...env, ...stateEnv } });
    check(`${hook} allows a write outside its scope`, code === 0, `exit ${code} ${err.trim()}`);
  }
}

// ---------------------------------------------------------------- 3. rule-specific cases
{
  const guard = (hook, tool_name, tool_input, env) => runHook(hook, JSON.stringify({ tool_name, tool_input }), { env });
  // An in-scope write with no recognisable content field is blocked (fail closed).
  for (const hook of ["fright-budget", "provenance-lock", "no-ai-plot-text"]) {
    const [code, , err] = guard(hook, "write", { path: "public/data/tales/18-dodo-magic-door.json", body: "x" }, fixtureEnv(hook));
    check(`${hook} blocks an in-scope write with no content field`, code === 2 && err.includes("fail closed"), `exit ${code}`);
  }
  // Edits that REMOVE a violation are allowed.
  const [fixCode] = guard("fright-budget", "str_replace", {
    path: "public/data/tales/18-dodo-magic-door.json",
    old_str: '"shock": { "count": 2, "beat": 4 }',
    new_str: '"shock": { "count": 1, "beat": 4 }',
  });
  check("fright-budget allows an edit that fixes a violation", fixCode === 0, `exit ${fixCode}`);
  // An edit that INTRODUCES a violation into an existing compliant file is blocked (before/after comparison).
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-hooktest-"));
  fs.mkdirSync(path.join(tmp, "src/styles"), { recursive: true });
  fs.writeFileSync(path.join(tmp, "src/styles/reader.css"), ".caption { font-size: 14px; }\n.old { font-size: 9px; }\n");
  const edit = (hook, oldStr, newStr) => runProc(process.execPath, [path.join(root, `.kiro/hooks/scripts/${hook}.mjs`)], JSON.stringify({ tool_name: "str_replace", tool_input: { path: "src/styles/reader.css", oldStr, newStr } }), { cwd: tmp });
  check("a11y-min-target blocks an edit that makes text smaller than 12px", edit("a11y-min-target", "font-size: 14px", "font-size: 10px")[0] === 2);
  check("a11y-min-target allows an edit that leaves an old violation in place", edit("a11y-min-target", ".caption { font-size: 14px; }", ".caption { font-size: 15px; }")[0] === 0);
  check("a11y-min-target allows an edit that fixes an old violation", edit("a11y-min-target", "font-size: 9px", "font-size: 12px")[0] === 0);
  // A clean append of a violating fragment to a clean file is blocked (fsAppend sees the whole file).
  const app = runProc(process.execPath, [path.join(root, ".kiro/hooks/scripts/a11y-min-target.mjs")], JSON.stringify({ tool_name: "fs_append", tool_input: { path: "src/styles/reader.css", text: ".x { font-size: 8px; }\n" } }), { cwd: tmp });
  check("a11y-min-target blocks an appended violating fragment", app[0] === 2, `exit ${app[0]}`);

  // The block log: written when a real (non-test) block happens, in the working directory's .kiro/hooks/logs.
  const logCwd = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-blocklog-"));
  const bad = fs.readFileSync(fixtureFiles("guard-secrets", "violating")[0], "utf8");
  const payload = JSON.stringify({ tool_name: "write", tool_input: { path: "docs/notes.md", content: bad } });
  const env = { ...process.env };
  delete env.HOOK_TEST;
  const real = spawnSync(process.execPath, [path.join(root, ".kiro/hooks/scripts/guard-secrets.mjs")], { input: payload, encoding: "utf8", env, cwd: logCwd });
  const logFile = path.join(logCwd, ".kiro/hooks/logs/blocks.jsonl");
  const line = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, "utf8").trim().split("\n").pop()) : null;
  check("a real block appends { ts, hook, tool, path, reason } to blocks.jsonl", real.status === 2 && !!line && line.hook === "guard-secrets" && line.tool === "write" && line.path === "docs/notes.md" && !!line.ts && !!line.reason, JSON.stringify(line));
  check("the block log never holds the secret itself", !!line && !fs.readFileSync(logFile, "utf8").includes("AKIA" + "IOSFODNN7EXAMPLE"));
  runHook("guard-secrets", payload, { cwd: logCwd, env: { HOOK_TEST: "1" } });
  const countAfterTestRun = fs.readFileSync(logFile, "utf8").trim().split("\n").length;
  check("HOOK_TEST=1 writes nothing to blocks.jsonl", countAfterTestRun === 1, `lines ${countAfterTestRun}`);
  fs.rmSync(logCwd, { recursive: true, force: true });
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---------------------------------------------------------------- 4. no-secret-read (read tools and shell)
{
  const hook = "no-secret-read";
  for (const [dir, expected] of [["violating", 2], ["compliant", 0]]) {
    for (const file of fixtureFiles(hook, dir)) {
      const command = fs.readFileSync(file, "utf8").trim();
      for (const tool of SHELL_TOOLS) {
        const [code, , err] = runHook(hook, JSON.stringify({ tool_name: tool, tool_input: { command } }));
        check(`${hook} ${dir} ${path.basename(file)} (${tool})`, code === expected && (expected === 0 || err.includes(`[${hook}] blocked`)), `exit ${code}, stderr: ${err.trim()}`);
      }
    }
  }
  for (const tool of ["read", "fs_read", "fsRead", "read_file", "readFile"]) {
    for (const [shape, input] of Object.entries({ path: { path: ".env" }, operations: { operations: [{ mode: "Line", path: "/Users/x/proj/.env.local" }] }, file_path: { file_path: "certs/key.pem" } })) {
      const [code, , err] = runHook(hook, JSON.stringify({ tool_name: tool, tool_input: input }));
      check(`${hook} blocks ${tool} of a secret file (${shape})`, code === 2 && err.includes(`[${hook}] blocked`), `exit ${code}`);
    }
    const [okCode] = runHook(hook, JSON.stringify({ tool_name: tool, tool_input: { path: ".env.example" } }));
    check(`${hook} allows ${tool} of .env.example`, okCode === 0, `exit ${okCode}`);
    const [okDoc] = runHook(hook, JSON.stringify({ tool_name: tool, tool_input: { path: "docs/product-and-architecture-plan.md" } }));
    check(`${hook} allows ${tool} of a doc`, okDoc === 0, `exit ${okDoc}`);
  }
  for (const [label, stdin] of Object.entries({ "a payload that is not JSON": "not json", "an empty payload": "", "no tool input": JSON.stringify({ tool_name: "read", tool_input: {} }) })) {
    const [code, , err] = runHook(hook, stdin);
    check(`${hook} blocks ${label}`, code === 2 && err.includes("fail closed"), `exit ${code}`);
  }
}

// ---------------------------------------------------------------- 5. protect-kiro: owner switch, manifest, honest limit
{
  const [ownerCode] = runHook("protect-kiro", JSON.stringify({ tool_name: "write", tool_input: { path: ".kiro/hooks/scripts/lib.mjs", content: "x" } }), { env: { TATSU_OWNER_EDIT: "1" } });
  check("protect-kiro lets the owner through with TATSU_OWNER_EDIT=1", ownerCode === 0, `exit ${ownerCode}`);
  const [patchCode, , patchErr] = runHook("protect-kiro", JSON.stringify({ tool_name: "apply_patch", tool_input: { input: "*** Update File: docs/a.md\n*** Move to: .kiro/hooks/scripts/lib.mjs\n+x\n" } }));
  check("protect-kiro blocks a patch that moves a file into .kiro/hooks", patchCode === 2, `exit ${patchCode} ${patchErr.trim()}`);

  const manifest = await import(path.join(root, ".kiro/hooks/scripts/manifest-lib.mjs"));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-manifest-"));
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true });
    fs.writeFileSync(path.join(tmp, rel), text);
  };
  put(".kiro/hooks/a.json", "{}");
  put(".kiro/hooks/scripts/a.mjs", "export {};");
  put(".kiro/hooks/tests/run.mjs", "//");
  put(".kiro/hooks/logs/blocks.jsonl", "");
  put(".kiroignore", ".env\n");
  manifest.writeManifest(tmp);
  check("manifest: a fresh manifest verifies", manifest.verifyManifest(tmp).length === 0);
  check("manifest: logs are not in it", !Object.keys(manifest.buildManifest(tmp).files).some((f) => f.includes("/logs/")));
  put(".kiro/hooks/scripts/a.mjs", "export const bypass = 1;");
  check("manifest: an edited hook script is reported", manifest.verifyManifest(tmp).some((p) => /a\.mjs.*changed/.test(p)), manifest.verifyManifest(tmp).join("|"));
  manifest.writeManifest(tmp);
  put(".kiro/hooks/new-rule.json", "{}");
  check("manifest: an added hook file is reported", manifest.verifyManifest(tmp).some((p) => /new-rule\.json.*added/.test(p)));
  fs.rmSync(path.join(tmp, ".kiro/hooks/new-rule.json"));
  fs.rmSync(path.join(tmp, ".kiro/hooks/tests/run.mjs"));
  check("manifest: a deleted test is reported", manifest.verifyManifest(tmp).some((p) => /run\.mjs.*missing/.test(p)));
  manifest.writeManifest(tmp);
  put(".kiroignore", "");
  check("manifest: an edited .kiroignore is reported", manifest.verifyManifest(tmp).some((p) => /\.kiroignore.*changed/.test(p)));
  fs.rmSync(tmp, { recursive: true, force: true });
  const real = manifest.verifyManifest(root);
  check("manifest: the repo's own protected files match .kiro/hooks/manifest.lock", real.length === 0, real.slice(0, 4).join(" | "));
  const [mc, mo] = runProc(process.execPath, [".kiro/hooks/scripts/manifest.mjs", "--check"]);
  check("manifest.mjs --check exits 0 on the real tree", mc === 0, mo);
  const [wc, , we] = runProc(process.execPath, [".kiro/hooks/scripts/manifest.mjs", "--write"]);
  check("manifest.mjs --write refuses without TATSU_OWNER_EDIT=1", wc !== 0 && /owner/i.test(we), `exit ${wc} ${we.trim()}`);
}

// ---------------------------------------------------------------- 6. tick-gate with a green fingerprint
{
  const tree = await import(path.join(root, ".kiro/hooks/scripts/tree-lib.mjs"));
  const green = path.join(os.tmpdir(), `tatsu-green-${process.pid}.json`);
  const tick = JSON.stringify({ tool_name: "write", tool_input: { path: ".kiro/specs/reader-engine/tasks.md", content: "- [x] 1.1 done\n" } });
  const run = () => runHook("tick-gate", tick, { env: { TATSU_GREEN_FILE: green } });
  fs.rmSync(green, { force: true });
  check("tick-gate blocks a tick when no green run is recorded", run()[0] === 2);
  fs.writeFileSync(green, JSON.stringify({ at: "x", fingerprint: "0".repeat(64) }));
  const [staleCode, , staleErr] = run();
  check("tick-gate blocks a tick when the green fingerprint is stale", staleCode === 2 && /changed since/.test(staleErr), staleErr.trim());
  fs.writeFileSync(green, JSON.stringify({ at: "x", fingerprint: tree.fingerprint(root) }));
  check("tick-gate allows a tick on the tree that was verified green", run()[0] === 0);
  const fp1 = tree.fingerprint(root);
  check("fingerprint is stable between two calls on an unchanged tree", fp1 === tree.fingerprint(root));
  check("fingerprint ignores tasks.md, devlog and logs", !tree.isFingerprinted(".kiro/specs/x/tasks.md") && !tree.isFingerprinted("docs/devlog.md") && !tree.isFingerprinted(".kiro/hooks/logs/green.json") && tree.isFingerprinted("src/a.ts"));
  fs.rmSync(green, { force: true });
}

// ---------------------------------------------------------------- 7. process hooks
{
  const state = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-state-"));
  const env = { TATSU_STATE_DIR: state, TATSU_GREEN_FILE: path.join(state, "green.json") };
  const ev = (session) => JSON.stringify({ hook_event_name: "Stop", session_id: session, cwd: root });
  const [dc, dout] = runProc(process.execPath, [".kiro/hooks/scripts/stop-gate.mjs", "--dry-run"], "", { env });
  check("stop-gate --dry-run lists the steps and runs nothing", dc === 0 && /manifest/.test(dout) && /tree scan/.test(dout) && /would run/.test(dout), dout.slice(0, 200));
  const failEnv = { ...env, TATSU_GATE_FORCE: "fail" };
  const outs = [1, 2, 3, 4].map(() => runProc(process.execPath, [".kiro/hooks/scripts/stop-gate.mjs"], ev("s1"), { env: failEnv }));
  for (let i = 0; i < 3; i++) {
    let j = null;
    try {
      j = JSON.parse(outs[i][1].trim().split("\n").pop());
    } catch {}
    check(`stop-gate blocks the turn on failure (attempt ${i + 1} of 3)`, outs[i][0] === 0 && j?.decision === "block" && /attempt/.test(j.reason ?? ""), outs[i][1].slice(0, 120));
  }
  check("stop-gate retry cap: the 4th failing attempt lets the turn end", outs[3][0] === 0 && !/"decision"/.test(outs[3][1]) && /leaving it for the owner/.test(outs[3][2]), outs[3][2].slice(0, 160));
  const other = runProc(process.execPath, [".kiro/hooks/scripts/stop-gate.mjs"], ev("s2"), { env: failEnv });
  check("stop-gate counts attempts per session", /"decision":"block"/.test(other[1]));
  const pass = runProc(process.execPath, [".kiro/hooks/scripts/stop-gate.mjs"], ev("s3"), { env: { ...env, TATSU_GATE_FORCE: "pass" } });
  check("stop-gate on green exits 0 silently and records the fingerprint", pass[0] === 0 && !/decision/.test(pass[1]) && fs.existsSync(env.TATSU_GREEN_FILE) && /fingerprint/.test(fs.readFileSync(env.TATSU_GREEN_FILE, "utf8")));
  const malformed = runProc(process.execPath, [".kiro/hooks/scripts/stop-gate.mjs"], "not json", { env: { ...env, TATSU_GATE_FORCE: "pass" } });
  check("stop-gate tolerates an event it cannot parse", malformed[0] === 0);

  const gate = await import(path.join(root, ".kiro/hooks/scripts/gate-lib.mjs"));
  const ids = (changed) => gate.plan(changed).map((s) => s.id);
  check("gate plan (fast scope): a docs-only change runs manifest and tree scan, not the hook suite", ids(["docs/notes.md"]).includes("manifest") && ids(["docs/notes.md"]).includes("tree-scan") && !ids(["docs/notes.md"]).includes("hook-suite"), ids(["docs/notes.md"]).join(","));
  check("gate plan: a hook change adds the hook suite", ids([".kiro/hooks/scripts/lib.mjs"]).includes("hook-suite"));
  check("gate plan: a spec change adds the traceability check", ids([".kiro/specs/reader-engine/tasks.md"]).includes("traceability"));
  check("gate plan: a tale change adds check-tale-sync", ids(["mocks/theater/data/tales/86-auta-da-dodo.json"]).includes("tale-sync"));
  check("gate plan: --full runs everything", gate.plan([], { full: true }).map((s) => s.id).includes("hook-suite"));
  check("gate plan: a source change adds unit tests and the bundle budget", ids(["src/reader/a.ts"]).includes("unit-tests") && ids(["src/reader/a.ts"]).includes("bundle-budget"));
  const skipped = gate.plan(["src/reader/a.ts"]).filter((s) => ["unit-tests", "bundle-budget"].includes(s.id));
  check("gate: steps that cannot run yet report SKIP, never PASS", skipped.every((s) => s.canRun === false || s.canRun === true) && gate.runStep(skipped.find((s) => !s.canRun) ?? { id: "x", label: "x", canRun: false, skip: "not built" }, root).status === "SKIP");

  const [sc, sout] = runProc(process.execPath, [".kiro/hooks/scripts/session-log.mjs"], JSON.stringify({ session_id: "abc" }), { env });
  let line = null;
  try {
    line = JSON.parse(sout.trim());
  } catch {}
  check("session-log prints one JSON line under HOOK_TEST and writes nothing", sc === 0 && !!line && line.session === "abc" && "ticked" in line && "open" in line && "blocks" in line && !fs.existsSync(path.join(state, "sessions.jsonl")), sout);
  const [, sout2] = runProc(process.execPath, [".kiro/hooks/scripts/session-log.mjs"], JSON.stringify({ session_id: "abc" }), { env: { ...env, HOOK_TEST: "", TATSU_LOG_DIR: state } });
  check("session-log appends to sessions.jsonl outside tests", fs.existsSync(path.join(state, "sessions.jsonl")) && JSON.parse(fs.readFileSync(path.join(state, "sessions.jsonl"), "utf8").trim()).session === "abc", sout2);

  // devlog-auto in a throwaway git repo
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), "tatsu-devlog-"));
  const git = (...a) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", ...a], { cwd: repo, encoding: "utf8" });
  git("init", "-q", ".");
  fs.mkdirSync(path.join(repo, "docs"));
  fs.writeFileSync(path.join(repo, "docs/devlog.md"), "# Devlog\n\n## Next\n\n- more\n");
  git("add", "."); git("commit", "-q", "-m", "chore: first");
  const dl = (extra = {}) => runProc(process.execPath, [path.join(root, ".kiro/hooks/scripts/devlog-auto.mjs")], "{}", { env: { TATSU_ROOT: repo, TATSU_LOG_DIR: path.join(repo, ".kiro/hooks/logs"), ...extra } });
  const first = dl();
  check("devlog-auto: the first run records the head and writes nothing", first[0] === 0 && first[1] === "", first[1]);
  fs.writeFileSync(path.join(repo, "a.txt"), "a");
  git("add", "."); git("commit", "-q", "-m", "feat: add a");
  const second = dl();
  check("devlog-auto: new commits produce an [auto] entry with their subjects", second[0] === 0 && /\[auto\]/.test(second[1]) && /feat: add a/.test(second[1]), second[1]);
  const real = dl({ HOOK_TEST: "" });
  const written = fs.readFileSync(path.join(repo, "docs/devlog.md"), "utf8");
  check("devlog-auto: outside tests the entry lands before '## Next'", /feat: add a/.test(written) && written.indexOf("feat: add a") < written.indexOf("## Next"), real[2]);
  check("devlog-auto: no new commits, no entry", dl({ HOOK_TEST: "" })[1] === "" && (fs.readFileSync(path.join(repo, "docs/devlog.md"), "utf8").match(/feat: add a/g) || []).length === 1);
  fs.rmSync(repo, { recursive: true, force: true });

  const pv = runProc(process.execPath, [".kiro/hooks/scripts/post-task-verify.mjs", "--dry-run"], "", { env });
  check("post-task-verify --dry-run lists the fast-scope steps", pv[0] === 0 && /would run/.test(pv[1]) && /manifest/.test(pv[1]), pv[1].slice(0, 160));
  fs.rmSync(state, { recursive: true, force: true });
}

// ---------------------------------------------------------------- 8. reminder hooks
{
  const j = (f) => JSON.parse(fs.readFileSync(`.kiro/hooks/${f}.json`, "utf8")).hooks[0];
  const pre = j("pre-task-reminder");
  check("pre-task-reminder: PreTaskExec agent hook naming red first, tick-gate, hooks owner-only and the folklore rule", pre.trigger === "PreTaskExec" && pre.action.type === "agent" && /failing test first/.test(pre.action.prompt) && /post-task-verify/.test(pre.action.prompt) && /never edit.*hook/i.test(pre.action.prompt) && /folklore|tale text|transcript/i.test(pre.action.prompt));
  const rf = j("red-first-reminder");
  const re = new RegExp(rf.matcher);
  check("red-first-reminder: PostFileCreate on test files only", rf.trigger === "PostFileCreate" && re.test("tests/unit/reader.test.ts") && re.test("scripts/tests/a.test.mjs") && re.test("tests/e2e/reader.spec.ts") && !re.test("src/reader/engine.ts") && !re.test("docs/tests.md"));
  check("red-first-reminder: asks to run it and show it failing for the right reason", /fails? for the right reason/.test(rf.action.prompt));
  const sr = j("session-rules");
  check("session-rules: SessionStart agent hook restating the hard rules", sr.trigger === "SessionStart" && /Never edit .*hook/i.test(sr.action.prompt) && /Never claim a hook ran/i.test(sr.action.prompt) && /Modern Boko draft/.test(sr.action.prompt));
  const bs = JSON.parse(fs.readFileSync(".kiro/hooks/build-state.json", "utf8")).hooks;
  check("build-state: SessionStart and PostCompact command hooks", bs.length === 2 && bs.some((h) => h.trigger === "SessionStart") && bs.some((h) => h.trigger === "PostCompact"));
  const [bc, bo] = runProc(process.execPath, [".kiro/hooks/scripts/build-state.mjs"]);
  check("build-state prints tasks, manifest and green status", bc === 0 && /Tatsuniya build state/.test(bo) && /manifest/i.test(bo), bo.slice(0, 120));
  const ptv = j("post-task-verify");
  check("post-task-verify: PostTaskExec command hook with a long enough timeout", ptv.trigger === "PostTaskExec" && ptv.action.type === "command" && ptv.timeout >= 60);
  const sg = j("stop-gate");
  check("stop-gate: Stop command hook", sg.trigger === "Stop" && sg.action.type === "command" && sg.timeout >= 60);
}

// ---------------------------------------------------------------- 9. live repo checks
{
  const liveTalePath = "mocks/theater/data/tales/86-auta-da-dodo.json";
  const liveTale = fs.readFileSync(liveTalePath, "utf8");
  for (const hook of ["fright-budget", "silence-check", "provenance-lock", "no-ai-plot-text"]) {
    const [code, , err] = runHook(hook, JSON.stringify({ tool_name: "write", tool_input: { path: liveTalePath, content: liveTale } }));
    check(`live ${liveTalePath} passes ${hook}`, code === 0, `exit ${code}, stderr: ${err.trim()}`);
  }
  const [syncCode, syncOut, syncErr] = runProc(process.execPath, ["scripts/check-tale-sync.mjs"]);
  check("scripts/check-tale-sync.mjs passes", syncCode === 0, `${syncOut} ${syncErr}`.trim());
  // Every shipped steering, agent, skill and doc file passes the secret guard (no key-like strings).
  const scan = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (p.includes(".kiro/hooks")) continue;
      if (e.isDirectory()) walk(p);
      else if (/\.(md|json|mjs)$/.test(e.name)) scan.push(p);
    }
  };
  for (const d of [".kiro/steering", ".kiro/agents", ".kiro/skills", ".kiro/specs", ".kiro/settings", "docs", "scripts"]) if (fs.existsSync(d)) walk(d);
  const dirty = scan.filter((f) => runHook("guard-secrets", JSON.stringify({ tool_name: "write", tool_input: { path: f, content: fs.readFileSync(f, "utf8") } }), { env: { TATSU_TREE_SCAN: "1" } })[0] !== 0);
  check(`guard-secrets finds no secret in ${scan.length} shipped .kiro/docs/scripts files`, dirty.length === 0, dirty.slice(0, 5).join(", "));
}

console.log(`\n${total - failures}/${total} checks passed.`);
console.log(failures === 0 ? "All hook checks passed." : `${failures} hook check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
