import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** Repo root: $TATSU_ROOT (tests) or three levels above this file. */
export const repoRoot = () => process.env.TATSU_ROOT || path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

const git = (root, args) => spawnSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

/** Files that are modified, deleted, staged or untracked (not ignored), relative to the root. */
export function changedFiles(root) {
  const set = new Set();
  for (const args of [["ls-files", "-m", "-o", "-d", "--exclude-standard", "-z"], ["diff", "--cached", "--name-only", "-z"]]) {
    const r = git(root, args);
    if (r.status === 0) for (const f of r.stdout.split("\0")) if (f) set.add(f);
  }
  return [...set].sort();
}

// What a green run does NOT depend on: ticking a task, the logs the hooks write, the devlog, generated tables.
const NOT_FINGERPRINTED = [/^\.kiro\/specs\/[^/]+\/tasks\.md$/i, /^\.kiro\/hooks\/logs\//, /^docs\/(?:devlog|kiro-usage-log|kiro-usage-tracker|traceability)\.md$/];
export const isFingerprinted = (rel) => !NOT_FINGERPRINTED.some((re) => re.test(rel));

/** SHA-256 over HEAD and every changed file's path and content (size and mtime for files over 2 MB). */
export function fingerprint(root) {
  const h = crypto.createHash("sha256");
  h.update(`head:${git(root, ["rev-parse", "HEAD"]).stdout.trim()}\n`);
  for (const rel of changedFiles(root).filter(isFingerprinted)) {
    const abs = path.join(root, rel);
    let line;
    try {
      const st = fs.statSync(abs);
      if (!st.isFile()) continue;
      line = st.size > 2 * 1024 * 1024 ? `${rel}:${st.size}:${Math.floor(st.mtimeMs)}` : `${rel}:${crypto.createHash("sha256").update(fs.readFileSync(abs)).digest("hex")}`;
    } catch {
      line = `${rel}:deleted`;
    }
    h.update(line + "\n");
  }
  return h.digest("hex");
}

export const stateDir = (root) => process.env.TATSU_STATE_DIR || path.join(root, ".kiro/hooks/logs");
export const logDir = (root) => process.env.TATSU_LOG_DIR || path.join(root, ".kiro/hooks/logs");
export const greenFile = (root) => process.env.TATSU_GREEN_FILE || path.join(root, ".kiro/hooks/logs/green.json");

export function readGreen(root) {
  try {
    const g = JSON.parse(fs.readFileSync(greenFile(root), "utf8"));
    return typeof g?.fingerprint === "string" ? g : null;
  } catch {
    return null;
  }
}

/** Ticked and open tasks across every spec's tasks.md. */
export function taskCounts(root) {
  let ticked = 0;
  let open = 0;
  const dir = path.join(root, ".kiro/specs");
  if (fs.existsSync(dir)) {
    for (const s of fs.readdirSync(dir)) {
      const f = path.join(dir, s, "tasks.md");
      if (!fs.existsSync(f)) continue;
      const t = fs.readFileSync(f, "utf8");
      ticked += (t.match(/^\s*[-*]\s*\[[xX]\]\s/gm) || []).length;
      open += (t.match(/^\s*[-*]\s*\[ \]\s/gm) || []).length;
    }
  }
  return { ticked, open };
}
