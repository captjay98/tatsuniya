#!/usr/bin/env node
// CORP 1.7 (CORP-R7.8, CORP-R3.2; property CORP-P14): the tale sync check.
//   node scripts/check-tale-sync.mjs [--root <dir>]
// For every tale file (public/data/tales/*.json except index.json, and mocks/theater/data/tales/*.json):
//   1. review.haSha256 equals the CORP-R3.2 hash (SHA-256 of beats.map(b => b.ha.trim()).join("\n"), via haHash);
//   2. when a sibling `<name>-inline.js` exists, it is byte for byte `window.TATSUNIYA_INITIAL_TALE = <JSON, 2-space>;\n`
//      of that JSON, so one changed byte of either file fails.
// The older mock-only content checks (cross-tale audio, ellipsis cuts, coverage of corpus/candidates/auta-dodo.md,
// the bracketed English sentence) still run when the mock and its source file exist under the root.
// Exit 0 clean, 1 a check failed, 2 usage or read error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { haHash } from "../src/lib/tale-core.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const PREFIX = "window.TATSUNIYA_INITIAL_TALE = ";
const die = (msg) => { process.stderr.write(`check-tale-sync: ${msg}\n`); process.exit(2); };

let root = path.resolve(here, "..");
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--root") { const v = argv[++i]; if (!v) die("--root needs a directory"); root = path.resolve(v); }
  else die(`unknown argument ${argv[i]}. Usage: node scripts/check-tale-sync.mjs [--root <dir>]`);
}
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) die(`root ${root} is not a directory`);

const readText = (rel) => {
  try { return fs.readFileSync(path.join(root, rel), "utf8"); } catch (e) { return die(`cannot read ${rel}: ${e instanceof Error ? e.message : e}`); }
};
const readJson = (rel) => {
  try { return JSON.parse(readText(rel)); } catch (e) { return die(`cannot parse ${rel}: ${e instanceof Error ? e.message : e}`); }
};
const listJson = (dir, skip = []) => {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((f) => f.endsWith(".json") && !skip.includes(f)).sort().map((f) => `${dir}/${f}`);
};

const faults = [];
const fault = (file, message) => faults.push(`${file}: ${message}`);
const files = [...listJson("public/data/tales", ["index.json"]), ...listJson("mocks/theater/data/tales")];

for (const file of files) {
  const tale = readJson(file);
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  if (!beats.length || !beats.every((b) => typeof b?.ha === "string")) {
    fault(file, "beats[].ha must be strings, so the haSha256 cannot be checked");
  } else {
    const want = haHash(beats);
    const have = tale?.review?.haSha256;
    if (!/^[0-9a-f]{64}$/.test(have ?? "")) fault(file, `review.haSha256 must be a 64-char lowercase hex digest (got ${JSON.stringify(have)})`);
    else if (have !== want) fault(file, `review.haSha256 ${have} differs from the CORP-R3.2 hash ${want}`);
  }
  const inlineRel = file.replace(/\.json$/, "-inline.js");
  if (fs.existsSync(path.join(root, inlineRel))) {
    const want = `${PREFIX}${JSON.stringify(tale, null, 2)};\n`;
    if (readText(inlineRel) !== want) fault(inlineRel, `differs from ${path.basename(file)} (expected exactly the JSON wrapped in ${PREFIX.trim()} ...;)`);
  }
}

// Older content checks for the mock auta-dodo, kept as they were; they need the transcript candidate file.
const mockRel = "mocks/theater/data/tales/86-auta-da-dodo.json";
const sourceRel = "corpus/candidates/auta-dodo.md";
let matched = 0;
let total = 0;
if (files.includes(mockRel) && fs.existsSync(path.join(root, sourceRel))) {
  const tale = readJson(mockRel);
  for (const beat of tale.beats) {
    if (String(beat.audio || "").includes("29/02.wav")) fault(mockRel, `beat ${beat.n} must not reference audio/29/02.wav`);
    for (const k of ["ha", "colonial1913", "en"]) if (String(beat[k]).includes("...")) fault(mockRel, `beat ${beat.n} ${k} must not contain '...' omissions`);
    const haTokens = beat.ha.split(/\s+/).filter(Boolean);
    const wordTokens = beat.words.map((w) => w.w);
    if (JSON.stringify(wordTokens) !== JSON.stringify(haTokens)) fault(mockRel, `beat ${beat.n} words[] must cover 100% of beat.ha tokens`);
  }
  const md = readText(sourceRel);
  const srcParas = md.split("## Hausa (original 1914 spelling, OCR)")[1].trim().split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const tokenize = (s) => s.toLowerCase().replace(/[^a-z0-9ɓɗƙƴ’'-]+/gi, " ").trim().split(/\s+/).filter(Boolean);
  if (tale.beats.length !== srcParas.length) fault(mockRel, "beat count must match the main-telling paragraphs");
  srcParas.forEach((p, idx) => {
    const src = tokenize(p);
    const got = tokenize(tale.beats[idx]?.colonial1913 ?? "");
    total += src.length;
    if (JSON.stringify(src) !== JSON.stringify(got)) fault(mockRel, `beat ${idx + 1} colonial1913 must match 100% of source paragraph ${idx + 1}`);
    else matched += got.length;
  });
  const bracket = "[But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]";
  tale.beats.forEach((b, i) => {
    if (i === 3 ? !b.en.includes(bracket) : b.en.includes(bracket.slice(0, 18))) fault(mockRel, `the bracketed tail sentence must sit in beat 4 only (beat ${i + 1})`);
  });
  if (!tale.beats[4]?.en.includes("Go to where Dodo is, and see if he be alive or not, to him who has killed him I will give ten Slaves.")) fault(mockRel, "beat 5 English must include the King's order to his Soldiers");
  if (!tale.beats[5]?.ha.includes("To, ka tafi gidan, ka duba, idan yaro na nan, a zo da shi.")) fault(mockRel, "beat 6 Hausa must include 'To, ka tafi gidan, ka duba...'");
}

if (faults.length) {
  for (const f of faults) process.stdout.write(`FAIL ${f}\n`);
  process.stdout.write(`check-tale-sync: ${files.length} tale file(s) checked, ${faults.length} fault(s)\n`);
  process.exit(1);
}
process.stdout.write(`PASS check-tale-sync: ${files.length} tale file(s) (${files.map((f) => path.basename(f)).join(", ")}): hash is CORP-R3.2, inline fallbacks exact${total ? `, mock Hausa coverage=${matched}/${total}` : ""}\n`);
