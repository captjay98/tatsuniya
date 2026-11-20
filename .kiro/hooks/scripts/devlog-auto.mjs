import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { logDir, repoRoot, taskCounts } from "./tree-lib.mjs";

/**
 * devlog-auto (Stop). When new commits exist since the last one it recorded, appends one "[auto]" entry to
 * docs/devlog.md (before the "## Next" section): time, commit subjects, change in tasks ticked. Facts only; the
 * story ("what surprised us", failures included) is a [live] entry written by a person or the agent.
 * State: <log dir>/devlog.state (head, ticked). The first run records the head and writes nothing.
 * Never blocks. HOOK_TEST=1 prints the entry instead of writing it.
 */
const root = repoRoot();
const devlog = path.join(root, "docs/devlog.md");
const stateFile = path.join(logDir(root), "devlog.state");
const git = (...a) => spawnSync("git", ["-C", root, ...a], { encoding: "utf8" }).stdout?.trim() ?? "";

const head = git("rev-parse", "--short", "HEAD");
if (!head || !fs.existsSync(devlog)) process.exit(0);
const { ticked, open } = taskCounts(root);
const test = process.env.HOOK_TEST === "1";
const save = () => {
  if (test && !process.env.TATSU_LOG_DIR) return; // tests write state only into an explicit temp dir
  fs.mkdirSync(path.dirname(stateFile), { recursive: true });
  fs.writeFileSync(stateFile, JSON.stringify({ head, ticked }) + "\n");
};
let prev = null;
try {
  prev = JSON.parse(fs.readFileSync(stateFile, "utf8"));
} catch {}
if (!prev || typeof prev.head !== "string") {
  save();
  process.exit(0);
}
if (prev.head === head) process.exit(0);
const subjects = git("log", "--format=%s", "--reverse", `${prev.head}..${head}`);
if (!subjects) {
  save(); // history was rewritten: resync without writing
  process.exit(0);
}
const lines = subjects.split("\n").map((s) => `- ${s}`);
const delta = ticked - (Number(prev.ticked) || ticked);
const d = new Date();
const stamp = `${String(d.getUTCDate()).padStart(2, "0")} ${d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" })} ${d.toISOString().slice(11, 16)}`;
const entry = `**[auto] ${stamp} UTC.** ${lines.length} commit${lines.length === 1 ? "" : "s"}, tasks ticked ${ticked} of ${ticked + open}${delta ? ` (${delta > 0 ? "+" : ""}${delta})` : ""}.\n${lines.join("\n")}\n\n`;
if (test) {
  process.stdout.write(entry);
  process.exit(0);
}
const text = fs.readFileSync(devlog, "utf8");
const pos = text.indexOf("\n## Next");
fs.writeFileSync(devlog, pos < 0 ? `${text.trimEnd()}\n\n${entry}` : `${text.slice(0, pos + 1)}${entry}${text.slice(pos + 1)}`);
save();
process.exit(0);
