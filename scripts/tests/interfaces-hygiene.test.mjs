// IFACE 1.2 (IFACE-R1.3, R1.4, R1.5, R11.3; IFACE-P2, P3, P4). Every section with a block has an owner, a status and an
// existing task; no secret-like string; every Assumption has a spec-issues entry.
// Run: node --test scripts/tests/interfaces-hygiene.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse, loadTaskIds, checkSections, checkSecrets, checkAssumptions } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOC = fs.readFileSync(path.join(root, "docs/interfaces.md"), "utf8");
const ISSUES = fs.readFileSync(path.join(root, "docs/spec-issues.md"), "utf8");
const TASKS = new Set(["CORP 1.2", "READ 4.1"]);
const blk = (name) => `<!-- iface:${name} -->\n\`\`\`\nx\n\`\`\`\n`;

test("a section with a block and no Owner line, no Status line or no task is a problem naming the section", () => {
  const noOwner = checkSections(parse(`## 1. A\n\nStatus: \`new\`. Pinned by \`CORP 1.2\`.\n\n${blk("a")}`), TASKS);
  assert.match(noOwner.join("\n"), /section "1\. A".*no Owner/);
  const noStatus = checkSections(parse(`## 1. A\n\nOwner: \`x\`. Pinned by \`CORP 1.2\`.\n\n${blk("a")}`), TASKS);
  assert.match(noStatus.join("\n"), /section "1\. A".*no Status/);
  const noTask = checkSections(parse(`## 1. A\n\nOwner: \`x\`. Status: \`new\`.\n\n${blk("a")}`), TASKS);
  assert.match(noTask.join("\n"), /section "1\. A".*names no task/);
});

test("a task id the specs do not have is a problem; a child section inherits its parent's owner", () => {
  const ghost = checkSections(parse(`## 1. A\n\nOwner: \`x\`. Status: \`new\`. Pinned by \`CORP 9.9\`.\n\n${blk("a")}`), TASKS);
  assert.match(ghost.join("\n"), /CORP 9\.9.*no such task/);
  const inherit = `## 1. A\n\nOwner: \`x\`. Status: \`new\`. Pinned by \`READ 4.1\`.\n\n### 1.1 B\n\n${blk("a")}`;
  assert.deepEqual(checkSections(parse(inherit), TASKS), []);
});

test("a secret-like string is a problem with the line and the pattern, never the value", () => {
  const fake = `CLOUDFLARE_API_${"TOKEN"}=abcdefghijklmnop1234567890`;
  const p = checkSecrets(`fine\n${fake}\n`);
  assert.equal(p.length, 1);
  assert.match(p[0], /line 2.*credential-assignment/);
  assert.ok(!p[0].includes("abcdefghijklmnop"));
  assert.deepEqual(checkSecrets("SPITCH_API_KEY     optional\n"), []);
});

test("an Assumption with no spec-issues entry is a problem; the bold definition is not a marking", () => {
  const issues = "## TATSU-SI-21: x\n";
  assert.deepEqual(checkAssumptions("X // Assumption (TATSU-SI-21)\n", issues), []);
  assert.match(checkAssumptions("X // Assumption (TATSU-SI-99)\n", issues).join("\n"), /TATSU-SI-99.*no entry/);
  assert.match(checkAssumptions("X // Assumption\n", issues).join("\n"), /line 1.*cites no spec-issues/);
  assert.deepEqual(checkAssumptions("A shape marked **Assumption** is one.\n", issues), []);
});

test("docs/interfaces.md: every block's section has owner, status and an existing task", () => {
  const tasks = loadTaskIds(root);
  assert.ok(tasks.size > 100);
  assert.deepEqual(checkSections(parse(DOC), tasks), []);
});

test("docs/interfaces.md carries no secret-like string", () => {
  assert.deepEqual(checkSecrets(DOC), []);
});

test("docs/interfaces.md: every Assumption has an entry in docs/spec-issues.md", () => {
  assert.deepEqual(checkAssumptions(DOC, ISSUES), []);
});
