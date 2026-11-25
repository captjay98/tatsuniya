// IFACE 7.2 (IFACE-R7.2; IFACE-P12). The `iface:narration` block of docs/interfaces.md (section 12) against the narration rights
// check (scripts/check-narration-rights.mjs, scripts/lib/narration-rights.mjs), the template and the skill. Where the block and the
// code differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 7.2).
// Run: node --test scripts/tests/narration-block-pin.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";
import { REQUIRED_FIELDS } from "../lib/narration-rights.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("narration") ?? "";
const issues = read("docs/spec-issues.md");
const script = path.join(root, "scripts/check-narration-rights.mjs");
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

const GOOD = `# Narration agreement: demo-tale

- Narrator name: A. Narrator
- Credit line: Told by A. Narrator
- Dialect: Kano
- Right to publish and sell: yes, in the app and its video
- Payment: agreed and paid
- Signed: written agreement dated 2026-11-20, kept by the owner
- Aligner and version: forced-aligner 1.2
`;
const made = [];
after(() => { for (const d of made) fs.rmSync(d, { recursive: true, force: true }); });
function tree({ agreement, human = true } = {}) {
  const r = fs.mkdtempSync(path.join(os.tmpdir(), "narr-pin-"));
  made.push(r);
  if (human) {
    fs.mkdirSync(path.join(r, "public/audio/demo-tale"), { recursive: true });
    fs.writeFileSync(path.join(r, "public/audio/demo-tale/01.opus"), "x");
  }
  if (agreement !== undefined) { fs.mkdirSync(path.join(r, "docs/narration"), { recursive: true }); fs.writeFileSync(path.join(r, "docs/narration/demo-tale.md"), agreement); }
  return r;
}

test("the block names the input, the record path and fields, the steps, the accept rule and the refuse rule", () => {
  assert.match(block, /raw recording WAV, 48 kHz mono, one take per beat/);
  assert.match(block, /Record:\s+docs\/narration\/<slug>\.md/);
  for (const f of ["narrator name and credit line", "dialect", "written agreement (publish and sell rights, payment)", "aligner tool and version"]) assert.ok(block.includes(f), f);
  assert.match(block, /encode to public\/audio\/<slug>\/<nn>\.opus/);
  assert.match(block, /Accept:\s+alignment within 150 ms, otherwise beat-level timing only and the tale says so/);
  assert.match(block, /Refuse:\s+no docs\/narration\/<slug>\.md with an agreement -> the check exits 1 and no audio is referenced/);
});

test("Refuse: human audio with no docs/narration/<slug>.md exits 1 and says which file is missing", () => {
  const r = run("demo-tale", "--root", tree());
  assert.equal(r.status, 1);
  assert.match(r.stderr, /docs\/narration\/demo-tale\.md is missing/);
});

test("Refuse: an agreement with a missing, placeholder or unsigned field exits 1", () => {
  const cases = [
    GOOD.replace(/- Payment:.*\n/, ""),
    GOOD.replace("A. Narrator\n- Credit", "<name>\n- Credit"),
    GOOD.replace("yes, in the app and its video", "maybe"),
    GOOD.replace("written agreement dated 2026-11-20, kept by the owner", "no"),
  ];
  for (const c of cases) assert.equal(run("demo-tale", "--root", tree({ agreement: c })).status, 1);
});

test("Accept: a filled agreement exits 0 and a tale with no human audio is not refused with --audio", () => {
  assert.equal(run("demo-tale", "--root", tree({ agreement: GOOD })).status, 0);
  const none = tree({ human: false });
  assert.equal(run("demo-tale", "--audio", "--root", none).status, 0);
});

test("--all refuses when any tale with human audio lacks an agreement, and passes a tree with none", () => {
  assert.equal(run("--all", "--root", tree()).status, 1);
  assert.equal(run("--all", "--root", tree({ human: false })).status, 0);
  assert.equal(run("--all", "--root", tree({ agreement: GOOD })).status, 0);
});

test("usage errors exit 2 (no slug, a bad slug, --root without a value)", () => {
  assert.equal(run().status, 2);
  assert.equal(run("Bad Slug").status, 2);
  assert.equal(run("demo-tale", "--root").status, 2);
});

test("the rights record fields in code are the block's record fields plus the signed line the template asks for", () => {
  assert.deepEqual(REQUIRED_FIELDS.map((f) => f.label), ["Narrator name", "Credit line", "Dialect", "Right to publish and sell", "Payment", "Signed", "Aligner and version"]);
  const tpl = read("docs/narration/AGREEMENT-TEMPLATE.md");
  for (const f of REQUIRED_FIELDS) assert.ok(tpl.includes(`- ${f.label}:`), `template has ${f.label}`);
  assert.match(read(".kiro/skills/narration-handoff/SKILL.md"), /48 kHz WAV, mono/);
  assert.match(read(".kiro/skills/narration-handoff/SKILL.md"), /within 150 ms/);
});

test("the shipped tree has no human narration without an agreement (the verify step)", () => {
  const r = run("--all");
  assert.equal(r.status, 0, r.stderr);
});

test("DRIFT IFACE 7.2: the block's record lists 'alignment error measured' but the check does not require it", () => {
  assert.match(block, /alignment error measured/);
  assert.ok(!REQUIRED_FIELDS.some((f) => /alignment/i.test(f.label)), "no required field for the alignment error");
  // The template carries it only as an optional Notes line, and a filled GOOD agreement without it passes.
  assert.match(read("docs/narration/AGREEMENT-TEMPLATE.md"), /Alignment result \(words within 150 ms/);
  assert.equal(run("demo-tale", "--root", tree({ agreement: GOOD })).status, 0);
  assert.match(issues, /IFACE 7\.2 DRIFT/);
});
