import fs from "node:fs";
import path from "node:path";

/**
 * Shared PreToolUse helper for Tatsuniya Kiro hooks.
 *
 * Kiro PreToolUse contract:
 *   - Receives the tool event as JSON on stdin: { tool_name, tool_input, ... }
 *   - Exit 0 allows the tool call
 *   - Exit 2 blocks the tool call and sends stderr back to the agent
 *   - Any other exit code is treated as non-fatal by Kiro and allows the call through,
 *     so hooks MUST fail closed with exit 2 on any unreadable payload or internal error.
 */

let lastPayload = null;

/**
 * Append one line per block to .kiro/hooks/logs/blocks.jsonl (relative to the working directory),
 * so the record of what the hooks stopped is evidence, not memory. Skipped under HOOK_TEST=1 so the
 * test suite never writes into the repo. A logging failure never turns a block into an allow.
 */
function logBlock(hook, reason) {
  if (process.env.HOOK_TEST === "1") return;
  try {
    const dir = path.join(process.cwd(), ".kiro/hooks/logs");
    fs.mkdirSync(dir, { recursive: true });
    const input = lastPayload?.tool_input || {};
    let target = null;
    for (const key of ["path", "file_path", "target_file", "filePath", "uri"]) {
      if (typeof input[key] === "string") { target = input[key]; break; }
    }
    if (target && path.isAbsolute(target)) target = path.relative(process.cwd(), target);
    const line = { ts: new Date().toISOString(), hook, tool: lastPayload?.tool_name ?? null, path: target, reason };
    fs.appendFileSync(path.join(dir, "blocks.jsonl"), JSON.stringify(line) + "\n");
  } catch {
    // ignore: the block below still happens
  }
}

export function block(hook, reason) {
  logBlock(hook, reason);
  process.stderr.write(`[${hook}] blocked: ${reason}\n`);
  process.exit(2);
}

/**
 * Block if `after` has any violation that `before` did not already have.
 * Violations are { id, msg } with a stable id, so an edit that leaves an old problem in place
 * (or fixes some of several) is allowed, and an edit that introduces a new problem is blocked.
 */
export function blockOnNew(hook, before, after) {
  const had = new Set(before.map((v) => v.id));
  const fresh = after.filter((v) => !had.has(v.id));
  if (fresh.length) block(hook, fresh.map((v) => v.msg).join("; "));
}

const OLD_KEYS = ["old_str", "oldStr", "old_string", "oldString"];
const NEW_KEYS = ["new_str", "newStr", "new_string", "newString", "replacement", "Replacement"];
const FULL_KEYS = ["content", "file_text", "text"];
const firstString = (obj, keys) => {
  for (const k of keys) if (typeof obj?.[k] === "string") return obj[k];
  return undefined;
};

function applyReplace(text, oldS, newS, all) {
  if (!oldS || !text.includes(oldS)) return null;
  return all ? text.split(oldS).join(newS) : text.replace(oldS, () => newS);
}

/**
 * Work out the whole file as it would be after this tool call.
 * Returns { kind, before, after } where kind is "create" | "write" | "append" | "edit",
 * before is the current file text (null if the file does not exist), or null when the
 * result cannot be rebuilt (patches, or an edit to a file that is not on disk); callers
 * then fall back to checking only the added text.
 */
export function resultingFile(data, targetPath) {
  const input = data.tool_input;
  let before = null;
  try {
    // TATSU_TREE_SCAN=1 (stop-gate and post-task-verify tree scan) judges the file as if it were new, so an
    // existing problem on disk is reported instead of being treated as "already there".
    if (process.env.TATSU_TREE_SCAN !== "1") before = fs.readFileSync(path.resolve(process.cwd(), targetPath), "utf8");
  } catch {
    before = null;
  }
  const isAppend = /append/i.test(String(data.tool_name || "")) || input.command === "append";
  const oldS = firstString(input, OLD_KEYS);
  const newS = firstString(input, NEW_KEYS);
  const all = input.replace_all === true || input.replaceAll === true;

  if (oldS !== undefined && newS !== undefined) {
    if (before === null) return null;
    const after = applyReplace(before, oldS, newS, all);
    return after === null ? null : { kind: "edit", before, after };
  }
  for (const listKey of ["edits", "changes", "replacements"]) {
    if (Array.isArray(input[listKey])) {
      if (before === null) return null;
      let after = before;
      for (const e of input[listKey]) {
        const o = firstString(e, OLD_KEYS.concat(["oldText"]));
        const n = firstString(e, NEW_KEYS.concat(["newText"]));
        if (o === undefined || n === undefined) return null;
        after = applyReplace(after, o, n, e.replace_all === true);
        if (after === null) return null;
      }
      return { kind: "edit", before, after };
    }
  }
  const full = firstString(input, FULL_KEYS);
  if (full !== undefined) {
    if (isAppend) return { kind: "append", before, after: (before ?? "") + full };
    return { kind: before === null ? "create" : "write", before, after: full };
  }
  return null;
}

export function failClosed(reason) {
  logBlock("fail-closed", reason);
  process.stderr.write(`[hook] blocked (fail closed): ${reason}\n`);
  process.exit(2);
}

export function allow() {
  process.exit(0);
}

process.on("uncaughtException", (err) => {
  failClosed(`internal error: ${err?.message || String(err)}`);
});

