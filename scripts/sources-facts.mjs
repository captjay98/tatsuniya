// JUDGE 2.2 review round 2, SF-3 and SF-4. Usage: node scripts/sources-facts.mjs [--check]
// Reads every compiled tale in public/data/tales/<slug>.json (not index.json) and writes the small facts file
// src/lib/sources/tale-sources.json that /sources imports (the page never bundles a whole tale).
// Exit: 0 written or current, 1 --check found the file stale, 2 usage or read error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { taleSourceFacts } from "../src/lib/sources/tale-sources.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = path.join(ROOT, "src/lib/sources/tale-sources.json");

/** @param {string} dir */
export function collectTaleSources(dir) {
  const out = {};
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort() : [];
  for (const f of files) {
    const tale = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const slug = typeof tale.slug === "string" ? tale.slug : f.replace(/\.json$/, "");
    out[slug] = taleSourceFacts(tale);
  }
  return out;
}

function main(argv) {
  const extra = argv.filter((a) => a !== "--check");
  if (extra.length) {
    process.stderr.write(`usage: node scripts/sources-facts.mjs [--check]\n`);
    return 2;
  }
  let text;
  try {
    text = JSON.stringify(collectTaleSources(path.join(ROOT, "public/data/tales")), null, 2) + "\n";
  } catch (e) {
    process.stderr.write(`sources-facts: ${e.message}\n`);
    return 2;
  }
  if (argv.includes("--check")) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
    if (cur !== text) {
      process.stderr.write("sources-facts: src/lib/sources/tale-sources.json is stale; run node scripts/sources-facts.mjs\n");
      return 1;
    }
    process.stdout.write("sources-facts: current\n");
    return 0;
  }
  fs.writeFileSync(OUT, text);
  process.stdout.write(`sources-facts: wrote ${path.relative(ROOT, OUT)}\n`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
