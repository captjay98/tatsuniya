import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { TREE_SCAN_GUARDS, inScope } from "./guard-scopes.mjs";
import { verifyManifest } from "./manifest-lib.mjs";
import { changedFiles, fingerprint, greenFile } from "./tree-lib.mjs";

/**
 * The verification post-task-verify (PostTaskExec) and stop-gate (Stop) both run. FAST SCOPE: a step runs only
 * when what changed can affect it, so a turn that touched one doc does not pay for the whole suite
 * (kira lesson H-10: a gate that always ran everything took minutes before it reported a seconds-long problem).
 * Order: the cheap, decisive steps first (manifest, tree scan); on a failure there the gate stops and reports.
 * A step that cannot run yet (nothing built, dependencies not installed) is SKIP, never PASS.
 *   manifest      SHA-256 manifest of .kiro/hooks/** and .kiroignore (protect-kiro's backstop)
 *   tree-scan     every changed file through the content guards in scope (catches writes made through the shell)
 *   json          every changed .json parses
 *   hook-suite    node .kiro/hooks/tests/run.mjs              only if .kiro/hooks changed (or --full)
 *   traceability  node scripts/traceability.mjs --check       only if a spec or the table changed
 *   tale-sync     node scripts/check-tale-sync.mjs            only if tales, corpus or the script changed
 *   verify-tales  node scripts/verify-tales.mjs               only if public tale data changed (SKIP until built)
 *   unit-tests    npm test                                    only if src/ or tests/ changed (SKIP until scaffolded)
 *   bundle-budget node scripts/bundle-budget.mjs              only if src/ changed (SKIP until built and dist/ exists)
 */

export const TREE_SCAN_EXT = /\.(?:md|json|jsonc|ya?ml|sh|txt|js|mjs|ts|tsx|jsx|css|scss|html|toml|webmanifest)$|(?:^|\/)(?:_headers|\.env\.[\w.-]+)$/i;
const SLOW_FILE = 300_000;

