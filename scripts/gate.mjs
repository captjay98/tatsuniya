// TATSU 2.1 (TATSU-R5.1, TATSU-R5.2). The gate: runs every command of TATSU-R5.1 with plain `node` from the repo root,
// prints each result, exits 1 if any fails, and writes docs/gate-last-run.json ({ ranAt, results: [{ command, exit }] }).
// Usage: node scripts/gate.mjs [--steps <json file>] [--out <file>]
// Exit: 0 every command passed, 1 a command failed, 2 usage or read error.
// `npm run verify` (scripts/verify.mjs) is the wider build gate; it also runs verify-interfaces (IFACE 11.1).
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const step = (script, ...args) => ({ command: ["node", script, ...args].join(" "), cmd: [node, script, ...args] });

export const GATE_COMMANDS = [
  step(".kiro/hooks/tests/run.mjs"),
  step("scripts/verify-tales.mjs"),
  step("scripts/check-tale-sync.mjs"),
  step("scripts/traceability.mjs", "--check"),
  step("scripts/verify-interfaces.mjs"),
  step("scripts/bundle-budget.mjs"),
  step("scripts/kiro-ready.mjs"),
];

export const LAST_RUN = path.join(root, "docs/gate-last-run.json");

/** Runs every command (a failure does not stop the rest), logs each result, writes the result file. */
export function runGate(commands, { log = console.log, cwd = root, outFile = LAST_RUN, now = () => new Date().toISOString() } = {}) {
  const results = [];
  const failed = [];
  for (const c of commands) {
    log(`RUN ${c.command}`);
    const r = spawnSync(c.cmd[0], c.cmd.slice(1), { cwd, stdio: "inherit" });
    const exit = r.error ? null : r.status;
    results.push({ command: c.command, exit });
    if (exit === 0) log(`PASS ${c.command}`);
    else {
      failed.push(c.command);
      log(`FAIL ${c.command} (${exit === null ? (r.error?.code ?? "did not run") : `exit ${exit}`})`);
    }
  }
  log(`gate: ${commands.length - failed.length} passed, ${failed.length} failed`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, JSON.stringify({ ranAt: now(), results }, null, 2) + "\n");
  return { code: failed.length ? 1 : 0, failed, results };
}

function main(argv) {
  let commands = GATE_COMMANDS;
  let outFile = LAST_RUN;
  for (let i = 0; i < argv.length; i += 2) {
    const v = argv[i + 1];
    if (argv[i] === "--steps" && v) {
      try { commands = JSON.parse(fs.readFileSync(v, "utf8")); } catch (e) { console.error(`cannot read steps: ${e.message}`); return 2; }
      const ok = Array.isArray(commands) && commands.every((c) => c && typeof c.command === "string" && Array.isArray(c.cmd) && c.cmd.length > 0 && c.cmd.every((x) => typeof x === "string"));
      if (!ok) { console.error("bad steps file: expected an array of { command: string, cmd: string[] }"); return 2; }
    } else if (argv[i] === "--out" && v) outFile = path.resolve(v);
    else { console.error("usage: node scripts/gate.mjs [--steps <json file>] [--out <file>]"); return 2; }
  }
  return runGate(commands, { outFile }).code;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
