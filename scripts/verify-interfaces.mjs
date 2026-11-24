#!/usr/bin/env node
// IFACE 1.1, 1.2 (IFACE-R1): the interfaces gate.
//   node scripts/verify-interfaces.mjs [--root <dir>] [--parse-only]
// Parses docs/interfaces.md, fails on a duplicate, unclosed or missing block and on a block a task cites that the document
// lacks; unless --parse-only, also the hygiene checks (owner, status, task, secrets, Assumptions). Prints every problem.
// Exit 0 clean, 1 a check failed, 2 usage or read error. The pin tests (tests/unit, scripts/tests) compare blocks with code.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse, citedBlocks, checkCited, loadTaskIds, checkSections, checkSecrets, checkAssumptions } from "./lib/interfaces-doc.mjs";

const die = (msg) => { process.stderr.write(`verify-interfaces: ${msg}\n`); process.exit(2); };
let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let parseOnly = false;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--parse-only") parseOnly = true;
  else if (a === "--root") { const v = argv[++i]; if (!v) die("--root needs a directory"); root = path.resolve(v); }
  else die(`unknown argument ${a}. Usage: node scripts/verify-interfaces.mjs [--root <dir>] [--parse-only]`);
}
const read = (rel) => { try { return fs.readFileSync(path.join(root, rel), "utf8"); } catch (e) { return die(`cannot read ${rel}: ${e instanceof Error ? e.message : e}`); } };

const doc = read("docs/interfaces.md");
const parsed = parse(doc);
const specsDir = path.join(root, ".kiro/specs");
const taskTexts = fs.existsSync(specsDir)
  ? fs.readdirSync(specsDir).map((d) => path.join(specsDir, d, "tasks.md")).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, "utf8"))
  : [];

const problems = [...parsed.problems, ...checkCited(parsed, citedBlocks(taskTexts))];
if (!parseOnly) {
  problems.push(...checkSections(parsed, loadTaskIds(root)));
  problems.push(...checkSecrets(doc));
  problems.push(...checkAssumptions(doc, read("docs/spec-issues.md")));
}
for (const p of problems) process.stdout.write(`verify-interfaces: ${p}\n`);
process.stdout.write(`verify-interfaces: ${parsed.blocks.size} blocks, ${problems.length} problem(s)\n`);
process.exit(problems.length ? 1 : 0);
