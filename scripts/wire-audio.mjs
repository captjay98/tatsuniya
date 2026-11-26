#!/usr/bin/env node
// Wire a tale's synthetic beat audio from public/audio/<slug>/manifest.json into public/data/tales/<slug>.json.
//   node scripts/wire-audio.mjs <slug> [--root <dir>]
// Only beats whose `audio` is null and whose file exists get a BeatAudio (kind "synthetic", provider and voice from the
// manifest, durationSec from ffprobe). Word timings are then scaled to the duration (estimated, not forced-aligned).
// Never touches tale text. Exit 0 ok, 1 a check failed, 2 usage.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { retimeWords } from "../src/lib/compile-tale.js";

const args = process.argv.slice(2);
const ri = args.indexOf("--root");
const slug = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--root");
if (!slug || !/^[a-z0-9-]+$/.test(slug) || (ri >= 0 && !args[ri + 1])) { console.error("usage: wire-audio.mjs <slug> [--root dir]"); process.exit(2); }
const root = ri >= 0 ? path.resolve(args[ri + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fail = (m) => { console.error(`wire-audio: ${m}`); process.exit(1); };

const talePath = path.join(root, `public/data/tales/${slug}.json`);
const dir = path.join(root, `public/audio/${slug}`);
let tale; let manifest;
try { tale = JSON.parse(fs.readFileSync(talePath, "utf8")); } catch { fail(`cannot read ${talePath}`); }
try { manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8")); } catch { fail(`cannot read ${dir}/manifest.json`); }
if (manifest.tale !== slug || manifest.label !== "synthetic") fail(`manifest is not synthetic audio for ${slug}`);

const probe = (file) => {
  const r = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", file], { encoding: "utf8" });
  const d = Number.parseFloat(r.stdout);
  if (r.status !== 0 || !(d > 0)) fail(`ffprobe could not read ${file}`);
  return Math.round(d * 1000) / 1000;
};

let wired = 0;
for (const e of manifest.entries ?? []) {
  const beat = tale.beats.find((b) => b.n === e.n);
  if (!beat) fail(`manifest entry ${e.n} has no beat`);
  if (!fs.existsSync(path.join(dir, e.file))) fail(`${e.file} is missing`);
  if (e.file !== `${String(e.n).padStart(2, "0")}.synthetic.opus`) fail(`${e.file} is not the name of beat ${e.n}`);
  if (beat.audio) continue;
  beat.audio = { src: `audio/${slug}/${e.file}`, kind: "synthetic", durationSec: probe(path.join(dir, e.file)), voice: manifest.voice, provider: manifest.provider };
  wired++;
}
for (const b of tale.beats) if (b.audio) b.words = retimeWords(b.words, b.audio.durationSec);
fs.writeFileSync(talePath, `${JSON.stringify(tale, null, 2)}\n`);
console.log(`wire-audio: ${slug}: ${wired} beats wired, ${tale.beats.filter((b) => b.audio).length}/${tale.beats.length} with audio`);
