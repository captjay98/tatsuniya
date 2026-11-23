// MKT 2.1 and 2.2 (MKT-P37, MKT-P11; MKT-R16.1 to R16.5). Run: node --test scripts/tests/marketing-direction.test.mjs
// docs/ui/marketing/direction.md says "ran" with at least one frame file, or "not run" with a reason,
// and carries the visibility caveat. The repo skill carries the R16.3 rules and the caveat, and no stock photography.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const direction = path.join(root, "docs/ui/marketing/direction.md");
const skillPath = path.join(root, ".kiro/skills/marketing-design-taste/SKILL.md");
const explorationDir = path.join(root, "docs/ui/marketing/exploration");

const read = (p) => fs.readFileSync(p, "utf8");
const status = (text) => {
  const m = text.match(/^Status:\s*(ran|not run)\b(.*)$/im);
  return m ? { value: m[1].toLowerCase(), rest: m[2].trim() } : null;
};

test("direction.md exists (MKT-R16.1)", () => {
  assert.ok(fs.existsSync(direction), "docs/ui/marketing/direction.md is missing");
});

test("direction.md has a Status line: ran with a frame file, or not run with a reason (R16.1, R16.2)", () => {
  const s = status(read(direction));
  assert.ok(s, 'no "Status: ran" or "Status: not run" line');
  if (s.value === "ran") {
    const frames = fs.existsSync(explorationDir)
      ? fs.readdirSync(explorationDir).filter((f) => /\.(png|jpe?g|webp|svg|fig)$/i.test(f))
      : [];
    assert.ok(frames.length >= 1, "Status is ran but no frame file is in docs/ui/marketing/exploration/");
  } else {
    assert.ok(s.rest.replace(/^[\s:.\-–—]+/, "").length >= 20, "not run needs a reason on the Status line");
  }
});

test("a not-run record does not claim frames or a tool (R16.2)", () => {
  const text = read(direction);
  if (status(text)?.value !== "not run") return;
  const frames = fs.existsSync(explorationDir)
    ? fs.readdirSync(explorationDir).filter((f) => /\.(png|jpe?g|webp|svg|fig)$/i.test(f))
    : [];
  assert.equal(frames.length, 0, "frames exist but the record says not run");
  assert.doesNotMatch(text, /^Status:\s*ran\b/im);
});

test("direction.md carries the visibility caveat (R16.4)", () => {
  const t = read(direction);
  assert.match(t, /design-taste-frontend/);
  assert.match(t, /outside the repository/i);
  assert.match(t, /not visible to Kiro/i);
  assert.match(t, /judge/i);
  assert.match(t, /only the repository skill and the recorded outputs/i);
});

test("direction.md names the mocks it continues from (R16.2)", () => {
  assert.match(read(direction), /mocks\//);
});

test("the repo skill has frontmatter name and description (R16.3)", () => {
  const t = read(skillPath);
  assert.match(t, /^---\nname: marketing-design-taste\ndescription: .+\n---/);
});

test("the skill carries each R16.3 rule (MKT-P37)", () => {
  const t = read(skillPath).toLowerCase();
  for (const phrase of ["plain copy", "one system", "one idea per screen", "equal outer edges", "real material only", "one or two dealt moments", "effects serve the lamp", "check before done"]) {
    assert.ok(t.includes(phrase), `skill is missing: ${phrase}`);
  }
});

test("the skill carries the caveat and bans stock photography (R16.4, R16.5)", () => {
  const t = read(skillPath);
  assert.match(t, /design-taste-frontend/);
  assert.match(t, /not visible to Kiro or to a judge/i);
  assert.match(t, /No stock photography/i);
  assert.match(t, /AI-assisted art/);
});

test("the skill points at the steering it must agree with (MKT-P11)", () => {
  const t = read(skillPath);
  for (const f of ["design-quality.md", "art-direction.md", "fright-and-safety.md", "honesty.md"]) assert.ok(t.includes(f), f);
  assert.match(t, /docs\/ui\/marketing\/direction\.md/);
});

test("the skill does not contradict the dread-budget rule (MKT-P11)", () => {
  const t = read(skillPath);
  assert.doesNotMatch(t, /at most one shock|one shock per tale/i);
});

test("the power mirror matches the skill body (task 2.2)", () => {
  const mirror = path.join(root, "powers/tatsuniya/skills/marketing-design-taste/SKILL.md");
  assert.ok(fs.existsSync(mirror), "power mirror missing");
  const body = (s) => s.replace(/^---[\s\S]*?\n---\n/, "").trim();
  assert.equal(body(read(mirror)), body(read(skillPath)));
});
