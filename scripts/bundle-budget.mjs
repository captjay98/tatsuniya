// READ 8.3 and 8.6 (READ-R18.3, READ-R18.6; TATSU-SI-9): the reader JS is at most 200 KB gzipped.
// Usage: node scripts/bundle-budget.mjs [--dist <dir>]      Exit: 0 within budget, 1 over budget or no build, 2 usage.
// The reader bundle is the page entry chunk (from dist/client/index.html), the reader route chunk (`read-*.js`) and
// every chunk either imports statically. A chunk reached only through a dynamic import() from those (the atlas,
// effects and clip modules) is lazy and printed as its own entry, never added to the 200 KB.
// The pack, plate, clip, scan and audio limits of config/pack.json are CORP 5.4 and LIB 4.1 (not yet here).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

export const READER_LIMIT = 200 * 1024; // fixed (TATSU-SI-9), not a config value
/** FRIGHT-R6.5, FRIGHT-P15: the 2.5D cutout renderer (Canvas 2D, no WebGL) is at most 5 KB gzipped. */
export const CREATURE_LIMIT = 5 * 1024;

/** @param {string} file the renderer source @returns {{gzip: number, webgl: boolean, ok: boolean, problems: string[]}} */
export function measureCreature(file) {
  if (!fs.existsSync(file)) return { gzip: 0, webgl: false, ok: false, problems: [`${file}: not found`] };
  const body = fs.readFileSync(file);
  const gzip = zlib.gzipSync(body).length;
  const webgl = /webgl|getImageData/i.test(body.toString("utf8"));
  const problems = [];
  if (gzip > CREATURE_LIMIT) problems.push(`creature renderer is ${gzip} bytes gzipped, over the ${CREATURE_LIMIT}-byte limit`);
  if (webgl) problems.push("creature renderer mentions WebGL or getImageData; it must be Canvas 2D only");
  return { gzip, webgl, ok: problems.length === 0, problems };
}

const STATIC_RE = /(?:\bfrom\s*|\bimport\s*)["'`]\.\/([\w.-]+\.js)["'`]/g;
const DYNAMIC_RE = /\bimport\s*\(\s*["'`]\.\/([\w.-]+\.js)["'`]\s*\)/g;

const gz = (file) => zlib.gzipSync(fs.readFileSync(file)).length;

/**
 * @param {string} dist the build output directory (holds client/index.html and client/assets/)
 * @returns {{reader: {files: string[], gzip: number}, lazy: {file: string, gzip: number}[], ok: boolean, problems: string[]}}
 */
export function measure(dist) {
  const client = path.join(dist, "client");
  const assets = path.join(client, "assets");
  const html = path.join(client, "index.html");
  if (!fs.existsSync(html) || !fs.existsSync(assets)) {
    return { reader: { files: [], gzip: 0 }, lazy: [], ok: false, problems: [`${dist}: no client/index.html or client/assets: run npm run build first`] };
  }
  const names = new Set(fs.readdirSync(assets).filter((f) => f.endsWith(".js")));
  const src = (f) => fs.readFileSync(path.join(assets, f), "utf8");
  const entries = [...fs.readFileSync(html, "utf8").matchAll(/<script[^>]*\bsrc="\/assets\/([\w.-]+\.js)"/g)].map((m) => m[1]).filter((f) => names.has(f));
  const readChunks = [...names].filter((f) => /^read-[\w-]+\.js$/.test(f));
  if (!readChunks.length) return { reader: { files: [], gzip: 0 }, lazy: [], ok: false, problems: [`${dist}: no reader route chunk (assets/read-*.js)`] };

  // The static closure of the entry and the reader route chunk.
  const reader = new Set();
  const stack = [...entries, ...readChunks];
  while (stack.length) {
    const f = stack.pop();
    if (reader.has(f) || !names.has(f)) continue;
    reader.add(f);
    for (const m of src(f).replace(DYNAMIC_RE, "").matchAll(STATIC_RE)) stack.push(m[1]);
  }
  // Chunks the reader loads lazily, and what they import in turn, minus anything already in the bundle.
  const lazySet = new Set();
  const lazyStack = [];
  for (const f of readChunks) for (const m of src(f).matchAll(DYNAMIC_RE)) lazyStack.push(m[1]);
  while (lazyStack.length) {
    const f = lazyStack.pop();
    if (reader.has(f) || lazySet.has(f) || !names.has(f)) continue;
    lazySet.add(f);
    for (const m of src(f).matchAll(STATIC_RE)) lazyStack.push(m[1]);
    for (const m of src(f).matchAll(DYNAMIC_RE)) lazyStack.push(m[1]);
  }
  const files = [...reader].sort();
  const gzip = files.reduce((n, f) => n + gz(path.join(assets, f)), 0);
  const lazy = [...lazySet].sort().map((file) => ({ file, gzip: gz(path.join(assets, file)) }));
  const problems = gzip > READER_LIMIT ? [`reader JS is ${gzip} bytes gzipped, over the ${READER_LIMIT}-byte limit (${files.join(", ")})`] : [];
  return { reader: { files, gzip }, lazy, ok: problems.length === 0, problems };
}

function main(argv) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let dist = path.join(root, "dist");
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--creature") {
      const c = measureCreature(path.join(root, "src/stage/monster-25d.js"));
      console.log(`creature renderer ${c.gzip} bytes gzipped (limit ${CREATURE_LIMIT}), WebGL: ${c.webgl ? "PRESENT" : "absent"}`);
      for (const p of c.problems) console.log(`FAIL ${p}`);
      return c.ok ? 0 : 1;
    }
    if (argv[i] === "--dist" && argv[i + 1]) dist = path.resolve(argv[++i]);
    else { console.error("usage: node scripts/bundle-budget.mjs [--dist <dir>]"); return 2; }
  }
  const r = measure(dist);
  if (r.reader.files.length) console.log(`reader JS ${r.reader.gzip} bytes gzipped (limit ${READER_LIMIT}): ${r.reader.files.join(", ")}`);
  for (const l of r.lazy) console.log(`lazy ${l.file} ${l.gzip} bytes gzipped (counted on its own)`);
  for (const p of r.problems) console.log(`FAIL ${p}`);
  console.log(`bundle-budget: ${r.ok ? "within budget" : "failed"}`);
  return r.ok ? 0 : 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
