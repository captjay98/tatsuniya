#!/usr/bin/env node
// CORP 9.0 (CORP-R12.3): node scripts/check-tale-done.mjs <slug> [--root <dir>]
// Exit 0 only when the tale is truly done (nine checklist items with evidence in docs/tales/<slug>.md, a named reviewer
// and date, verify-tales and the pack budget pass, the compiled review is signed, every earlier tale is done).
// Exit 1 names the first gap. Exit 2 is a usage or read error.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkTaleDone } from "./lib/tale-done.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const usage = (msg) => { process.stderr.write(`check-tale-done: ${msg}\nUsage: node scripts/check-tale-done.mjs <slug> [--root <dir>]\n`); process.exit(2); };

let root = path.resolve(here, "..");
let slug = null;
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--root") { const v = argv[++i]; if (!v) usage("--root needs a directory"); root = path.resolve(v); }
  else if (a.startsWith("--")) usage(`unknown argument ${a}`);
  else if (slug) usage("pass one slug only");
  else slug = a;
}
if (!slug) usage("pass a tale slug");

const r = checkTaleDone(root, slug);
if (r.ok) {
  process.stdout.write(`check-tale-done: ${slug} is done (nine items recorded, signed, verify-tales green)\n`);
  process.exit(0);
}
process.stderr.write(`check-tale-done: ${slug} is NOT done: ${r.gap}\n`);
process.exit(r.unknown ? 2 : 1);
