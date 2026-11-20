import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { verifyManifest } from "./manifest-lib.mjs";
import { fingerprint, readGreen, repoRoot, taskCounts } from "./tree-lib.mjs";

/**
 * build-state (SessionStart and PostCompact). Prints where the build stands so a fresh or compacted session starts
 * from durable state instead of memory: devlog tail, git, task counts, the next open tasks, the manifest, the last
 * green run. STDOUT is meant for the model's context. Facts only; it claims nothing about what ran.
 */
const root = repoRoot();
const git = (...a) => spawnSync("git", ["-C", root, ...a], { encoding: "utf8" }).stdout?.trim() ?? "";
const out = [];
out.push(`## Tatsuniya build state (${new Date().toISOString().slice(0, 16)}Z)`);
out.push("Workspace must be the tatsuniya/ folder for the hooks to fire. Never claim a hook ran unless a log line or a block message shows it.");
const devlog = path.join(root, "docs/devlog.md");
if (fs.existsSync(devlog)) out.push("### docs/devlog.md (last 15 lines before '## Next')", ...fs.readFileSync(devlog, "utf8").split("\n## Next")[0].trimEnd().split("\n").slice(-15));
else out.push("docs/devlog.md does not exist yet.");
out.push("### git", `branch: ${git("branch", "--show-current")}`, git("log", "--oneline", "-n", "5"), `uncommitted files: ${git("status", "--porcelain").split("\n").filter(Boolean).length}`);
const { ticked, open } = taskCounts(root);
out.push(`### tasks: ${ticked} ticked, ${open} open`);
const specs = path.join(root, ".kiro/specs");
const next = [];
if (fs.existsSync(specs)) {
  for (const s of fs.readdirSync(specs).sort()) {
    const f = path.join(specs, s, "tasks.md");
    if (!fs.existsSync(f)) continue;
    for (const l of fs.readFileSync(f, "utf8").split("\n")) if (/^\s*[-*]\s*\[ \]\s/.test(l) && next.length < 5) next.push(`${s}: ${l.trim().slice(0, 110)}`);
  }
}
if (next.length) out.push("### next open tasks", ...next);
const m = verifyManifest(root);
out.push(`### hooks manifest: ${m.length ? `MISMATCH (${m.length}): ${m.slice(0, 3).join("; ")}` : "matches"}`);
const g = readGreen(root);
out.push(`### last green run: ${g ? `${g.at}, ${g.fingerprint === fingerprint(root) ? "tree unchanged since" : "tree changed since"}` : "none recorded"}`);
out.push("Rules: red first; never edit .kiro/hooks to get past a block; tale text only from the proofread transcript; a task is ticked only after post-task-verify is green.");
console.log(out.join("\n"));
