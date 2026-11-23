// LIB 3.2, review B-1 and SF-2 (docs/interfaces.md 7.1). Stamps the built service worker from the public/sw.js template:
// SHELL_VERSION becomes a content hash of every built file except sw.js (plus the template itself), and BUILD_ASSETS
// becomes the hashed /assets/*.js and *.css files. A deploy that changes any shipped file therefore changes the cache name.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const VERSION_RE = /const SHELL_VERSION = "[^"]*";/;
const ASSETS_RE = /const BUILD_ASSETS = \[[^\]]*\];/;

function walk(dir, base = "") {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), rel));
    else out.push(rel);
  }
  return out;
}

export function stampSw({ template, distClient }) {
  if (!fs.existsSync(distClient) || !fs.statSync(distClient).isDirectory()) throw new Error(`dist not found: ${distClient}`);
  const src = fs.readFileSync(template, "utf8");
  if (!VERSION_RE.test(src) || !ASSETS_RE.test(src)) throw new Error(`${template}: SHELL_VERSION or BUILD_ASSETS placeholder missing`);
  const files = walk(distClient).filter((f) => f !== "sw.js");
  const h = crypto.createHash("sha256");
  h.update("template\0").update(src).update("\0");
  for (const f of files) h.update(`${f}\0`).update(fs.readFileSync(path.join(distClient, f))).update("\0");
  const version = h.digest("hex").slice(0, 12);
  const assets = files.filter((f) => /^assets\/[^/]+\.(js|css)$/.test(f)).map((f) => `/${f}`);
  const out = src
    .replace(VERSION_RE, () => `const SHELL_VERSION = "${version}";`)
    .replace(ASSETS_RE, () => `const BUILD_ASSETS = ${JSON.stringify(assets)};`);
  fs.writeFileSync(path.join(distClient, "sw.js"), out);
  return { version, assets };
}
