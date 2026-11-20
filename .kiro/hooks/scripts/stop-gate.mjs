import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { recordGreen, runGate } from "./gate-lib.mjs";
import { logDir, repoRoot } from "./tree-lib.mjs";

/**
 * stop-gate (Stop). At the end of every agent turn: the fast-scope gate (manifest of protected files, tree scan of
 * changed files, and the checks the changes call for). On failure it prints {"decision":"block","reason":...} so
 * the agent keeps working and fixes it, at most 3 times per session; on the 4th failing attempt it logs that and lets
 * the turn end so the owner sees it. On green it records the fingerprint tick-gate needs.
 * UNVERIFIED: that Kiro CLI honours `decision: block` from a Stop hook (the Stop hook firing is verified in the
 * reference repos; blocking is not). Evidence to collect: a session in which a failing gate prolonged a turn.
 *   node .kiro/hooks/scripts/stop-gate.mjs [--dry-run] [--full]
 */
const root = repoRoot();
process.chdir(root);
const dry = process.argv.includes("--dry-run");
const full = process.argv.includes("--full");

let event = null;
if (!dry) {
  try {
    event = JSON.parse(fs.readFileSync(0, "utf8"));
  } catch {
    event = null;
  }
}
const session = typeof event?.session_id === "string" ? event.session_id.replace(/[^\w-]/g, "") : "none";
const counter = path.join(process.env.TATSU_STATE_DIR || os.tmpdir(), `tatsuniya-stop-${session}`);
fs.mkdirSync(path.dirname(counter), { recursive: true });

const r = runGate(root, { dry, full });
if (dry) {
  console.log(r.lines.join("\n"));
  process.exit(0);
}
if (r.failed.length === 0) {
  fs.rmSync(counter, { force: true });
  if (process.env.HOOK_TEST !== "1" || process.env.TATSU_GREEN_FILE) recordGreen(root, r.lines);
  process.exit(0);
}
let attempts = 0;
try {
  attempts = Number(fs.readFileSync(counter, "utf8")) || 0;
} catch {}
const summary = r.failed.join("\n");
if (attempts >= 3) {
  fs.rmSync(counter, { force: true });
  if (process.env.HOOK_TEST !== "1") {
    try {
      const dir = logDir(root);
      fs.mkdirSync(dir, { recursive: true });
      fs.appendFileSync(path.join(dir, "blocks.jsonl"), JSON.stringify({ ts: new Date().toISOString(), hook: "stop-gate", tool: "Stop", path: null, reason: `still failing after 3 attempts; left for the owner: ${summary.split("\n")[0]}` }) + "\n");
    } catch {}
  }
  process.stderr.write(`stop-gate: still failing after 3 attempts; leaving it for the owner.\n${summary}\n`);
  process.exit(0);
}
fs.writeFileSync(counter, String(attempts + 1));
process.stdout.write(JSON.stringify({ decision: "block", reason: `Stop gate failed (attempt ${attempts + 1} of 3). Fix before finishing:\n${summary}` }) + "\n");
process.stderr.write(`stop-gate: failed, asking the agent to fix.\n${summary}\n`);
process.exit(0);
