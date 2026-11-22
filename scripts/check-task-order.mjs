// DEPLOY 1.4 (DEPLOY-P16). Usage: node scripts/check-task-order.mjs [--root <dir>] <spec> <task-id>
// Refuses a task of another spec while FRIGHT 0.1 is unticked or DEPLOY 1.2 is unticked.
// Exit: 0 allowed, 1 refused, 2 usage or read error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GATE_DEPLOY = new Set(["1.1", "1.2", "1.3", "1.4", "1.5"]);

export function isTicked(md, id) {
  const esc = id.replace(/\./g, "\\.");
  return new RegExp(`^- \\[x\\] ${esc}(\\s|$)`, "mi").test(md);
}

export function checkTaskOrder({ fright01, deploy12, spec, task }) {
  if (spec === "fright-engine" && task === "0.1") return { ok: true };
  if (spec === "deploy" && GATE_DEPLOY.has(task)) return { ok: true };
  if (!fright01) return { ok: false, reason: "FRIGHT 0.1 (the owner's hook patch) is not recorded as ticked" };
  if (!deploy12) return { ok: false, reason: "DEPLOY 1.2 (the local scaffold) is not ticked" };
  return { ok: true };
}

export function checkNoRemote(gitConfig) {
  return /^\s*\[remote\s+"/m.test(gitConfig) ? { ok: false, reason: "a git remote is configured" } : { ok: true };
}

export function checkNoNetworkWrite(scripts) {
  const bad = Object.entries(scripts ?? {}).filter(([, v]) => /\bgit\s+push\b|\bwrangler\s+(deploy|publish)\b|\bcurl\b.*-X\s*(POST|PUT)/i.test(v));
  return bad.length ? { ok: false, reason: `package script pushes or deploys: ${bad.map(([k]) => k).join(", ")}` } : { ok: true };
}

function main(argv) {
  let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const a = [...argv];
  const i = a.indexOf("--root");
  if (i >= 0) { if (!a[i + 1]) return usage(); root = path.resolve(a[i + 1]); a.splice(i, 2); }
  if (a.length !== 2) return usage();
  const [spec, task] = a;
  const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
  let fright01, deploy12;
  try {
    fright01 = isTicked(read(".kiro/specs/fright-engine/tasks.md"), "0.1");
    deploy12 = isTicked(read(".kiro/specs/deploy/tasks.md"), "1.2");
  } catch (e) { console.error(`cannot read task files: ${e.message}`); return 2; }
  const checks = [checkTaskOrder({ fright01, deploy12, spec, task })];
  try { checks.push(checkNoRemote(read(".git/config"))); } catch { /* no git dir: no remote */ }
  try { checks.push(checkNoNetworkWrite(JSON.parse(read("package.json")).scripts)); } catch { /* no package.json yet */ }
  const bad = checks.filter((c) => !c.ok);
  for (const c of bad) console.log(`refused: ${c.reason}`);
  if (!bad.length) console.log(`ok: ${spec} ${task}`);
  return bad.length ? 1 : 0;
}
function usage() { console.error("usage: node scripts/check-task-order.mjs [--root <dir>] <spec> <task-id>"); return 2; }

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
