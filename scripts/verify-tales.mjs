#!/usr/bin/env node
// CORP 2.1, 2.3 (CORP-R7.1 to R7.5, R7.7): the verify-tales gate.
//   node scripts/verify-tales.mjs [--viewport] [--root <dir>] [--json]
// Checks every public/data/tales/*.json (not index.json) and mocks/theater/data/tales/*.json: schema, parity, hash,
// fright budget, audio, NFC, plus the self-hosted fonts. One line per fault. Exit 0 clean, 1 a check failed, 2 usage or read error.
// Also (CORP 5.1, 5.3): the scene rule and the pack budget from config/pack.json, for compiled tales; scene guideline
// misses print as warnings and never fail. Not done here: --viewport (CORP 2.2), the animation-asset checks (CORP-R10).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifyTale } from "./lib/verify-tales.mjs";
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
if (viewport) die("--viewport is not available yet: the hotspot bounds check is CORP 2.2 and needs a running reader");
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

if (json) {
  process.stdout.write(`${JSON.stringify(faults, null, 2)}\n`);
} else {
  for (const f of faults) {
    process.stdout.write(`${f.file}:${f.beat ? ` beat ${f.beat}:` : ""} [${f.check}] ${f.path ? `${f.path}: ` : ""}${f.message}\n`);
  }
  for (const w of warnings) process.stdout.write(`${w.file}: warning ${w.path}: ${w.message}\n`);
  process.stdout.write("viewport: skipped (pass --viewport to run the hotspot bounds check; CORP 2.2)\n");
  process.stdout.write(`verify-tales: ${files.length} tale file(s) checked, ${faults.length} fault(s), ${warnings.length} warning(s)\n`);
}
process.exit(faults.length ? 1 : 0);
