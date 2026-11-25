// MKT 7.7 (MKT-R13.5; MKT-P30, MKT-P7). Run: node --test scripts/tests/dvh-fallback.test.mjs
// The 100vh fallback lint over marketing CSS, and the reduced-data rule that goes with it.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBareDynamicUnits } from "../check-viewport-units.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
// Every stylesheet a marketing route imports (src/routes/**/index.tsx imports these; marketing.css is the one that sizes the hero).
const MARKETING_CSS = ["src/styles/marketing.css", "src/styles/public-pages.css", "src/styles/shelf.css", "src/styles/tokens.css", "src/styles/fonts.css"];

test("every marketing stylesheet writes a vh or % fallback before any dvh, svh or lvh", () => {
  for (const f of MARKETING_CSS) assert.deepEqual(findBareDynamicUnits(read(f)), [], f);
});

test("the lint is not vacuous: a bare dvh in a marketing-shaped rule is reported, and the hero sets 100vh before 100dvh", () => {
  assert.equal(findBareDynamicUnits(".mkt-hero { min-height: 100dvh; }").length, 1);
  const css = read("src/styles/marketing.css");
  const vh = css.indexOf("--mkt-vh: 100vh;");
  const dvh = css.indexOf("--mkt-vh: 100dvh;");
  assert.ok(vh > -1 && dvh > vh, "marketing.css must write 100vh before 100dvh");
});

test("marketing.css honours prefers-reduced-data: the hero lamp wash and the trailer poster effects are switched off", () => {
  const css = read("src/styles/marketing.css");
  const m = css.match(/@media\s*\(prefers-reduced-data:\s*reduce\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(m, "an @media (prefers-reduced-data: reduce) block is required");
  assert.match(m[1], /animation:\s*none/);
  assert.match(m[1], /transition:\s*none/);
});

test("the live hero and the trailer decide Calm from prefers-reduced-data too (the script half of MKT-R13.5)", () => {
  for (const f of ["src/lib/marketing/LampHero.tsx", "src/lib/marketing/TrailerPlayer.tsx"]) {
    assert.match(read(f), /prefers-reduced-data/, f);
  }
});
