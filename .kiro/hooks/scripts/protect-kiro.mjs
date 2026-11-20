import { allStrings, allow, block, extractTargetPath, readPayload } from "./lib.mjs";

/**
 * protect-kiro (PreToolUse, write and shell tools). The hooks, their scripts, fixtures, tests, logs and manifest
 * (.kiro/hooks/**) and .kiroignore are owner-only: an agent that is blocked fixes its code, never the hook.
 *  - Write tools: a path under a protected path (case-insensitive, `..` collapsed, absolute or relative, patches
 *    and moves included) is blocked.
 *  - Shell: a command that names a protected path or a spec tasks.md AND changes things (redirect, rm, mv, sed -i,
 *    git checkout/restore, an interpreter ...) is blocked. Running the tests, the verifier and manifest --check is allowed.
 * HONEST LIMIT: the shell check matches the TEXT of a command. A command that builds the path at run time, an
 * editor outside Kiro or any form this list does not know is not caught here. The backstop is the SHA-256 manifest
 * (manifest.mjs) that stop-gate verifies every turn, and the committed git history. The owner edits hooks by
 * setting TATSU_OWNER_EDIT=1 for the session (an agent can set it only inside its own command, not for this hook).
 */
const HOOK = "protect-kiro";
if (process.env.TATSU_OWNER_EDIT === "1") allow();

const payload = readPayload();
const input = payload.tool_input;
const tool = String(payload.tool_name || "");
const isShell = /^(?:shell|execute_bash|executeBash|bash|run_command|runCommand)$/i.test(tool) || (typeof input.command === "string" && !["path", "file_path", "target_file", "filePath", "uri"].some((k) => typeof input[k] === "string") && !["create", "append", "str_replace", "insert"].includes(input.command));

const norm = (p) => {
  const parts = [];
  for (const seg of String(p).replace(/\\/g, "/").replace(/^file:\/\//, "").split("/")) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg.toLowerCase());
  }
  return parts.join("/");
};
const isProtected = (p) => {
  const n = norm(p);
  return /(?:^|\/)\.kiro\/hooks(?:\/|$)/.test(n) || /(?:^|\/)\.kiroignore$/.test(n);
};
const WHY = "the hooks, their scripts, fixtures, tests, logs and manifest are owner-only. Fix the code that was blocked, not the hook.";

if (!isShell) {
  const target = extractTargetPath(input);
  if (isProtected(target)) block(HOOK, `${target}: ${WHY}`);
  for (const key of ["input", "patch", "diff"]) {
    if (typeof input[key] !== "string") continue;
    for (const line of input[key].split(/\r?\n/)) {
      const m = line.match(/^\*\*\*\s+(?:Add File|Update File|Delete File|Move to):\s*(\S+)/);
      if (m && isProtected(m[1])) block(HOOK, `${m[1]} (in a patch): ${WHY}`);
    }
  }
  allow();
}

// ---- shell
let cmd = allStrings(input).join("\n");
// Quotes and backticks are dropped before matching: `cd ".kiro"` is `cd .kiro`.
cmd = cmd.replace(/["'`]/g, "");
// The commands an agent is meant to run are removed first; anything left that still touches a protected path counts.
const ALLOWED = /\bnode\s+(?:\.\/)?\.kiro\/hooks\/(?:tests\/run\.mjs|scripts\/(?:post-task-verify|stop-gate|manifest|build-state)\.mjs(?:\s+--(?:check|dry-run|full))?)(?:\s+--(?:check|dry-run|full))*/gi;
// The manifest is how tampering is detected: an agent never refreshes it.
if (/manifest\.mjs\s+--write/.test(cmd)) block(HOOK, "manifest.mjs --write is for the owner. The manifest is how tampering with the hooks is detected; an agent never refreshes it.");
const rest = cmd.replace(ALLOWED, " ");
const mentionsHooks =
  /(?<![\w.-])(?:\.\/)?(?:[\w./-]*\/)?\.kiro\/hooks(?![\w-])|(?<![\w.-])\.kiroignore(?![\w.-])/i.test(rest) ||
  /\.kiro\b[^;&|]*\bhooks\b/i.test(rest) ||
  /\b(?:cd|pushd)\s+(?:--\s+)?\S*\.kiro(?:[\/\s;&|)]|$)/i.test(rest);
const mentionsTasks = /\.kiro\/specs\/[^\s;&|]*tasks\.md/i.test(rest) || /\b(?:cd|pushd)\s+\S*\.kiro\/specs/i.test(rest);
if (!mentionsHooks && !mentionsTasks) allow();

// Redirects to /dev/null, to a file in /tmp and 2>&1 do not change the protected tree.
const stripped = rest.replace(/\d*>>?\s*(?:\/dev\/null|\/tmp\/(?!\S*\.\.)\S+|&\d)/g, " ");
const mutating =
  />/.test(stripped) ||
  /\b(?:rm|rmdir|unlink|mv|cp|tee|ln|touch|chmod|chown|dd|install|rsync|patch|truncate|sponge|ex|ed|vi|vim|nano|emacs|python3?|ruby|node|deno|bun|osascript|curl|wget|php|git\s+(?:-\S+\s+\S+\s+)*(?:checkout|restore|reset|stash|clean|rm|mv|apply|am|cherry-pick|revert|merge|rebase|commit|add))\b/.test(stripped) ||
  /\b(?:sed|perl)\s+(?:-[A-Za-z]*[ie][A-Za-z]*\b|[^;&|]*\s-[A-Za-z]*i\b)/.test(stripped) ||
  /\b(?:awk|find)\b[^;&|]*(?:-i\s*inplace|-delete|-exec|system\()/.test(stripped);
if (mutating) {
  block(HOOK, `this command changes .kiro/hooks, .kiroignore or a spec tasks.md. ${WHY} Tasks are ticked with a write tool after the tests are green (tick-gate), never through the shell. You may run: node .kiro/hooks/tests/run.mjs, node .kiro/hooks/scripts/post-task-verify.mjs, node .kiro/hooks/scripts/manifest.mjs --check.`);
}
allow();
