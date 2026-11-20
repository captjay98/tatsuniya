import path from "node:path";
import { recordGreen, runGate } from "./gate-lib.mjs";
import { repoRoot } from "./tree-lib.mjs";

/**
 * post-task-verify (PostTaskExec; also run by hand before ticking a task). Runs the fast-scope gate and, only
 * when it is green, records the tree fingerprint that lets tick-gate allow ticking. PostTaskExec has not been seen
 * firing in a headless CLI run (docs/hook-patches.md), so stop-gate carries the same check.
 *   node .kiro/hooks/scripts/post-task-verify.mjs [--full] [--dry-run]
 * Exit 1 on a failure (Kiro shows it as a warning; it cannot block).
 */
const root = repoRoot();
process.chdir(root);
const dry = process.argv.includes("--dry-run");
const full = process.argv.includes("--full");
const r = runGate(root, { dry, full });
console.log(r.lines.join("\n"));
if (dry) process.exit(0);
if (r.failed.length) {
  console.error(`post-task-verify: NOT green. Do not tick the task.\n${r.failed.join("\n")}`);
  process.exit(1);
}
if (process.env.HOOK_TEST !== "1" || process.env.TATSU_GREEN_FILE) recordGreen(root, r.lines);
console.log(`post-task-verify: green. Fingerprint recorded in ${path.relative(root, process.env.TATSU_GREEN_FILE || ".kiro/hooks/logs/green.json")}; tick-gate will now allow ticking.`);
