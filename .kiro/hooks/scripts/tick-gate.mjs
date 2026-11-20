import {
  allow,
  block,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  resultingFile,
  stripTargetHeader,
} from "./lib.mjs";
import { fingerprint, readGreen, repoRoot } from "./tree-lib.mjs";

/**
 * tick-gate (PreToolUse, write tools). A task in .kiro/specs/<spec>/tasks.md may be ticked `- [x]` only when
 * the tests were green on THIS tree: post-task-verify and stop-gate record a fingerprint of the working tree in
 * .kiro/hooks/logs/green.json after a green run, and a tick is blocked when it is missing or differs.
 * Only a NEW tick is gated: unticking, rewording and leaving existing ticks alone are allowed.
 * Through the shell, protect-kiro blocks any command that changes a tasks.md.
 */
const HOOK = "tick-gate";
const payload = readPayload();
const target = extractTargetPath(payload.tool_input);
if (!/^(?:\.\/)?\.kiro\/specs\/[^/]+\/tasks\.md$/i.test(target.replace(/^\/.*?(?=\.kiro\/)/, ""))) allow();

const TICK = /^\s*[-*]\s*\[[xX]\]\s*(.*)$/gm;
const ticks = (text) => [...stripTargetHeader(text).matchAll(TICK)].map((m) => m[1].trim());

const result = resultingFile(payload, target);
let fresh;
if (result) {
  const had = new Map();
  for (const t of ticks(result.before ?? "")) had.set(t, (had.get(t) ?? 0) + 1);
  fresh = [];
  for (const t of ticks(result.after)) {
    if ((had.get(t) ?? 0) > 0) had.set(t, had.get(t) - 1);
    else fresh.push(t);
  }
} else {
  fresh = ticks(extractAddedContent(payload.tool_input));
}
if (fresh.length === 0) allow();

const root = repoRoot();
const green = readGreen(root);
if (!green) block(HOOK, `no green test run is recorded, so "${fresh[0].slice(0, 60)}" cannot be ticked. Run \`node .kiro/hooks/scripts/post-task-verify.mjs\`; tick the task only after it passes.`);
if (green.fingerprint !== fingerprint(root)) block(HOOK, "the code changed since the last green run. Run `node .kiro/hooks/scripts/post-task-verify.mjs` again; tick the task only after it passes.");
allow();
