#!/usr/bin/env node
// Usage: node scripts/check-narration-rights.mjs <slug> [--root dir] [--audio]
//        node scripts/check-narration-rights.mjs --all [--root dir]
// Exit 0 ok, 1 agreement missing or incomplete, 2 usage (no slug, a bad slug, a missing --root value).
// --audio: applies only when the tale has human audio (files under public/audio/<slug>/ or beat.audio.kind "human").
// --all: checks every tale that has human audio; a repo with none passes. This is the `npm run verify` step.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SLUG, checkNarrationRights, humanAudioFiles, slugsWithHumanAudio } from "./lib/narration-rights.mjs";

const args = process.argv.slice(2);
const ri = args.indexOf("--root");
const all = args.includes("--all");
const slug = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--root");
const usage = () => { console.error("usage: check-narration-rights.mjs <slug> [--root dir] [--audio] | --all [--root dir]"); process.exit(2); };
if ((!slug && !all) || (ri >= 0 && !args[ri + 1])) usage();
if (slug && !SLUG.test(slug)) { console.error(`check-narration-rights: slug must match ${SLUG}`); process.exit(2); }
const root = ri >= 0 ? path.resolve(args[ri + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (all) {
  const slugs = slugsWithHumanAudio({ root });
  if (slugs.length === 0) { console.log("no human narration in the tree, nothing to refuse"); process.exit(0); }
  let bad = 0;
  for (const s of slugs) {
    const r = checkNarrationRights(s, { root, humanAudio: true });
    if (r.ok) console.log(`${s}: narration agreement recorded`);
    else { bad++; for (const p of r.problems) console.error(`REFUSED: ${p}`); }
  }
  process.exit(bad ? 1 : 0);
}
const has = humanAudioFiles(slug, { root }).length > 0;
if (args.includes("--audio") && !has) {
  console.log(`${slug}: no human audio, nothing to refuse`);
  process.exit(0);
}
const r = checkNarrationRights(slug, { root, humanAudio: has });
if (!r.ok) { for (const p of r.problems) console.error(`REFUSED: ${p}`); process.exit(1); }
console.log(`${slug}: narration agreement recorded`);