process.on("unhandledRejection", (reason) => {
  failClosed(`unhandled rejection: ${reason?.message || String(reason)}`);
});

export function readPayload() {
  let raw = "";
  try {
    raw = fs.readFileSync(0, "utf8");
  } catch (err) {
    failClosed(`could not read stdin: ${err.message}`);
  }
  if (!raw || raw.trim() === "") {
    failClosed("empty PreToolUse payload on stdin");
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    failClosed("PreToolUse payload on stdin is not valid JSON");
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    failClosed("PreToolUse payload is not a JSON object");
  }
  const input = data.tool_input;
  if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).length === 0) {
    failClosed("PreToolUse payload has no non-empty tool_input object");
  }
  lastPayload = data;
  return data;
}

/**
 * Extract the single target file path from tool_input.
 * Fails closed if no path or multiple paths are present.
 */
export function extractTargetPath(input) {
  for (const key of ["path", "file_path", "target_file", "filePath", "uri"]) {
    if (typeof input[key] === "string" && input[key].trim() !== "") {
      return input[key].replace(/^file:\/\//, "").replace(/\\/g, "/");
    }
  }
  for (const key of ["input", "patch", "diff"]) {
    if (typeof input[key] === "string") {
      const matches = [
        ...input[key].matchAll(/^\*\*\*\s+(?:Update|Add|Delete)\s+File:\s*(\S+)/gm),
      ];
      if (matches.length === 1) {
        return matches[0][1].replace(/\\/g, "/");
      }
      if (matches.length > 1) {
        failClosed(
          `patch touches ${matches.length} files (${matches.map((m) => m[1]).join(", ")}); split into single-file edits so each is checked`
        );
      }
    }
  }
  failClosed(`could not find a target file path in tool_input (keys: ${Object.keys(input).join(", ")})`);
}

/**
 * Extract the text being added or written by this tool call.
 * For replacements and patches, only the new/added text is returned so an edit
 * that removes a violation is never blocked by the old text being removed.
 */
export function extractAddedContent(input) {
  const chunks = [];
  for (const key of [
    "content",
    "file_text",
    "text",
    "new_str",
    "newStr",
    "new_string",
    "newString",
    "replacement",
    "Replacement",
  ]) {
    if (typeof input[key] === "string") {
      chunks.push(input[key]);
    }
  }
  for (const listKey of ["edits", "changes", "replacements"]) {
    if (Array.isArray(input[listKey])) {
      for (const edit of input[listKey]) {
        if (edit && typeof edit === "object") {
          for (const k of ["new_str", "newStr", "newText", "text", "content", "replacement", "Replacement"]) {
            if (typeof edit[k] === "string") {
              chunks.push(edit[k]);
            }
          }
        }
      }
    }
  }
  for (const key of ["input", "patch", "diff"]) {
    if (typeof input[key] === "string") {
      const addedLines = [];
      for (const line of input[key].split(/\r?\n/)) {
        if (line.startsWith("+") && !line.startsWith("+++")) {
          addedLines.push(line.slice(1));
        }
      }
      chunks.push(addedLines.join("\n"));
    }
  }
  if (chunks.length === 0) {
    failClosed(`could not find written content in tool_input (keys: ${Object.keys(input).join(", ")})`);
  }
  return chunks.join("\n");
}

/**
 * Strip an optional leading `// @target <path>` or `/* @target <path> * /` fixture header.
 */
export function stripTargetHeader(content) {
  return content
    .replace(/^\s*\/\/\s*@target\s+\S+\s*\r?\n/, "")
    .replace(/^\s*\/\*\s*@target\s+\S+\s*\*\/\s*\r?\n/, "")
    .replace(/^\s*<!--\s*@target\s+\S+\s*-->\s*\r?\n/, "")
    .replace(/^\s*#\s*@target\s+\S+\s*\r?\n/, "");
}

/**
 * Every string value anywhere in a tool_input (paths, commands, operations[].path ...), for guards that
 * must look at read tools and shell commands, whose shapes differ.
 */
export function allStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const v of value) allStrings(v, out);
  else if (value && typeof value === "object") for (const v of Object.values(value)) allStrings(v, out);
  return out;
}

/**
 * Standard shape of a content guard: pick the target path, skip it when out of scope, rebuild the whole file as
 * it would be after the call, and block only the problems this call introduces (blockOnNew). When the file cannot
 * be rebuilt (patches, edits to a file not on disk) the added text alone is judged.
 * `violations(text, targetPath)` returns [{ id, msg }] and must return [] for text it cannot judge (a fragment).
 */
export function guardText(hook, scope, violations) {
  const payload = readPayload();
  const targetPath = extractTargetPath(payload.tool_input);
  if (scope && !scope.test(targetPath)) allow();
  const judge = (text) => violations(stripTargetHeader(text), targetPath).map((v) => ({ id: v.id, msg: `${targetPath} ${v.msg}` }));
  const result = resultingFile(payload, targetPath);
  if (result) {
    blockOnNew(hook, result.before === null ? [] : judge(result.before), judge(result.after));
    allow();
  }
  const found = judge(extractAddedContent(payload.tool_input));
  if (found.length) block(hook, found.map((v) => v.msg).join("; "));
  allow();
}
