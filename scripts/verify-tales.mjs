#!/usr/bin/env node
// CORP 2.1, 2.3 (CORP-R7.1 to R7.5, R7.7): the verify-tales gate.
//   node scripts/verify-tales.mjs [--viewport] [--root <dir>] [--json]
// Checks every public/data/tales/*.json (not index.json) and mocks/theater/data/tales/*.json: schema, parity, hash,
// fright budget, audio, NFC, plus the self-hosted fonts. One line per fault. Exit 0 clean, 1 a check failed, 2 usage or read error.
// Also (CORP 5.1, 5.3): the scene rule and the pack budget from config/pack.json, for compiled tales; scene guideline
// misses print as warnings and never fail. --viewport (CORP 2.2) runs tests/e2e/hotspot-bounds.spec.ts. Not done here: the animation-asset checks (CORP-R10).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { verifyTale, checkExternalRequests } from "./lib/verify-tales.mjs";
import { checkFonts } from "./lib/font-check.mjs";
import { loadPackConfig } from "./lib/pack-config.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const die = (msg) => { process.stderr.write(`verify-tales: ${msg}\n`); process.exit(2); };

let root = path.resolve(here, "..");
let json = false;
let viewport = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--json") json = true;
  else if (a === "--viewport") viewport = true;
  else if (a === "--root") { const v = argv[++i]; if (!v) die("--root needs a directory"); root = path.resolve(v); }
  else die(`unknown argument ${a}. Usage: node scripts/verify-tales.mjs [--viewport] [--root <dir>] [--json]`);
}
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) die(`root ${root} is not a directory`);

const readJson = (p) => {
  try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return die(`cannot read ${path.relative(root, p)}: ${e instanceof Error ? e.message : e}`); }
};
const fright = readJson(path.join(root, "config/fright.json"));
let pack;
try { pack = loadPackConfig(root); } catch (e) { die(e instanceof Error ? e.message : String(e)); }

const listJson = (dir, skip = []) => {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((f) => f.endsWith(".json") && !skip.includes(f)).sort().map((f) => path.join(dir, f));
};
const files = [
  ...listJson("public/data/tales", ["index.json"]).map((file) => ({ file, mock: false })),
  ...listJson("mocks/theater/data/tales").map((file) => ({ file, mock: true })),
];

const faults = [];
const warnings = [];
for (const { file, mock } of files) {
  const tale = readJson(path.join(root, file));
  faults.push(...verifyTale(tale, { file, mock, root, fright, pack, warnings }));
}
faults.push(...checkFonts(root));
faults.push(...checkExternalRequests(root));

// CORP 2.2 (CORP-R7.6): the hotspot bounds check, Playwright at 360x800 and 1440x900, only when asked. The spec is run
// from the repository that holds this script (it needs the dev server in playwright.config.ts), whatever --root says.
// VERIFY_TALES_PLAYWRIGHT names a stand-in runner script for tests; it is not a user option.
const SPEC = "tests/e2e/hotspot-bounds.spec.ts";
let viewportLine = "viewport: skipped (pass --viewport to run the hotspot bounds check; CORP 2.2)";
if (viewport) {
  const repo = path.resolve(here, "..");
  const stub = process.env.VERIFY_TALES_PLAYWRIGHT;
  const cmd = stub ? process.execPath : "npx";
  const args = stub ? [stub, "test", SPEC] : ["playwright", "test", SPEC];
  const r = spawnSync(cmd, args, { cwd: repo, encoding: "utf8", timeout: 600_000 });
  if (r.error || r.status === null) die(`cannot run Playwright for --viewport: ${r.error ? r.error.message : `signal ${r.signal}`}`);
  if (r.status === 0) viewportLine = `viewport: ok (${SPEC} at 360x800 and 1440x900)`;
  else if (stub && !fs.existsSync(stub)) die(`cannot run Playwright for --viewport: ${stub} not found`);
  else {
    const tail = `${r.stdout}${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, "").trim().split("\n").filter(Boolean).slice(-3).join(" | ");
    faults.push({ file: SPEC, check: "viewport", message: `Playwright exited ${r.status}: ${tail}`.slice(0, 400) });
    viewportLine = `viewport: failed (${SPEC})`;
  }
}

if (json) {
  process.stdout.write(`${JSON.stringify(faults, null, 2)}\n`);
} else {
  for (const f of faults) {
    process.stdout.write(`${f.file}:${f.beat ? ` beat ${f.beat}:` : ""} [${f.check}] ${f.path ? `${f.path}: ` : ""}${f.message}\n`);
  }
  for (const w of warnings) process.stdout.write(`${w.file}: warning ${w.path}: ${w.message}\n`);
  process.stdout.write(`${viewportLine}\n`);
  process.stdout.write(`verify-tales: ${files.length} tale file(s) checked, ${faults.length} fault(s), ${warnings.length} warning(s)\n`);
}
process.exit(faults.length ? 1 : 0);
