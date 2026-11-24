// MKT 1.1 (MKT-P1; MKT-R1.1 to R1.4). Run: node --test scripts/tests/copy-lint.test.mjs
// The lint refuses a banned phrase, an "AI wrote or improved a plot" claim, a number with no source key
// and a label outside the closed list in src/content/marketing/labels.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { lintString, lintSource, lintDir, LABELS } from "../copy-lint.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rules = (s) => lintString(s).map((f) => f.rule);

test("a plain sentence passes", () => {
  assert.deepEqual(lintString("Seven tales, with more to come. Free to start."), []);
});

test("banned hype phrases are refused (R1.1)", () => {
  for (const w of ["revolutionary", "AI-powered", "immersive", "reimagined", "world-class", "cutting-edge", "game-changing"]) {
    assert.ok(rules(`A ${w} reader.`).includes("banned-phrase"), w);
  }
});

test("an exclamation mark is refused (R1.1)", () => {
  assert.ok(rules("Read tonight!").includes("banned-phrase"));
});

test("a claim that AI wrote or improved a plot is refused (R1.2, MKT-P1)", () => {
  for (const s of [
    "AI-improved plots, ready to read.",
    "The plots were improved by AI.",
    "AI expanded each tale.",
    "Tales modernised with AI.",
    "An AI wrote the ending.",
  ]) assert.ok(rules(s).includes("ai-plot-claim"), s);
});

test("a denial of that claim is allowed (R1.2 asks the site to say it)", () => {
  assert.deepEqual(lintString("No AI wrote or improved a plot. The text is the 1913 and 1914 telling."), []);
  assert.deepEqual(lintString("We never ask AI to improve a tale."), []);
});

test("a negation elsewhere in the sentence does not excuse an AI-plot claim (review B-2)", () => {
  assert.ok(rules("AI improved every plot, and nothing was lost.").includes("ai-plot-claim"));
  assert.ok(rules("AI rewrote the ending, not the opening.").includes("ai-plot-claim"));
  assert.deepEqual(lintString("AI did not rewrite any plot."), []);
  assert.deepEqual(lintString("No plot was improved by AI."), []);
});

test("a placeholder must name a listed source key (review S-3)", () => {
  assert.ok(rules("{foo.bar} tales are ready.").includes("unsourced-number"));
  assert.ok(rules("{count.launchTales} tales, {made.up} more.").includes("unsourced-number"));
  assert.deepEqual(lintString("{count.launchTales} tales are ready."), []);
});

test("only the listed years are years, other 4-digit numbers are counts (review S-4)", () => {
  assert.ok(rules("Read by 2000 people.").includes("unsourced-number"));
  assert.ok(rules("Read by 1600 people.").includes("unsourced-number"));
  assert.deepEqual(lintString("From 1913 and 1914, shown in 2026."), []);
});

test("superlatives are refused (R1.1)", () => {
  for (const s of ["The best reader.", "The most beautiful tales.", "A finest edition.", "The ultimate night.", "Unrivalled scans.", "A perfect telling."]) {
    assert.ok(rules(s).includes("banned-phrase"), s);
  }
});

test("'best with headphones' is the headphones prompt the spec names (MKT-R2.4, R17.3), not a superlative; other 'best' still is", () => {
  assert.deepEqual(lintString("Sound on (best with headphones)"), []);
  assert.ok(rules("Sound on (best with headphones), the best reader.").includes("banned-phrase"));
  assert.ok(rules("Best with the lamp.").includes("banned-phrase"));
});

test("lintDir reads subfolders and .tsx files (review N-1)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "copy-lint-"));
  fs.mkdirSync(path.join(dir, "sub"));
  fs.writeFileSync(path.join(dir, "sub", "deep.tsx"), 'export const h = () => <p>x</p>; export const t = "Read tonight!";\n');
  assert.ok(lintDir(dir).some((f) => f.rule === "banned-phrase"));
});

test("an unsourced number is refused, a placeholder bound to a source key passes (R1.3)", () => {
  assert.ok(rules("Read by 10,000 people.").includes("unsourced-number"));
  assert.ok(rules("Used in 40 classrooms.").includes("unsourced-number"));
  assert.ok(rules("Ten tales to start.").includes("banned-phrase"));
  assert.deepEqual(lintString("{count.launchTales} tales are ready."), []);
  assert.ok(rules("{} tales are ready.").includes("unsourced-number"));
});

test("a year is not a count (the 1913 and 1914 books)", () => {
  assert.deepEqual(lintString("Collected in 1913 and 1914."), []);
});

test("a label outside the closed list is refused (R1.3, R1.4)", () => {
  assert.ok(rules("AI-generated art").includes("label-outside-list"));
  assert.ok(rules("AI-assisted paintings").includes("label-outside-list"));
  assert.ok(rules("A natural voice reads it.").includes("label-outside-list"));
  assert.ok(rules("synthetic voice (Acme)").includes("label-outside-list"));
  assert.ok(rules("Native-reviewed Hausa").includes("label-outside-list"));
  assert.ok(rules("Fully proofread text").includes("label-outside-list"));
});

test("every label in the closed list passes", () => {
  assert.ok(LABELS.length >= 8);
  for (const l of LABELS) assert.deepEqual(lintString(l), [], l);
});

test("lintSource reads the string literals of a .ts module, not its imports or comments", () => {
  const src = [
    'import { LABELS } from "./labels";',
    "// a revolutionary comment is not copy",
    'export const a = "A plain line.";',
    "export const b = `Read ${x} tonight`;",
    'export const c = "A revolutionary reader.";',
  ].join("\n");
  const found = lintSource(src, "x.ts");
  assert.equal(found.length, 1);
  assert.equal(found[0].rule, "banned-phrase");
  assert.equal(found[0].line, 5);
});

test("lintDir fails a bad module and passes the real content", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "copy-lint-"));
  fs.writeFileSync(path.join(dir, "bad.ts"), 'export const h = "AI-improved plots";\n');
  assert.ok(lintDir(dir).length > 0);
  const real = lintDir(path.join(root, "src/content/marketing"));
  assert.deepEqual(real, []);
});

test("the CLI exits 1 on a bad directory and 0 on the real one", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "copy-lint-"));
  fs.writeFileSync(path.join(dir, "bad.ts"), 'export const h = "Read tonight!";\n');
  const bad = spawnSync(process.execPath, ["scripts/copy-lint.mjs", dir], { cwd: root, encoding: "utf8" });
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  const ok = spawnSync(process.execPath, ["scripts/copy-lint.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});

test("the shipped trailer captions pass the same lint (R1.1)", () => {
  const trailer = JSON.parse(fs.readFileSync(path.join(root, "config/trailer.json"), "utf8"));
  for (const s of trailer.shots) for (const k of ["vo", "caption"]) if (s[k]) assert.deepEqual(lintString(s[k]), [], s[k]);
});
