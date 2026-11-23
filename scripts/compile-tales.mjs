#!/usr/bin/env node
// CORP 3.2 (CORP-R2.6, R2.7, R3.2, R3.7): compile one tale from its clean transcript.
//   node scripts/compile-tales.mjs --tale <slug> [--check] [--root <dir>]
// Reads corpus/candidates.json, corpus/launch.json, corpus/clean/<slug>.json (proofread transcript),
// corpus/clean/<slug>.boko.md (the change list) and config/fright.json; writes public/data/tales/<slug>.json.
// --check compiles in memory and fails if the file differs. Exit 0 ok, 1 a check failed or an input is missing, 2 usage error.
// The all-tales build and index.json are CORP 3.3; until then --tale is required.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileTale, parseBoko } from "../src/lib/compile-tale.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const usage = (msg) => { process.stderr.write(`compile-tales: ${msg}\nUsage: node scripts/compile-tales.mjs --tale <slug> [--check] [--root <dir>]\n`); process.exit(2); };
const fail = (msg) => { process.stderr.write(`compile-tales: ${msg}\n`); process.exit(1); };

let root = path.resolve(here, "..");
let slug = null;
let check = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--check") check = true;
  else if (a === "--tale") { slug = argv[++i] ?? null; if (!slug || slug.startsWith("--")) usage("--tale needs a slug"); }
  else if (a === "--root") { const v = argv[++i]; if (!v) usage("--root needs a directory"); root = path.resolve(v); }
  else usage(`unknown argument ${a}`);
}
if (!slug) usage("compiling every tale is not built yet (CORP 3.3); pass --tale <slug>");
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) usage(`root ${root} is not a directory`);

const readText = (rel) => {
  try { return fs.readFileSync(path.join(root, rel), "utf8"); } catch { return fail(`cannot read ${rel} (missing file)`); }
};
const readJson = (rel) => {
  const text = readText(rel);
  try { return JSON.parse(text); } catch (e) { return fail(`${rel} is not valid JSON: ${e instanceof Error ? e.message : e}`); }
};

const candidates = readJson("corpus/candidates.json");
const candidate = candidates.find((c) => c.id === slug);
if (!candidate) fail(`${slug} is not in corpus/candidates.json`);
if (candidate.launch !== "locked" && candidate.launch !== "stretch") fail(`${slug} is not in the launch set (launch: ${JSON.stringify(candidate.launch)})`);
const launch = readJson("corpus/launch.json");
const transcript = readJson(`corpus/clean/${slug}.json`);
if (transcript.slug !== slug || !Array.isArray(transcript.paragraphs)) fail(`corpus/clean/${slug}.json must have slug "${slug}" and a paragraphs array`);
let changes;
try { changes = parseBoko(readText(`corpus/clean/${slug}.boko.md`)); } catch (e) { fail(`corpus/clean/${slug}.boko.md: ${e instanceof Error ? e.message : e}`); }
const fright = readJson("config/fright.json");

let result;
try {
  result = compileTale({ candidate, launchEntry: launch.tales?.[slug], transcript: { editorialNotes: [], ...transcript }, changes, fright });
} catch (e) {
  fail(`${slug}: ${e instanceof Error ? e.message : e}`);
}
const rel = `public/data/tales/${slug}.json`;
const text = `${JSON.stringify(result.tale, null, 2)}\n`;

if (check) {
  let have = null;
  try { have = fs.readFileSync(path.join(root, rel), "utf8"); } catch { /* absent */ }
  if (have !== text) fail(`${rel} ${have === null ? "does not exist and" : ""} differs from a fresh compile`);
  process.stdout.write(`compile-tales: ${rel} matches a fresh compile\n`);
  process.exit(0);
}
fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
fs.writeFileSync(path.join(root, rel), text);
process.stdout.write(`compile-tales: ${slug}: ${result.tale.beats.length} beats -> ${rel}\n`);
process.stdout.write(`compile-tales: placeholders to replace in later tasks:\n${result.placeholders.map((p) => `  - ${p}`).join("\n")}\n`);
process.exit(0);
