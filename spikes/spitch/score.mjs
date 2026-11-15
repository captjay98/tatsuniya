#!/usr/bin/env node
// Scores the panel: reads every ratings-*.json in spikes/spitch/ratings/, maps codes back with
// panel-key.json, and applies the plan section 9 decision rule per voice (modern spelling).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const key = JSON.parse(fs.readFileSync(path.join(here, "panel-key.json"), "utf8"));
const dir = path.join(here, "ratings");
const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^ratings-.*\.json$/.test(f)) : [];
if (files.length === 0) {
  console.log("No ratings yet. Put each rater's ratings-*.json file in spikes/spitch/ratings/.");
  process.exit(0);
}
const groups = {};
const words = {};
for (const f of files) {
  const { rater, ratings } = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  for (const r of ratings) {
    const name = key[r.code];
    if (!name) continue;
    const [, spelling, voice] = name.split("-");
    const g = (groups[`${voice} ${spelling}`] ??= { raters: new Set(), scores: [] });
    g.raters.add(rater);
    const qs = ["natural", "pronunciation", "rhythm", "listen10"].map((k) => r[k]).filter((v) => v != null);
    if (qs.length) g.scores.push(qs.reduce((a, b) => a + b, 0) / qs.length);
    if (r.words) (words[name] ??= []).push(`${rater}: ${r.words}`);
  }
}
const rule = (avg) => (avg >= 4 ? "ship labelled 'synthetic voice (Spitch)'" : avg >= 3 ? "free tales only, labelled; human narrator for paid" : "text only until a human narrator records");
for (const [g, v] of Object.entries(groups).sort()) {
  const avg = v.scores.reduce((a, b) => a + b, 0) / (v.scores.length || 1);
  console.log(`${g.padEnd(14)} avg ${avg.toFixed(2)} from ${v.raters.size} rater(s), ${v.scores.length} ratings -> ${rule(avg)}`);
}
if (Object.keys(words).length) {
  console.log("\nWords reported as wrong:");
  for (const [n, list] of Object.entries(words).sort()) console.log(`  ${n}: ${list.join(" | ")}`);
}
console.log(`\nRaters: ${files.length}. The plan needs at least 3 native speakers before a decision counts.`);
