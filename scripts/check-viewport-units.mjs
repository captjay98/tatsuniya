// READ 7.1 (READ-R14.1, READ-R14.3, READ-P27). Fails when a stylesheet declares dvh, svh or lvh with no earlier
// vh (or %) declaration of the same property in the same rule, so a browser without dynamic viewport units
// (Chrome 91 class) still gets a size.
// Usage: node scripts/check-viewport-units.mjs [path ...]   (a .css file or a directory, searched recursively;
//        default: src, plus dist when it exists)
// Exit: 0 clean, 1 a bare dynamic unit found, 2 usage or read error.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DYNAMIC = /(?:\d|\.)(?:dvh|svh|lvh)(?![a-z0-9-])/i;
const FALLBACK = /(?:\d|\.)(?:vh|%)(?![a-z0-9-])/i;

/**
 * @param {string} css
 * @returns {{selector: string, property: string, value: string}[]}
 */
export function findBareDynamicUnits(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const found = [];
  const stack = [];
  let buf = "";
  let parens = 0;
  const closeFrame = () => {
    const frame = stack.pop();
    if (!frame) return;
    frame.decls.forEach((d, i) => {
      if (!DYNAMIC.test(d.value)) return;
      const hasFallback = frame.decls.slice(0, i).some((e) => e.property === d.property && FALLBACK.test(e.value));
      if (!hasFallback) found.push({ selector: frame.selector, property: d.property, value: d.value });
    });
  };
  const pushDecl = () => {
    const text = buf.trim();
    buf = "";
    const top = stack[stack.length - 1];
    const at = text.indexOf(":");
    if (!top || at < 1) return;
    top.decls.push({ property: text.slice(0, at).trim().toLowerCase(), value: text.slice(at + 1).trim() });
  };
  for (const ch of src) {
    if (ch === "(") parens++;
    else if (ch === ")") parens = Math.max(0, parens - 1);
    if (parens === 0 && ch === "{") {
      stack.push({ selector: buf.trim().replace(/\s+/g, " "), decls: [] });
      buf = "";
    } else if (parens === 0 && ch === ";") pushDecl();
    else if (parens === 0 && ch === "}") {
      if (buf.trim()) pushDecl();
      buf = "";
      closeFrame();
    } else buf += ch;
  }
  return found;
}

function* cssFiles(p) {
  const st = fs.statSync(p);
  if (st.isFile()) {
    if (p.endsWith(".css")) yield p;
    return;
  }
  for (const name of fs.readdirSync(p)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    yield* cssFiles(path.join(p, name));
  }
}

function main(argv) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const targets = argv.length ? argv : ["src", "dist"].map((d) => path.join(root, d)).filter((d) => fs.existsSync(d));
  let bad = 0;
  let files = 0;
  for (const t of targets) {
    if (!fs.existsSync(t)) {
      console.error(`check-viewport-units: no such path: ${t}`);
      return 2;
    }
    for (const f of cssFiles(t)) {
      files++;
      for (const h of findBareDynamicUnits(fs.readFileSync(f, "utf8"))) {
        bad++;
        console.log(`${f}: ${h.selector} { ${h.property}: ${h.value} } has no preceding vh or % fallback`);
      }
    }
  }
  if (bad) {
    console.log(`check-viewport-units: ${bad} bare dynamic viewport unit(s)`);
    return 1;
  }
  console.log(`check-viewport-units: ${files} stylesheet(s), every dvh/svh/lvh has a fallback`);
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
