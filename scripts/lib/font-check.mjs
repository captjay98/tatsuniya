// CORP 2.3 (CORP-R7.5): the self-hosted Gentium Plus latin-ext woff2 files map the hooked letters.
// Reads <root>/src/styles/fonts.css and <root>/public/fonts/*. Returns faults { check, file, message }.
import fs from "node:fs";
import path from "node:path";
import { woff2Codepoints } from "./woff2-cmap.mjs";

export const HOOKED = [..."ɓɗƙƴƁƊƘƳ"];

/** @param {string} root */
export function checkFonts(root) {
  const cssFile = path.join(root, "src/styles/fonts.css");
  /** @type {{ check: string, file: string, message: string }[]} */
  const out = [];
  const fault = (file, message) => out.push({ check: "fonts", file, message });
  let css;
  try {
    css = fs.readFileSync(cssFile, "utf8");
  } catch {
    fault("src/styles/fonts.css", "cannot read the font CSS");
    return out;
  }
  const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1] ?? "");
  const files = faces
    .filter((f) => /font-family:\s*'Gentium Plus'/.test(f))
    .map((f) => /url\("?\/fonts\/([^")]+)"?\)/.exec(f)?.[1])
    .filter((f) => typeof f === "string" && f.includes("latin-ext"));
  if (files.length === 0) fault("src/styles/fonts.css", "no Gentium Plus latin-ext face is declared");
  for (const file of files) {
    const rel = `public/fonts/${file}`;
    let buf;
    try {
      buf = fs.readFileSync(path.join(root, rel));
    } catch {
      fault(rel, "font file is missing");
      continue;
    }
    let has;
    try {
      has = woff2Codepoints(buf);
    } catch (e) {
      fault(rel, `cannot read the font: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const missing = HOOKED.filter((c) => !has(c.codePointAt(0)));
    if (missing.length) fault(rel, `no glyph for ${missing.join(" ")}`);
  }
  return out;
}
