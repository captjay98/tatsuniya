#!/usr/bin/env node
// CORP 3.2 (CORP-R2.6, R2.7, R3.2, R3.7): compile one tale from its clean transcript.
//   node scripts/compile-tales.mjs --tale <slug> [--check] [--root <dir>]
// Reads corpus/candidates.json, corpus/launch.json, corpus/clean/<slug>.json (proofread transcript),
// corpus/clean/<slug>.boko.md (the change list) and config/fright.json; writes public/data/tales/<slug>.json.
// --check compiles in memory and fails if the file differs. Exit 0 ok, 1 a check failed or an input is missing, 2 usage error.
// --index [--release] [--check] builds public/data/tales/index.json from the compiled tales (CORP 3.3); --release fails
// when a locked tale has no compiled file. Compiling every tale in one run is not built: pass --tale per tale.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileTale, parseBoko, mergeEnrichment, ownedView } from "../src/lib/compile-tale.js";
import { buildIndex } from "../src/lib/build-catalogue.js";
import { readCatalogue } from "./lib/catalogue.mjs";
import { loadPackConfig } from "./lib/pack-config.mjs";
import { checkPackBudget, listPackFiles } from "./lib/pack-budget.mjs";
import { checkTaleDone } from "./lib/tale-done.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const usage = (msg) => { process.stderr.write(`compile-tales: ${msg}\nUsage: node scripts/compile-tales.mjs --tale <slug> [--check] [--root <dir>]\n`); process.exit(2); };
const fail = (msg) => { process.stderr.write(`compile-tales: ${msg}\n`); process.exit(1); };

let root = path.resolve(here, "..");
let slug = null;
let check = false;
let indexMode = false;
let release = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--check") check = true;
  else if (a === "--index") indexMode = true;
  else if (a === "--release") release = true;
  else if (a === "--tale") { slug = argv[++i] ?? null; if (!slug || slug.startsWith("--")) usage("--tale needs a slug"); }
  else if (a === "--root") { const v = argv[++i]; if (!v) usage("--root needs a directory"); root = path.resolve(v); }
  else usage(`unknown argument ${a}`);
}
if (indexMode && slug) usage("--index and --tale cannot be combined");
if (release && !indexMode) usage("--release applies to --index only");
if (!slug && !indexMode) usage("pass --tale <slug> to compile one tale, or --index to build public/data/tales/index.json");
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) usage(`root ${root} is not a directory`);

const readText = (rel) => {
  try { return fs.readFileSync(path.join(root, rel), "utf8"); } catch { return fail(`cannot read ${rel} (missing file)`); }
};
const readJson = (rel) => {
  const text = readText(rel);
  try { return JSON.parse(text); } catch (e) { return fail(`${rel} is not valid JSON: ${e instanceof Error ? e.message : e}`); }
};

if (indexMode) buildCatalogueIndex();

function dirBytes(rel) {
  let total = 0;
  const walk = (d) => {
    let names = [];
    try { names = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of names) e.isDirectory() ? walk(path.join(d, e.name)) : (total += fs.statSync(path.join(d, e.name)).size);
  };
  walk(path.join(root, rel));
  return total;
}