function ignoreList(root) {
  const f = path.join(root, ".kiro/hooks/tree-scan.ignore");
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

export function treeScan(root, changed) {
  const ignore = new Set(ignoreList(root));
  const problems = [];
  for (const rel of changed) {
    const abs = path.join(root, rel);
    if (rel.startsWith(".kiro/hooks/") || ignore.has(rel) || !TREE_SCAN_EXT.test(rel) && !/(?:^|\/)\.env(?:\.|$)/.test(rel)) continue;
    let content;
    try {
      const st = fs.statSync(abs);
      if (!st.isFile() || st.size > SLOW_FILE) continue;
      content = fs.readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    const payload = JSON.stringify({ tool_name: "write", tool_input: { path: rel, content } });
    for (const g of TREE_SCAN_GUARDS) {
      if (!inScope(g, rel)) continue;
      const r = spawnSync(process.execPath, [path.join(root, `.kiro/hooks/scripts/${g}.mjs`)], {
        input: payload, encoding: "utf8", cwd: root, env: { ...process.env, HOOK_TEST: "1", TATSU_TREE_SCAN: "1" },
      });
      if (r.status !== 0) problems.push(`${rel}: ${(r.stderr || "").trim().split("\n")[0] || `${g} exited ${r.status}`}`);
    }
  }
  return problems;
}

const sh = (root, args, timeout = 600_000) => {
  const r = spawnSync(process.execPath, args, { cwd: root, encoding: "utf8", timeout, env: { ...process.env, HOOK_TEST: "" } });
  return { ok: r.status === 0, out: `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-12).join("\n") };
};
const exists = (root, p) => fs.existsSync(path.join(root, p));
const any = (changed, re) => changed.some((f) => re.test(f));

/** The steps for a set of changed files. Pure: nothing runs here. */
export function plan(changed, { full = false, root = process.cwd() } = {}) {
  const steps = [];
  const add = (id, label, canRun, skip) => steps.push({ id, label, canRun, skip });
  add("manifest", "manifest of protected files (.kiro/hooks/**, .kiroignore)", true);
  add("tree-scan", "tree scan of changed files through the content guards", true);
  add("json", "changed JSON files parse", true);
  if (full || any(changed, /^\.kiro\/hooks\/(?!logs\/)/)) add("hook-suite", "hook suite (node .kiro/hooks/tests/run.mjs)", true);
  if (full || any(changed, /^(?:\.kiro\/specs\/|docs\/traceability\.md$|scripts\/traceability\.mjs$)/)) {
    add("traceability", "traceability --check", exists(root, "scripts/traceability.mjs"), "scripts/traceability.mjs does not exist");
  }
  if (full || any(changed, /^(?:mocks\/theater\/data\/tales\/|corpus\/|scripts\/check-tale-sync\.mjs$)/)) {
    add("tale-sync", "check-tale-sync", exists(root, "scripts/check-tale-sync.mjs"), "scripts/check-tale-sync.mjs does not exist");
  }
  if (full || any(changed, /^(?:public\/data\/tales\/|corpus\/(?:clean|proofread)\/)/)) {
    add("verify-tales", "verify-tales", exists(root, "scripts/verify-tales.mjs"), "scripts/verify-tales.mjs is not built yet (planned)");
  }
  if (full || any(changed, /^(?:src|tests)\//)) {
    const pkg = exists(root, "package.json") ? JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")) : null;
    add("unit-tests", "unit tests (npm test)", !!pkg?.scripts?.test && exists(root, "node_modules"), "no package.json test script or node_modules yet: the app is not scaffolded");
  }
  if (full || any(changed, /^src\//)) {
    add("bundle-budget", "bundle budget (reader JS under 200 KB gzipped)", exists(root, "scripts/bundle-budget.mjs") && exists(root, "dist"), "scripts/bundle-budget.mjs or dist/ does not exist yet");
  }
  return steps;
}

/** Run one step. @returns {{status: "PASS"|"FAIL"|"SKIP", detail: string}} */
export function runStep(step, root, changed = []) {
  if (!step.canRun) return { status: "SKIP", detail: step.skip || "cannot run yet" };
  const res = (ok, detail = "") => ({ status: ok ? "PASS" : "FAIL", detail });
  switch (step.id) {
    case "manifest": {
      const p = verifyManifest(root);
      return res(p.length === 0, p.join("\n"));
    }
    case "tree-scan": {
      const p = treeScan(root, changed);
      return res(p.length === 0, p.slice(0, 12).map((x) => `- ${x}`).join("\n"));
    }
    case "json": {
      const bad = [];
      for (const f of changed.filter((x) => x.endsWith(".json") && !x.startsWith(".kiro/hooks/fixtures/"))) {
        try {
          if (fs.existsSync(path.join(root, f))) JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
        } catch (e) {
          bad.push(`- ${f}: ${e.message}`);
        }
      }
      return res(bad.length === 0, bad.join("\n"));
    }
    case "hook-suite": { const r = sh(root, [".kiro/hooks/tests/run.mjs"]); return res(r.ok, r.out); }
    case "traceability": { const r = sh(root, ["scripts/traceability.mjs", "--check"]); return res(r.ok, r.out); }
    case "tale-sync": { const r = sh(root, ["scripts/check-tale-sync.mjs"]); return res(r.ok, r.out); }
    case "verify-tales": { const r = sh(root, ["scripts/verify-tales.mjs"]); return res(r.ok, r.out); }
    case "bundle-budget": { const r = sh(root, ["scripts/bundle-budget.mjs"]); return res(r.ok, r.out); }
    case "unit-tests": {
      const r = spawnSync("npm", ["test", "--silent"], { cwd: root, encoding: "utf8", timeout: 600_000 });
      return res(r.status === 0, `${r.stdout || ""}${r.stderr || ""}`.trim().split("\n").slice(-12).join("\n"));
    }
    default:
      return { status: "SKIP", detail: `unknown step ${step.id}` };
  }
}

/**
 * Run the gate. `force` ("pass" | "fail") is honoured only when HOOK_TEST=1, so the suite can exercise the
 * stop-gate retry cap without running real steps.
 * @returns {{ failed: string[], lines: string[] }}
 */
export function runGate(root, { dry = false, full = false } = {}) {
  const changed = changedFiles(root);
  const steps = plan(changed, { full, root });
  const lines = [];
  const failed = [];
  if (dry) {
    for (const s of steps) lines.push(`would run: ${s.id}: ${s.label}${s.canRun ? "" : ` (would SKIP: ${s.skip})`}`);
    return { failed, lines };
  }
  const force = process.env.HOOK_TEST === "1" ? process.env.TATSU_GATE_FORCE : undefined;
  if (force === "pass") return { failed, lines: ["PASS forced (test)"] };
  if (force === "fail") return { failed: ["forced failure (test)"], lines: ["FAIL forced (test)"] };
  for (const s of steps) {
    const r = runStep(s, root, changed);
    lines.push(`${r.status} ${s.label}${r.status === "SKIP" ? `: ${r.detail}` : ""}`);
    if (r.status === "FAIL") {
      failed.push(`${s.label}:\n${r.detail}`);
      if (s.id === "manifest" || s.id === "tree-scan") {
        lines.push("(stopped after a cheap-step failure: fix it, the slower steps run next time)");
        break;
      }
    }
  }
  return { failed, lines };
}

export function recordGreen(root, lines) {
  const file = greenFile(root);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ at: new Date().toISOString(), fingerprint: fingerprint(root), steps: lines }) + "\n");
}
