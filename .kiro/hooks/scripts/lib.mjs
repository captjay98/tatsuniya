import fs from "node:fs";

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

export function block(hook, reason) {
  process.stderr.write(`[${hook}] blocked: ${reason}\n`);
  process.exit(2);
}

export function failClosed(reason) {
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
    .replace(/^\s*\/\*\s*@target\s+\S+\s*\*\/\s*\r?\n/, "");
}
