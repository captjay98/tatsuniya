// JUDGE 1.1 (JUDGE-R1.3, R1.4; docs/interfaces.md section 6, iface:judge-facts).
// Usage: node scripts/judge-facts.mjs [--root <dir>] [--out <file>]
// Exit: 0 written, 1 a counted directory is missing (nothing is written), 2 usage error.
// Counts come from the filesystem only. A missing or malformed docs/gate-last-run.json is "not run" (ranAt null).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export class FactsUnavailable extends Error {}

const COUNTED = [
  ["specs", ".kiro/specs", (e) => e.isDirectory()],
  ["hooks", ".kiro/hooks", (e) => e.isFile() && e.name.endsWith(".json")],
  ["agents", ".kiro/agents", (e) => e.isFile() && e.name.endsWith(".json")],
  ["skills", ".kiro/skills", (e) => e.isDirectory()],
  ["steering", ".kiro/steering", (e) => e.isFile() && e.name.endsWith(".md")],
  ["workflows", ".kiro/workflows", (e) => e.isFile() && e.name.endsWith(".workflow.json")],
];

const NOT_RUN = () => ({ ranAt: null, results: [] });

function readGate(root) {
  try {
    const g = JSON.parse(fs.readFileSync(path.join(root, "docs/gate-last-run.json"), "utf8"));
    const ok =
      g && typeof g.ranAt === "string" && Array.isArray(g.results) &&
      g.results.every((r) => r && typeof r.command === "string" && (r.exit === null || Number.isInteger(r.exit)));
    return ok ? { ranAt: g.ranAt, results: g.results.map((r) => ({ command: r.command, exit: r.exit })) } : NOT_RUN();
  } catch {
    return NOT_RUN();
  }
}

export function collectFacts(root) {
  const counts = {};
  for (const [key, dir, keep] of COUNTED) {
    let entries;
    try {
      entries = fs.readdirSync(path.join(root, dir), { withFileTypes: true });
    } catch {
      throw new FactsUnavailable(`${dir} is missing, so the ${key} count is unavailable`);
    }
    counts[key] = entries.filter(keep).length;
  }
  return { generatedFrom: "filesystem", counts, gate: readGate(root) };
}

function main(argv) {
  const here = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let root = here;
  let out;
  for (let i = 0; i < argv.length; i += 2) {
    if (argv[i] === "--root" && argv[i + 1]) root = path.resolve(argv[i + 1]);
    else if (argv[i] === "--out" && argv[i + 1]) out = path.resolve(argv[i + 1]);
    else {
      console.error("usage: node scripts/judge-facts.mjs [--root <dir>] [--out <file>]");
      return 2;
    }
  }
  out ??= path.join(root, "public/data/judge-facts.json");
  try {
    const facts = collectFacts(root);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(facts, null, 2) + "\n");
    console.log(`judge-facts: wrote ${path.relative(root, out) || out}; gate ${facts.gate.ranAt ?? "not run"}`);
    return 0;
  } catch (e) {
    if (e instanceof FactsUnavailable) {
      console.error(`facts unavailable: ${e.message}`);
      return 1;
    }
    console.error(String(e));
    return 2;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
