// FRIGHT 0.1 named test (FRIGHT-R7.5, FRIGHT-R7.6, FRIGHT-P17): the owner gate comes first in the fright-engine task list,
// it names docs/hook-patches.md, no other task edits a hook, and the owner's result entry exists in docs/hook-patches.md.
// The checks run on pure functions so a mutated copy of tasks.md proves each check can fail. No network, no hook is touched.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const TASKS = readFileSync(join(ROOT, ".kiro/specs/fright-engine/tasks.md"), "utf8");
const PATCHES = readFileSync(join(ROOT, "docs/hook-patches.md"), "utf8");

// A task is a top-level checkbox line followed by its indented lines.
export const parseTasks = (text) => {
  const tasks = [];
  let cur = null;
  for (const line of text.split("\n")) {
    const m = /^- \[[ xX]\] (\d+\.\d+) (.*)$/.exec(line);
    if (m) { cur = { id: m[1], text: m[2], rest: [] }; tasks.push(cur); }
    else if (cur && /^\s+\S/.test(line)) cur.rest.push(line);
    else if (cur && line.trim() === "") continue;
    else if (cur && /^#/.test(line)) cur = null;
  }
  return tasks.map((t) => ({ id: t.id, body: [t.text, ...t.rest].join("\n") }));
};

export const gateProblems = (text) => {
  const p = [];
  const tasks = parseTasks(text);
  if (tasks.length < 2) p.push("fewer than two tasks parsed");
  if (tasks[0]?.id !== "0.1") p.push(`first task is ${tasks[0]?.id}, not 0.1`);
  if (!tasks[0]?.body.includes("docs/hook-patches.md")) p.push("task 0.1 does not name docs/hook-patches.md");
  if (!/never edits a hook/i.test(tasks[0]?.body ?? "")) p.push("task 0.1 lacks the rule that an agent never edits a hook");
  const EDITS = /\b(?:edit|write|add|change|patch|update|modify|rewrite|delete|remove)\b[^\n]{0,80}(?:\.kiro\/hooks|hook script|hook fixture|hook test|manifest\.lock)/i;
  for (const t of tasks.slice(1)) if (EDITS.test(t.body)) p.push(`task ${t.id} edits a hook, a hook script, a fixture, a hook test or the manifest`);
  return p;
};

test("task 0.1 is the first task of the fright-engine tasks file and names docs/hook-patches.md (FRIGHT-P17)", () => {
  assert.deepEqual(gateProblems(TASKS), []);
  assert.equal(parseTasks(TASKS)[0].id, "0.1");
});

test("the check fails on a copy where 0.1 is not first, where it loses its file name, and where a later task edits a hook", () => {
  const tasks = parseTasks(TASKS);
  const lines = TASKS.split("\n");
  const first = lines.findIndex((l) => /^- \[[ xX]\] 0\.1 /.test(l));
  const second = lines.findIndex((l) => /^- \[[ xX]\] 1\.1 /.test(l));
  const swapped = [...lines];
  [swapped[first], swapped[second]] = [swapped[second], swapped[first]];
  assert.ok(gateProblems(swapped.join("\n")).some((x) => /first task/.test(x)));
  assert.ok(gateProblems(TASKS.replaceAll("docs/hook-patches.md", "docs/other.md")).some((x) => /does not name/.test(x)));
  const withEdit = TASKS.replace(/^(- \[[ xX]\] 1\.1 )/m, "$1Edit .kiro/hooks/scripts/fright-budget.mjs and ");
  assert.ok(gateProblems(withEdit).some((x) => /task 1\.1 edits a hook/.test(x)));
  assert.ok(tasks.length > 5);
});

test("the checks give the same answers on a tree where 0.1 is ticked, so ticking it cannot break its own test", () => {
  const ticked = TASKS.replace(/^- \[ \] 0\.1 /m, "- [x] 0.1 ");
  assert.deepEqual(gateProblems(ticked), []);
  assert.equal(parseTasks(ticked)[0].id, "0.1");
  const lines = ticked.split("\n");
  const first = lines.findIndex((l) => /^- \[[ xX]\] 0\.1 /.test(l));
  const second = lines.findIndex((l) => /^- \[[ xX]\] 1\.1 /.test(l));
  assert.ok(first >= 0 && second > first);
  const swapped = [...lines];
  [swapped[first], swapped[second]] = [swapped[second], swapped[first]];
  assert.ok(gateProblems(swapped.join("\n")).some((x) => /first task/.test(x)));
});

test("the owner's result for the patch is recorded in docs/hook-patches.md with the hook test output, or the deferral is (FRIGHT-R7.5)", () => {
  const applied = /## Patches 5, 6 and 7 APPLIED by the owner \(18 Nov 2026\)[\s\S]*?(\d+)\/\1 checks passed[\s\S]*?RESULT: PASS/.exec(PATCHES);
  const deferred = /patch is consciously deferred/i.test(PATCHES);
  assert.ok(applied || deferred, "neither an applied result with the runner output nor a deferral is recorded");
});

test("the installed fright hooks use the dread-budget fields once the patch is recorded as applied (FRIGHT-P16, structural)", () => {
  const budget = readFileSync(join(ROOT, ".kiro/hooks/scripts/fright-budget.mjs"), "utf8");
  const silence = readFileSync(join(ROOT, ".kiro/hooks/scripts/silence-check.mjs"), "utf8");
  assert.match(budget, /maxPeaks/);
  assert.match(budget, /maxTotalScore/);
  assert.match(silence, /peakThreshold/);
});
