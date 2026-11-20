#!/usr/bin/env node
// Fetch one scan page image from archive.org (plain HTTP, no keys) into the gitignored cache.
//   node scripts/fetch-scan.mjs --archive cu31924026472278 --leaf 152 [--width 1400] [--dry-run]
// Prints the cache path on success. One request, identified User-Agent, 3 tries with backoff.
// Exit 0 ok, 2 bad arguments, 3 network failure (say BLOCKED, never guess the page).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanUrl, scanPath } from "./lib/scan.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const val = (n, d) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
let url, rel;
try {
  const id = val("--archive");
  const leaf = Number(val("--leaf"));
  url = scanUrl(id, leaf, Number(val("--width", "1400")));
  rel = scanPath(id, leaf);
} catch (e) {
  console.error(`fetch-scan: ${e.message}`);
  process.exit(2);
}
const file = path.join(root, rel);
if (args.includes("--dry-run")) {
  console.log(`${url}\n${rel}`);
  process.exit(0);
}
if (fs.existsSync(file) && fs.statSync(file).size > 0) {
  console.log(rel);
  process.exit(0);
}
fs.mkdirSync(path.dirname(file), { recursive: true });
let lastErr;
for (let attempt = 0; attempt < 3; attempt++) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "tatsuniya-proofreader/0.1 (Kiroween 2026 project; contact via repo owner)" },
      redirect: "follow",
      signal: AbortSignal.timeout(60000),
    });
    if (res.ok && /image\//.test(res.headers.get("content-type") || "")) {
      fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      console.log(rel);
      process.exit(0);
    }
    lastErr = `HTTP ${res.status}`;
  } catch (e) {
    lastErr = e.message;
  }
  await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
}
console.error(`fetch-scan: BLOCKED ${url}: ${lastErr}`);
process.exit(3);
