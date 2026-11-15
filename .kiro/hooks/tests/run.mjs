import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Hook test suite for Tatsuniya (.kiro/hooks/tests/run.mjs):
 * Runs every hook against its violating and compliant fixtures in all 5 payload
 * shapes Kiro sends (fs_write create, CLI write, IDE fs_write, strReplace, apply_patch),
 * asserts fail-closed behavior on malformed/empty/multi-file payloads and crashes,
 * verifies out-of-scope writes and violation-fixing edits pass, and runs the live
 * repo checks (86-auta-da-dodo.json and scripts/check-tale-sync.mjs).
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "../../..");
process.chdir(root);

function runProc(cmd, args, stdin = "", customPath = null) {
  const env = {
    ...process.env,
    HOOK_TEST: "1",
    PATH: customPath ?? process.env.PATH,
  };
  const res = spawnSync(cmd, args, {
    input: stdin,
    encoding: "utf8",
    env,
  });
  return [res.status ?? 1, res.stdout || "", res.stderr || ""];
}

function runHook(script, stdin) {
  return runProc(process.execPath, [script], stdin);
}

function runShell(command, stdin, customPath) {
  return runProc("/bin/sh", ["-c", command], stdin, customPath);
}

let failures = 0;
function check(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok || !detail ? "" : `  -> ${detail}`}`);
  if (!ok) failures++;
}

const hooks = ["fright-budget", "reduced-motion-fallback", "silence-check"];

for (const hook of hooks) {
  const script = `.kiro/hooks/scripts/${hook}.mjs`;
  for (const [kind, expected] of [
    ["violating", 2],
    ["compliant", 0],
  ]) {
    const dir = path.join(root, ".kiro/hooks/fixtures", hook, kind);
    const files = fs.existsSync(dir)
      ? fs.readdirSync(dir).map((f) => path.join(dir, f))
      : [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const m = content.match(/@target\s+(\S+)/);
      const target = m ? m[1] : file;
      const patch = `*** Begin Patch\n*** Add File: ${target}\n+${content.replace(/\n/g, "\n+")}\n*** End Patch\n`;
      const shapes = {
        "fs_write create": {
          tool_name: "fs_write",
          tool_input: { command: "create", path: target, file_text: content },
        },
        "CLI write": {
          tool_name: "write",
          tool_input: { path: target, content },
        },
        "IDE fs_write": {
          tool_name: "fs_write",
          tool_input: { path: target, text: content },
        },
        strReplace: {
          tool_name: "strReplace",
          tool_input: { path: target, oldStr: "", newStr: content },
        },
        apply_patch: {
          tool_name: "apply_patch",
          tool_input: { input: patch },
        },
      };

      for (const [shape, payload] of Object.entries(shapes)) {
        const [code, , err] = runHook(script, JSON.stringify(payload));
        const ok =
          code === expected &&
          (expected === 0 || err.includes(`[${hook}] blocked`));
        check(
          `${hook} ${kind} ${path.basename(file)} (${shape})`,
          ok,
          `exit ${code}, stderr: ${err.trim()}`
        );
      }
    }
  }

  // Fail closed: anything the hook cannot read is blocked (exit 2), never waved through.
  const closedCases = {
    "a payload that is not JSON": "not json",
    "an empty payload": "",
    "a write with no tool input": JSON.stringify({ tool_name: "write", tool_input: {} }),
    "a write with no recognisable file path": JSON.stringify({
      tool_name: "write",
      tool_input: { content: "{}" },
    }),
    "a patch that writes two files": JSON.stringify({
      tool_name: "apply_patch",
      tool_input: {
        input: "*** Update File: public/data/tales/a.json\n+x\n*** Update File: public/data/tales/b.json\n+y\n",
      },
    }),
  };

  for (const [label, stdin] of Object.entries(closedCases)) {
    const [code, , err] = runHook(script, stdin);
    check(
      `${hook} blocks ${label}`,
      code === 2 && err.includes("fail closed"),
      `exit ${code}, stderr: ${err.trim()}`
    );
  }

  // Run the command in the hook's JSON through /bin/sh as Kiro does.
  const def = JSON.parse(fs.readFileSync(`.kiro/hooks/${hook}.json`, "utf8"));
  const command = def.hooks?.[0]?.action?.command || "";
  const compliantDir = path.join(root, ".kiro/hooks/fixtures", hook, "compliant");
  const compliantFile = path.join(compliantDir, fs.readdirSync(compliantDir)[0]);
  const c = fs.readFileSync(compliantFile, "utf8");
  const m = c.match(/@target\s+(\S+)/);
  const okPayload = JSON.stringify({
    tool_name: "write",
    tool_input: { path: m ? m[1] : compliantFile, content: c },
  });
  const [allowCode] = runShell(command, okPayload, process.env.PATH);
  check(`${hook} command allows a compliant write`, allowCode === 0, `exit ${allowCode}`);
  const [blockNoNode] = runShell(command, okPayload, "/nonexistent");
  check(`${hook} command blocks when node cannot be found`, blockNoNode === 2, `exit ${blockNoNode}`);
}

// A write outside every hook's scope is allowed even if its content field is unfamiliar.
for (const hook of hooks) {
  const [code] = runHook(
    `.kiro/hooks/scripts/${hook}.mjs`,
    JSON.stringify({
      tool_name: "write",
      tool_input: { path: "docs/notes.md", body: "x" },
    })
  );
  check(`${hook} allows a write outside its scope`, code === 0, `exit ${code}`);
}

// An in-scope write with no recognisable content field is blocked (fail closed).
const [missingContentCode, , missingContentErr] = runHook(
  ".kiro/hooks/scripts/fright-budget.mjs",
  JSON.stringify({
    tool_name: "write",
    tool_input: { path: "public/data/tales/18-dodo-magic-door.json", body: "x" },
  })
);
check(
  "fright-budget blocks an in-scope write with no content field",
  missingContentCode === 2 && missingContentErr.includes("fail closed"),
  `exit ${missingContentCode}`
);

// Crashes inside a hook script block the call (exit 2) instead of letting it through.
for (const [label, snippet] of Object.entries({
  "a ReferenceError": 'import "./.kiro/hooks/scripts/lib.mjs"; undefinedFunctionForTest();',
  "an uncaught exception": 'import "./.kiro/hooks/scripts/lib.mjs"; throw new Error("boom");',
})) {
  const [code, , err] = runProc(process.execPath, ["--input-type=module", "-e", snippet], "");
  check(
    `lib.mjs turns ${label} into a block`,
    code === 2 && err.includes("fail closed"),
    `exit ${code}, stderr: ${err.trim()}`
  );
}

// Edits that REMOVE a violation must be allowed: only new_str is checked, old_str is ignored.
const fixEdit = JSON.stringify({
  tool_name: "str_replace",
  tool_input: {
    path: "public/data/tales/18-dodo-magic-door.json",
    old_str: '"shock": { "count": 2, "beat": 4 }',
    new_str: '"shock": { "count": 1, "beat": 4 }',
  },
});
const [fixCode] = runHook(".kiro/hooks/scripts/fright-budget.mjs", fixEdit);
check("fright-budget allows an edit that fixes a violation", fixCode === 0, `exit ${fixCode}`);

// Verify live 86-auta-da-dodo.json against both tale hooks + check-tale-sync.mjs
const liveTalePath = "mocks/theater/data/tales/86-auta-da-dodo.json";
const liveTaleContent = fs.readFileSync(path.join(root, liveTalePath), "utf8");
for (const hook of ["fright-budget", "silence-check"]) {
  const [code, , err] = runHook(
    `.kiro/hooks/scripts/${hook}.mjs`,
    JSON.stringify({
      tool_name: "write",
      tool_input: { path: liveTalePath, content: liveTaleContent },
    })
  );
  check(`live ${liveTalePath} passes ${hook}`, code === 0, `exit ${code}, stderr: ${err.trim()}`);
}

const [syncCode, syncOut, syncErr] = runProc(process.execPath, ["scripts/check-tale-sync.mjs"]);
check("scripts/check-tale-sync.mjs passes", syncCode === 0, `${syncOut} ${syncErr}`.trim());

console.log(failures === 0 ? "\nAll hook checks passed." : `\n${failures} hook check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);
