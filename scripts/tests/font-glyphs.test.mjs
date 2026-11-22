// READ 2.3 (READ-P3, READ-R2.1, READ-R2.2): the fonts are self-hosted woff2, declared with font-display: swap,
// and the Gentium Plus files carry the hooked letters. No external URL anywhere in the font CSS.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const css = fs.readFileSync(path.join(root, "src/styles/fonts.css"), "utf8");
const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);
const fileOf = (face) => /url\("?\/fonts\/([^")]+)"?\)/.exec(face)?.[1];

test("every @font-face is swap, woff2 and same-origin", () => {
  assert.equal(faces.length, 5 * 2, `expected 10 declarations (five faces, latin and latin-ext), got ${faces.length}`);
  assert.equal(new Set(faces.map(fileOf)).size, 10, "ten distinct woff2 files");
  assert.equal(fs.readdirSync(path.join(root, "public/fonts")).filter((f) => f.endsWith(".woff2")).length, 10, "ten files in public/fonts");
  const keys = new Set(faces.map((f) => `${/font-family:\s*'([^']+)'/.exec(f)?.[1]}|${/font-weight:\s*(\d+)/.exec(f)?.[1]}|${/font-style:\s*(\w+)/.exec(f)?.[1]}`));
  assert.deepEqual([...keys].sort(), [
    "Cormorant Garamond|500|italic", "Cormorant Garamond|500|normal",
    "Gentium Plus|400|italic", "Gentium Plus|400|normal", "Gentium Plus|700|normal",
  ]);
  for (const f of faces) {
    assert.match(f, /font-display:\s*swap/);
    assert.match(f, /format\(['"]woff2['"]\)/);
    const file = fileOf(f);
    assert.ok(file, "src must be a /fonts/ path");
    assert.ok(fs.existsSync(path.join(root, "public/fonts", file)), `${file} exists in public/fonts`);
  }
});

test("no external request is declared", () => {
  assert.doesNotMatch(css, /https?:\/\//);
  assert.doesNotMatch(css, /@import/);
});

test("the font files are real woff2 (magic bytes wOF2)", () => {
  for (const f of faces) {
    const buf = fs.readFileSync(path.join(root, "public/fonts", fileOf(f)));
    assert.equal(buf.subarray(0, 4).toString("latin1"), "wOF2", fileOf(f));
  }
});

test("both families and the latin-ext ranges (hooked letters) are declared", () => {
  assert.match(css, /font-family:\s*'Gentium Plus'/);
  assert.match(css, /font-family:\s*'Cormorant Garamond'/);
  // U+0181 (Ɓ), U+0257 (ɗ), U+0199 (ƙ) and U+01B4 (ƴ) sit in the latin-ext ranges of the Gentium faces.
  const ext = faces.filter((f) => /Gentium Plus/.test(f) && /latin-ext/.test(fileOf(f) ?? ""));
  assert.ok(ext.length >= 1, "Gentium Plus latin-ext declared");
  assert.ok(ext.every((f) => /unicode-range:[^;]*U\+0100-02BA/.test(f)), "latin-ext range covers U+0100 to U+02BA");
});

// Glyph presence (READ-P3): read each woff2's cmap and look up the eight hooked letters.
import { woff2Codepoints } from "../lib/woff2-cmap.mjs";

const HOOKED = [..."ɓɗƙƴƁƊƘƳ"];

test("every Gentium Plus latin-ext face maps all eight hooked letters to a glyph", () => {
  const ext = faces.filter((f) => /Gentium Plus/.test(f)).map(fileOf).filter((f) => /latin-ext/.test(f));
  assert.ok(ext.length >= 3);
  for (const file of ext) {
    const has = woff2Codepoints(fs.readFileSync(path.join(root, "public/fonts", file)));
    assert.deepEqual(HOOKED.filter((c) => !has(c.codePointAt(0))), [], file);
  }
});

test("the cmap reader is not vacuous: a latin-only file lacks the hooked letters but has 'a'", () => {
  const has = woff2Codepoints(fs.readFileSync(path.join(root, "public/fonts/gentium-plus-400-normal-latin.woff2")));
  assert.equal(has(0x61), true);
  assert.deepEqual(HOOKED.filter((c) => has(c.codePointAt(0))), []);
});
