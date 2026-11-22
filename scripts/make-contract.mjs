#!/usr/bin/env node
// Builds contract/stage-contract.json from the reader's index.html and CSS.
// The contract lists the DOM ids and CSS tokens that must never be removed or renamed.
// Run it only when Jamal approves a contract change, and say so in docs/devlog.md (section Kiro usage log).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.argv[2] ?? "mocks/theater";
const html = fs.readFileSync(path.join(root, dir, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, dir, "motion-theater.css"), "utf8");

const tokens = ["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"];
for (const token of tokens) {
  const count = (css.match(new RegExp(`${token}\\s*:`, "g")) ?? []).length;
  if (count !== 1) throw new Error(`${token} is defined ${count} times in ${dir}/motion-theater.css, expected exactly 1`);
}

const contractPath = path.join(root, "contract", "stage-contract.json");
const previous = fs.existsSync(contractPath) ? JSON.parse(fs.readFileSync(contractPath, "utf8")) : {};
const amendments = previous.amendments ?? [];
// Ids retired or added by an approved amendment stay in the list across runs.
const approvedAmendments = amendments.filter((a) => a.approvedBy);
const retired = approvedAmendments.flatMap((a) => a.retiredIds ?? []);
const added = approvedAmendments.flatMap((a) => a.addedIds ?? []);
const ids = [...new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).concat(retired, added))].sort();
const contract = {
  version: 1,
  readerDir: dir,
  lockedAt: new Date().toISOString().slice(0, 10),
  rule: "Never remove or rename a listed id or token. Adding new ids is allowed. Each token is defined exactly once in :root.",
  tokens,
  ids,
  amendments,
};

fs.mkdirSync(path.join(root, "contract"), { recursive: true });
fs.writeFileSync(path.join(root, "contract", "stage-contract.json"), JSON.stringify(contract, null, 2) + "\n");
console.log(`contract/stage-contract.json written: ${ids.length} ids, ${tokens.length} tokens (reader: ${dir})`);
