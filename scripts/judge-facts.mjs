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

// The seven commands of TATSU-R5.1, in the order the requirement names them. Each is listed whether or not it has a record.
export const GATE_COMMANDS = [
  "node .kiro/hooks/tests/run.mjs",
  "node scripts/verify-tales.mjs",
  "node scripts/check-tale-sync.mjs",
  "node scripts/traceability.mjs --check",
  "node scripts/verify-interfaces.mjs",
  "node scripts/bundle-budget.mjs",
  "node scripts/kiro-ready.mjs",
];

const NOT_RUN = () => ({ ranAt: null, results: GATE_COMMANDS.map((command) => ({ command, exit: null })) });

function readGate(root) {
  try {
    const g = JSON.parse(fs.readFileSync(path.join(root, "docs/gate-last-run.json"), "utf8"));
    const ok =
      g && typeof g.ranAt === "string" && Array.isArray(g.results) &&
      g.results.every((r) => r && typeof r.command === "string" && (r.exit === null || Number.isInteger(r.exit)));
    if (!ok) return NOT_RUN();
    const rec = new Map(g.results.map((r) => [r.command, r.exit]));
    const seven = GATE_COMMANDS.map((command) => ({ command, exit: rec.has(command) ? rec.get(command) : null }));
    const extra = g.results.filter((r) => !GATE_COMMANDS.includes(r.command)).map((r) => ({ command: r.command, exit: r.exit }));
    return { ranAt: g.ranAt, results: [...seven, ...extra] };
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
  const defaultOut = out === undefined;
  out ??= path.join(root, "public/data/judge-facts.json");
  try {
    const facts = collectFacts(root);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(facts, null, 2) + "\n");
    if (defaultOut) {
      // The /judges route imports this copy: Vite refuses JavaScript imports from public/.
      const copy = path.join(root, "src/lib/judges/judge-facts.json");
      fs.mkdirSync(path.dirname(copy), { recursive: true });
      fs.writeFileSync(copy, JSON.stringify(facts, null, 2) + "\n");
    }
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
