// IFACE 1.1 (IFACE-R1.1, IFACE-R1.2, IFACE-P1). The parser of docs/interfaces.md and the verify-interfaces gate.
// Run: node --test scripts/tests/interfaces-doc.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parse, citedBlocks, checkCited } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GOOD = [
  "# Doc", "", "## 1. One", "", "Owner: `a`. Status: `new`.", "",
  "<!-- iface:alpha -->", "```", "A { x: 1 }", "```", "",
  "### 1.1 Two", "", "<!-- iface:beta -->", "```", "B { y: 2 }", "```", "",
].join("\n");

test("a block is the fenced text after its tag, keyed by name", () => {
  const p = parse(GOOD);
  assert.deepEqual(p.problems, []);
  assert.deepEqual([...p.blocks.keys()], ["alpha", "beta"]);
  assert.equal(p.blocks.get("alpha"), "A { x: 1 }");
  assert.equal(p.blocks.get("beta"), "B { y: 2 }");
});

test("a duplicate block name is a problem that names the block", () => {
  const p = parse(`${GOOD}\n<!-- iface:alpha -->\n\`\`\`\nA again\n\`\`\`\n`);
  assert.equal(p.problems.length, 1);
  assert.match(p.problems[0], /duplicate block "alpha"/);
});

test("a tag with no fence after it, and a fence never closed, are problems", () => {
  const nofence = parse("## 1. X\n\n<!-- iface:gamma -->\n\nplain text\n");
  assert.match(nofence.problems.join("\n"), /block "gamma".*no fenced block/);
  const open = parse("## 1. X\n\n<!-- iface:delta -->\n```\nunclosed\n");
  assert.match(open.problems.join("\n"), /block "delta".*never closed/);
  assert.equal(open.blocks.has("delta"), false);
});

test("the parser never throws and reports every problem, not the first", () => {
  const p = parse(`<!-- iface:a -->\n\n<!-- iface:b -->\n\n<!-- iface:b -->\n\`\`\`\nx\n\`\`\`\n<!-- iface:b -->\n\`\`\`\ny\n\`\`\`\n`);
  assert.ok(p.problems.length >= 3, p.problems.join("\n"));
  for (const junk of ["", "\u0000", "```", "<!-- iface: -->", "<!-- iface:x"]) assert.doesNotThrow(() => parse(junk));
});

test("headings inside a fenced block are not sections", () => {
  const p = parse("## 1. Real\n\n<!-- iface:a -->\n```\n## 2. Not a heading\n```\n");
  assert.deepEqual(p.sections.map((s) => s.title), ["1. Real"]);
  assert.deepEqual(p.sections[0].blocks, ["a"]);
});

test("citedBlocks reads iface: names from task text; checkCited names each one the document lacks", () => {
  const cited = citedBlocks(["- [ ] 2.1 pin `iface:alpha` and `iface:missing-one`", "see iface:beta and iface:missing-one"]);
  assert.deepEqual([...cited].sort(), ["alpha", "beta", "missing-one"]);
  const problems = checkCited(parse(GOOD), cited);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /cited block "missing-one" is not in docs\/interfaces\.md/);
});

test("the real document parses clean and carries every block a task cites", () => {
  const p = parse(fs.readFileSync(path.join(root, "docs/interfaces.md"), "utf8"));
  assert.deepEqual(p.problems, []);
  assert.ok(p.blocks.size >= 28, `only ${p.blocks.size} blocks`);
  const specs = path.join(root, ".kiro/specs");
  const texts = fs.readdirSync(specs).map((d) => path.join(specs, d, "tasks.md")).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8"));
  const cited = citedBlocks(texts);
  assert.ok(cited.size > 10);
  assert.deepEqual(checkCited(p, cited), []);
});

// The gate: a copy of the three inputs in a temp tree, then one fault each.
function tree(doc, extra = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iface-"));
  const put = (rel, text) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), text); };
  put("docs/interfaces.md", doc);
  put("docs/spec-issues.md", "");
  put(".kiro/specs/demo/tasks.md", extra.tasks ?? "- [ ] 1.1 pin `iface:alpha`\n");
  return dir;
}
const gate = (dir) => spawnSync(process.execPath, [path.join(root, "scripts/verify-interfaces.mjs"), "--root", dir, "--parse-only"], { encoding: "utf8" });

test("verify-interfaces exits 0 on a clean document", () => {
  const r = gate(tree(GOOD));
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("verify-interfaces exits 1 and lists every problem: a duplicate, a missing cited block", () => {
  const dir = tree(`${GOOD}\n<!-- iface:alpha -->\n\`\`\`\nagain\n\`\`\`\n`, { tasks: "- [ ] 1.1 `iface:alpha`\n- [ ] 1.2 `iface:nowhere`\n" });
  const r = gate(dir);
  assert.equal(r.status, 1);
  const out = r.stdout + r.stderr;
  assert.match(out, /duplicate block "alpha"/);
  assert.match(out, /cited block "nowhere"/);
});

test("verify-interfaces exits 2 when the document is missing", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "iface-"));
  assert.equal(gate(dir).status, 2);
});

test("verify-interfaces passes on the real repository", () => {
  const r = spawnSync(process.execPath, [path.join(root, "scripts/verify-interfaces.mjs")], { encoding: "utf8", cwd: root });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
