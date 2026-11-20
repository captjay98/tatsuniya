import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { logDir, repoRoot, taskCounts } from "./tree-lib.mjs";

/**
 * session-log (Stop). One line per finished agent turn in .kiro/hooks/logs/sessions.jsonl: time, session id, git
 * head, tasks ticked and open, hook blocks so far. Evidence for the Kiro write-up: a line exists only if the Stop
 * hook really ran. Never blocks, never records prompts, content or secrets.
 */
const root = repoRoot();
let session = "unknown";
try {
  const ev = JSON.parse(fs.readFileSync(0, "utf8"));
  if (typeof ev?.session_id === "string") session = ev.session_id;
} catch {}
const head = spawnSync("git", ["-C", root, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).stdout?.trim() ?? "";
const blocksFile = path.join(root, ".kiro/hooks/logs/blocks.jsonl");
const blocks = fs.existsSync(blocksFile) ? fs.readFileSync(blocksFile, "utf8").split("\n").filter(Boolean).length : 0;
const { ticked, open } = taskCounts(root);
const line = JSON.stringify({ at: new Date().toISOString(), session, head, ticked, open, blocks });
if (process.env.HOOK_TEST === "1") {
  console.log(line);
  process.exit(0);
}
try {
  const dir = logDir(root);
  fs.mkdirSync(dir, { recursive: true });
  fs.appendFileSync(path.join(dir, "sessions.jsonl"), line + "\n");
} catch {}
process.exit(0);
