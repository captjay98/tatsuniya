// DEPLOY 1.3 (the gate behind `npm run verify`). Usage: node scripts/verify.mjs [--steps <json file>]
// Exit: 0 every built step passed, 1 a step failed, 2 usage or read error.
// A step with `notBuilt` is printed as SKIPPED and is never counted as a pass.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const bin = (name) => path.join(root, "node_modules/.bin", name);
const hasTests = (dir) => fs.existsSync(path.join(root, dir));

const scriptStep = (name, script, why) =>
  fs.existsSync(path.join(root, script)) ? { name, cmd: [node, script] } : { name, notBuilt: `${script}, ${why}` };

export const STEPS = [
  { name: "hook-tests", cmd: [node, ".kiro/hooks/tests/run.mjs"] },
  { name: "check-pins", cmd: [node, "scripts/check-pins.mjs"] },
  // READ 8.6: bundle-budget measures dist/, and bundle-budget.test.mjs measures the real build, so build first.
  { name: "build", cmd: [bin("vite"), "build"] },
  // LIB 3.2 review B-1: the built worker gets a content-hash cache name and the list of hashed assets.
  { name: "stamp-sw", cmd: [node, "scripts/stamp-sw.mjs"] },
  // MKT 7.2: sitemap.xml, robots.txt and the JSON-LD type check over the built pages (neither file is a hashed asset).
  { name: "make-seo", cmd: [node, "scripts/make-seo.mjs"] },
  { name: "script-tests", cmd: [node, "--test", ...fs.readdirSync(path.join(root, "scripts/tests")).filter((f) => f.endsWith(".test.mjs")).map((f) => `scripts/tests/${f}`)] },
  // The remaining TATSU-R5.1 commands.
  { name: "check-tale-sync", cmd: [node, "scripts/check-tale-sync.mjs"] },
  { name: "viewport-units", cmd: [node, "scripts/check-viewport-units.mjs"] }, // src, and dist when it exists (SF8)
  { name: "traceability", cmd: [node, "scripts/traceability.mjs", "--check"] },
  { name: "kiro-ready", cmd: [node, "scripts/kiro-ready.mjs"] }, // static only; never --live
  scriptStep("verify-interfaces", "scripts/verify-interfaces.mjs", "IFACE 1.1"),
  { name: "types", cmd: [bin("tsc"), "--noEmit"] },
  hasTests("tests/unit") || hasTests("tests/property")
    ? { name: "unit-tests", cmd: [bin("vitest"), "run"] }
    : { name: "unit-tests", notBuilt: "no tests/unit or tests/property yet" },
  { name: "e2e", cmd: [bin("playwright"), "test"] },
  // LIB 3.2 review SF-5: the production path (vite preview of the stamped build), after the build above.
  { name: "e2e-preview", cmd: [bin("playwright"), "test", "-c", "playwright.preview.config.ts"] },
  scriptStep("verify-tales", "scripts/verify-tales.mjs", "CORP 2.1"),
  // CORP 4.7 (CORP-R6.1): human narration needs docs/narration/<slug>.md; passes while no tale has human audio.
  { name: "narration-rights", cmd: [node, "scripts/check-narration-rights.mjs", "--all"] },
  scriptStep("bundle-budget", "scripts/bundle-budget.mjs", "READ 8.3"),
  // MKT 7.4: the marketing budgets of config/marketing.json, per built route; the reader's 200 KB stays in bundle-budget.
  scriptStep("marketing-budget", "scripts/marketing-budget.mjs", "MKT 7.4"),
  // DEPLOY 3.4: the owner adds the migration (.kiroignore denies *.sql to the engineer). SKIPPED, never a pass, until then.
  fs.existsSync(path.join(root, "migrations/0001_waitlist_reports.sql"))
    ? { name: "migration-0001", cmd: [bin("vitest"), "run", "tests/unit/NoPersonalDataTest.ts"] }
    : { name: "migration-0001", notBuilt: "owner adds migrations/0001_waitlist_reports.sql from docs/owner-sql-0001-waitlist-reports.md" },
];

export function runSteps(steps, { log = console.log, cwd = root } = {}) {
  const failed = [];
  const skipped = [];
  for (const s of steps) {
    if (s.notBuilt) { skipped.push(s.name); log(`SKIPPED ${s.name} (not built: ${s.notBuilt})`); continue; }
    log(`RUN ${s.name}: ${s.cmd.join(" ")}`);
    const r = spawnSync(s.cmd[0], s.cmd.slice(1), { cwd, stdio: "inherit" });
    if (r.error || r.status !== 0) { failed.push(s.name); log(`FAIL ${s.name}${r.error ? ` (${r.error.code ?? r.error.message})` : ` (exit ${r.status})`}`); }
    else log(`PASS ${s.name}`);
  }
  log(`verify: ${steps.length - failed.length - skipped.length} passed, ${failed.length} failed, ${skipped.length} skipped`);
  return { code: failed.length ? 1 : 0, failed, skipped };
}

function main(argv) {
  let steps = STEPS;
  if (argv.length) {
    if (argv[0] !== "--steps" || !argv[1]) { console.error("usage: node scripts/verify.mjs [--steps <json file>]"); return 2; }
    try { steps = JSON.parse(fs.readFileSync(argv[1], "utf8")); } catch (e) { console.error(`cannot read steps: ${e.message}`); return 2; }
  }
  return runSteps(steps).code;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