// CORP 3.3: index.json from candidates.json, launch.json and the compiled tales. Compiles nothing.
// packBytes is the tale JSON plus public/audio/<slug>/ only, until the pack builder (interfaces 7.2) exists.
function buildCatalogueIndex() {
  const candidates = readJson("corpus/candidates.json");
  try { readCatalogue(root); } catch (e) {
    const n = (k) => candidates.filter((c) => c.launch === k).length;
    fail(`${e instanceof Error ? e.message : String(e)} (counts: locked ${n("locked")}, stretch ${n("stretch")})`);
  }
  const launch = readJson("corpus/launch.json");
  const tales = {};
  const packBytes = {};
  for (const id of [...(launch.reviewOrder ?? []), ...(launch.stretchOrder ?? [])]) {
    const rel = `public/data/tales/${id}.json`;
    if (!fs.existsSync(path.join(root, rel))) continue;
    tales[id] = readJson(rel);
    packBytes[id] = fs.statSync(path.join(root, rel)).size + dirBytes(`public/audio/${id}`);
  }
  // CORP 9.11: a stretch tale gets its Read pack in the index only once check-tale-done says it is done.
  const done = (launch.stretchOrder ?? []).filter((id) => tales[id] && checkTaleDone(root, id).ok);
  let built;
  try { built = buildIndex({ candidates, launch, tales, packBytes, release, done }); } catch (e) { fail(e instanceof Error ? e.message : String(e)); }
  const rel = "public/data/tales/index.json";
  const text = `${JSON.stringify(built.index, null, 2)}\n`;
  if (check) {
    let have = null;
    try { have = fs.readFileSync(path.join(root, rel), "utf8"); } catch { /* absent */ }
    if (have !== text) fail(`${rel} ${have === null ? "does not exist and" : ""} differs from a fresh build`);
    process.stdout.write(`compile-tales: ${rel} matches a fresh build\n`);
    process.exit(0);
  }
  fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
  fs.writeFileSync(path.join(root, rel), text);
  process.stdout.write(`compile-tales: ${built.index.tales.length} entries -> ${rel}\n`);
  if (built.missing.length) process.stdout.write(`compile-tales: not in this index (no compiled file yet; --release would fail): ${built.missing.join(", ")}\n`);
  process.exit(0);
}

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

// Optional alignment map (owner decision 24 Nov 2026): corpus/align/<slug>.json, for paragraphs whose HA and EN
// sentence counts differ. Absent file = no map. Bad JSON fails loudly.
let alignment;
const alignRel = `corpus/align/${slug}.json`;
if (fs.existsSync(path.join(root, alignRel))) {
  try { alignment = JSON.parse(fs.readFileSync(path.join(root, alignRel), "utf8")); } catch (e) { fail(`alignment map ${alignRel} is not valid JSON: ${e instanceof Error ? e.message : e}`); }
}

let result;
try {
  result = compileTale({ candidate, launchEntry: launch.tales?.[slug], transcript: { editorialNotes: [], ...transcript }, changes, fright, alignment });
} catch (e) {
  fail(`${slug}: ${e instanceof Error ? e.message : e}`);
}
const rel = `public/data/tales/${slug}.json`;
let existing = null;
try { existing = JSON.parse(fs.readFileSync(path.join(root, rel), "utf8")); } catch { /* absent or unreadable: nothing to keep */ }
// Conductor ruling 24 Nov 2026: scenes, fright and per-beat enrichment are kept on write and left out of --check.
const finalTale = mergeEnrichment(result.tale, existing);
const text = `${JSON.stringify(finalTale, null, 2)}\n`;

// CORP 5.3 (CORP-R9.2): the pack must be inside config/pack.json before anything is written.
let packCfg;
try { packCfg = loadPackConfig(root); } catch (e) { fail(e instanceof Error ? e.message : String(e)); }
const packFaults = checkPackBudget(listPackFiles(finalTale, root, { jsonBytes: Buffer.byteLength(text) }).files, packCfg);
if (packFaults.length) fail(`${slug}: pack over budget:\n${packFaults.map((x) => `  ${x.message}`).join("\n")}`);

if (check) {
  const same = existing !== null && JSON.stringify(ownedView(existing)) === JSON.stringify(ownedView(result.tale));
  if (!same) fail(`${rel} ${existing === null ? "does not exist and" : ""} differs from a fresh compile (compiler-owned fields: colonial1913, en, ha, sourcePage, beat count and order, and every field outside scenes and fright)`);
  process.stdout.write(`compile-tales: ${rel} matches a fresh compile\n`);
  process.exit(0);
}
fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
fs.writeFileSync(path.join(root, rel), text);
process.stdout.write(`compile-tales: ${slug}: ${result.tale.beats.length} beats -> ${rel}\n`);
process.stdout.write(`compile-tales: placeholders to replace in later tasks:\n${result.placeholders.map((p) => `  - ${p}`).join("\n")}\n`);
process.exit(0);
