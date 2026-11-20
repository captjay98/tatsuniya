#!/usr/bin/env node
// scripts/ledger.mjs: the ONLY writer of docs/RUN-LEDGER.json, the machine state of the autopilot run.
//
// The conductor's first action in any session, after a restart and after a compaction:
//     node scripts/ledger.mjs resume
// It prints where to continue. The ledger is the source of truth, not the conversation.
//
// Commands (all accept --file <path>, default docs/RUN-LEDGER.json):
//   init [--force]                                create the ledger (S0..S10 pending)
//   resume [--stop-file <p>]                      print where to continue (exit 2 if no ledger)
//   show                                          print the ledger JSON
//   validate                                      check the schema, exit 1 with reasons
//   stage <S0..S10> <pending|running|done|blocked|skipped>
//   batch <id> [--stage S] [--spec s] [--tasks 1.1,1.2] [--status st] [--round n]
//   verdict --lane <agent> [--batch id] --text "<output ending in VERDICT: ...>"
//   block <id> --reason r --owner "<exact owner command or decision>" [--stage S]
//   unblock <id>
//   usage [--stage S] [--credits n] [--minutes n]
//   note "<text>"
//
// There is deliberately no tick command: checkboxes in a spec's task list are ticked only by the
// task-auditor lane after a green post-task-verify run (the tick-gate hook enforces it). A batch can
// only be recorded as `audited-done`, which is a record of what the auditor said, not a tick.
// Never put a secret in a note or a blocker: text that looks like a key is refused.
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync, unlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DEFAULT_FILE = join(ROOT, "docs", "RUN-LEDGER.json");
export const DEFAULT_STOP = join(ROOT, ".autopilot-stop");

export const STAGE_STATUSES = ["pending", "running", "done", "blocked", "skipped"];
export const BATCH_STATUSES = ["pending", "building", "in-review", "audited-done", "blocked", "skipped"];
export const MAX_REVIEW_ROUNDS = 3;
const MAX_VERDICTS = 50;
const MAX_NOTES = 200;

export const STAGE_TITLES = {
  S0: "preflight: hooks, kiro-ready static, traceability, node tests, ledger, tools",
  S1: "local scaffold: DEPLOY 1.1-1.3, TanStack Start, env example, blank route",
  S2: "port the mock into the reader engine (READ tasks)",
  S3: "fright engine and sound (FRIGHT tasks, dread budget, intensity ladder)",
  S4: "corpus pipeline plus auta-dodo end to end (template tale)",
  S5: "the other six tales in D22 order, one at a time",
  S6: "library, offline pack, service worker, class packet, exam mode, judges tour",
  S7: "marketing site (MKT tasks), trailer script and shot list",
  S8: "deploy preflight to Cloudflare (real deploy is an owner step)",
  S9: "QA matrix, visual gate, accessibility, bundle budget, submission readiness",
  S10: "review pack and morning report",
};

// D24: which workflow (a .kiro/workflows file) runs each stage. The conductor chains them; workflows cannot nest.
// S10 is two scripts plus an agent (review-board, morning-report), deliberately not a workflow.
export const STAGE_WORKFLOWS = {
  S0: [],
  S1: ["deliver-spec-tasks"],
  S2: ["deliver-spec-tasks"],
  S3: ["deliver-spec-tasks"],
  S4: ["compile-and-audit-a-tale", "render-plates", "narrate-a-tale", "visual-gate"],
  S5: ["compile-and-audit-a-tale", "render-plates", "narrate-a-tale", "visual-gate"],
  S6: ["deliver-spec-tasks"],
  S7: ["deliver-spec-tasks", "visual-gate"],
  S8: ["deploy-and-verify"],
  S9: ["visual-gate", "demo-rehearsal", "submission-readiness"],
  S10: [],
};

const SECRET_PATTERNS = [/sk-[A-Za-z0-9_-]{16,}/, /\b[A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD)\s*[=:]\s*\S{8,}/i];
const assertNoSecret = (text) => {
  for (const re of SECRET_PATTERNS) if (re.test(String(text))) throw new Error("refusing to record text that looks like a secret");
};

const nowIso = (o) => (o && o.now) || new Date().toISOString();
const clone = (l) => JSON.parse(JSON.stringify(l));

export const createLedger = ({ now } = {}) => {
  const at = now || new Date().toISOString();
  const stages = {};
  for (const [id, title] of Object.entries(STAGE_TITLES)) {
    stages[id] = { title, status: "pending", iterations: 0, maxIterations: 20, credits: 0, startedAt: null, finishedAt: null };
  }
  return {
    version: 1,
    status: "RUNNING",
    createdAt: at,
    updatedAt: at,
    stages,
    batches: {},
    verdicts: [],
    blockers: [],
    usage: { credits: 0, minutes: 0 },
    notes: [],
  };
};

export const validate = (l) => {
  const errs = [];
  if (!l || typeof l !== "object" || Array.isArray(l)) return ["ledger must be an object"];
  if (l.version !== 1) errs.push("version must be 1");
  if (!["RUNNING", "DONE", "BLOCKED"].includes(l.status)) errs.push("status must be RUNNING, DONE or BLOCKED");
  if (!l.stages || typeof l.stages !== "object") errs.push("stages missing");
  else {
    for (const id of Object.keys(STAGE_TITLES)) {
      const s = l.stages[id];
      if (!s) errs.push(`stage ${id} missing`);
      else {
        if (!STAGE_STATUSES.includes(s.status)) errs.push(`stage ${id} has a bad status "${s.status}"`);
        if (!Number.isInteger(s.iterations) || s.iterations < 0) errs.push(`stage ${id} iterations must be a non-negative integer`);
      }
    }
  }
  if (!l.batches || typeof l.batches !== "object") errs.push("batches missing");
  else {
    for (const [id, b] of Object.entries(l.batches)) {
      if (!BATCH_STATUSES.includes(b.status)) errs.push(`batch ${id} has a bad status "${b.status}"`);
      if (!l.stages || !l.stages[b.stage]) errs.push(`batch ${id} has an unknown stage`);
      if (b.round > MAX_REVIEW_ROUNDS) errs.push(`batch ${id} has more than ${MAX_REVIEW_ROUNDS} review rounds`);
    }
  }
  if (!Array.isArray(l.verdicts)) errs.push("verdicts must be an array");
  if (!Array.isArray(l.blockers)) errs.push("blockers must be an array");
  else for (const b of l.blockers) if (!b.id || !b.ownerCommand) errs.push(`blocker ${b.id || "?"} needs an id and an ownerCommand`);
  if (!l.usage || typeof l.usage.credits !== "number" || typeof l.usage.minutes !== "number") errs.push("usage.credits and usage.minutes must be numbers");
  if (!Array.isArray(l.notes)) errs.push("notes must be an array");
  return errs;
};

export const computeStatus = (l) => {
  const sts = Object.values(l.stages).map((s) => s.status);
  if (sts.every((s) => s === "done" || s === "skipped")) return "DONE";
  if (sts.some((s) => s === "pending" || s === "running")) return "RUNNING";
  return "BLOCKED";
};

const finish = (l, now) => {
  l.updatedAt = now;
  l.status = computeStatus(l);
  return l;
};

export const setStage = (ledger, id, status, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  const s = l.stages[id];
  if (!s) throw new Error(`unknown stage ${id}`);
  if (!STAGE_STATUSES.includes(status)) throw new Error(`bad status "${status}" (use ${STAGE_STATUSES.join(", ")})`);
  if (status === "running") {
    if (s.iterations >= s.maxIterations) throw new Error(`stage ${id} hit its iteration cap (${s.maxIterations}): record BLOCKED and move on`);
    s.iterations += 1;
    if (!s.startedAt) s.startedAt = now;
    s.finishedAt = null;
  }
  if (status === "done" || status === "blocked" || status === "skipped") s.finishedAt = now;
  s.status = status;
  return finish(l, now);
};

export const setBatch = (ledger, b, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  if (!b || !b.id) throw new Error("batch needs an id");
  const cur = l.batches[b.id];
  const stage = b.stage ?? cur?.stage;
  if (!stage || !l.stages[stage]) throw new Error(`batch ${b.id} needs a known stage`);
  const status = b.status ?? cur?.status ?? "pending";
  if (!BATCH_STATUSES.includes(status)) throw new Error(`bad batch status "${status}" (use ${BATCH_STATUSES.join(", ")})`);
  const round = b.round ?? cur?.round ?? 0;
  if (!Number.isInteger(round) || round < 0) throw new Error("round must be a non-negative integer");
  if (round > MAX_REVIEW_ROUNDS) throw new Error(`at most ${MAX_REVIEW_ROUNDS} review rounds per batch: record BLOCKED and move on`);
  l.batches[b.id] = {
    stage,
    spec: b.spec ?? cur?.spec ?? null,
    tasks: b.tasks ?? cur?.tasks ?? [],
    status,
    round,
    updatedAt: now,
  };
  return finish(l, now);
};

const VERDICT_RE = /^\s*VERDICT:\s*([A-Z_]+(?: [A-Z]+)*)\s*(?::\s*(.*?))?\s*$/;
export const parseVerdict = (text) => {
  const lines = String(text ?? "").split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const m = lines[i].match(VERDICT_RE);
    if (m) return { verdict: m[1], reason: m[2] || null };
  }
  return { verdict: "NONE", reason: null };
};

export const addVerdict = (ledger, v, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  if (!v || !v.lane) throw new Error("verdict needs a lane");
  assertNoSecret(v.text ?? "");
  const p = parseVerdict(v.text);
  l.verdicts.push({ at: now, lane: v.lane, batch: v.batch ?? null, verdict: p.verdict, reason: p.reason });
  if (l.verdicts.length > MAX_VERDICTS) l.verdicts = l.verdicts.slice(-MAX_VERDICTS);
  return finish(l, now);
};

export const addBlocker = (ledger, b, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  if (!b || !b.id) throw new Error("blocker needs an id");
  if (!b.ownerCommand) throw new Error("a blocker needs the exact owner command or decision (--owner)");
  assertNoSecret(`${b.reason ?? ""} ${b.ownerCommand}`);
  if (b.stage && !l.stages[b.stage]) throw new Error(`unknown stage ${b.stage}`);
  const entry = { id: b.id, reason: b.reason ?? "", ownerCommand: b.ownerCommand, stage: b.stage ?? null, open: true, at: now, resolvedAt: null };
  const i = l.blockers.findIndex((x) => x.id === b.id);
  if (i >= 0) l.blockers[i] = { ...l.blockers[i], ...entry, at: l.blockers[i].at, open: true, resolvedAt: null };
  else l.blockers.push(entry);
  return finish(l, now);
};

export const resolveBlocker = (ledger, id, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  const b = l.blockers.find((x) => x.id === id);
  if (!b) throw new Error(`no blocker with id ${id}`);
  b.open = false;
  b.resolvedAt = now;
  return finish(l, now);
};

const num = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0;
const round4 = (n) => Math.round(n * 10000) / 10000;
export const addUsage = (ledger, u, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  const credits = u.credits ?? 0;
  const minutes = u.minutes ?? 0;
  if (!num(credits) || !num(minutes)) throw new Error("credits and minutes must be non-negative numbers");
  if (u.stage && !l.stages[u.stage]) throw new Error(`unknown stage ${u.stage}`);
  l.usage.credits = round4(l.usage.credits + credits);
  l.usage.minutes = round4(l.usage.minutes + minutes);
  if (u.stage) l.stages[u.stage].credits = round4((l.stages[u.stage].credits || 0) + credits);
  return finish(l, now);
};

export const addNote = (ledger, text, opts = {}) => {
  const now = nowIso(opts);
  const l = clone(ledger);
  assertNoSecret(text);
  l.notes.push({ at: now, text: String(text) });
  if (l.notes.length > MAX_NOTES) l.notes = l.notes.slice(-MAX_NOTES);
  return finish(l, now);
};

export const resumeSummary = (l, { stopFile = false } = {}) => {
  const out = [];
  const status = computeStatus(l);
  out.push(`RUN LEDGER (${status}) updated ${l.updatedAt}; credits ${l.usage.credits}, minutes ${l.usage.minutes}`);
  if (stopFile) out.push("STOP: .autopilot-stop exists. Finish nothing new; report and wait for the owner.");
  const stages = Object.entries(l.stages);
  out.push(stages.map(([id, s]) => `${id}:${s.status}`).join("  "));
  const next = stages.find(([, s]) => s.status === "running") || stages.find(([, s]) => s.status === "pending");
  if (status === "DONE") out.push("DONE: every stage is done. Run the review pack and morning report scripts, then stop.");
  else if (!next) out.push("ALL REMAINING BLOCKED: nothing independent is left. Run the review pack and morning report scripts, list the blockers, then stop.");
  else out.push(`continue with ${next[0]} (${next[1].status}, iteration ${next[1].iterations}/${next[1].maxIterations}): ${next[1].title}${(STAGE_WORKFLOWS[next[0]] ?? []).length ? `; workflows: ${STAGE_WORKFLOWS[next[0]].join(" > ")}` : "; scripts, no workflow"}`);
  const open = Object.entries(l.batches).filter(([, b]) => !["audited-done", "skipped"].includes(b.status));
  for (const [id, b] of open) out.push(`batch ${id} [${b.stage} ${b.spec ?? "-"} tasks ${b.tasks.join(",") || "-"}] ${b.status}, round ${b.round}/${MAX_REVIEW_ROUNDS}`);
  const lastV = l.verdicts.at(-1);
  if (lastV) out.push(`last verdict: ${lastV.lane} ${lastV.verdict}${lastV.reason ? ` (${lastV.reason})` : ""}${lastV.batch ? ` on ${lastV.batch}` : ""} at ${lastV.at}`);
  const ob = l.blockers.filter((b) => b.open);
  if (ob.length) {
    out.push(`open blockers (${ob.length}):`);
    for (const b of ob) out.push(`  - ${b.id}${b.stage ? ` [${b.stage}]` : ""}: ${b.reason} | owner: ${b.ownerCommand}`);
  }
  return out.join("\n");
};

export const readLedger = (file = DEFAULT_FILE) => {
  if (!existsSync(file)) throw new Error(`ledger not found at ${file}: run node scripts/ledger.mjs init`);
  let l;
  try {
    l = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new Error(`${file} is not valid JSON (${e.message}); restore it or init --force`);
  }
  return l;
};

export const writeLedger = (file, l) => {
  const errs = validate(l);
  if (errs.length) throw new Error(`invalid ledger, not written: ${errs.join("; ")}`);
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}-${Date.now()}`;
  try {
    writeFileSync(tmp, `${JSON.stringify(l, null, 2)}\n`);
    renameSync(tmp, file);
  } finally {
    if (existsSync(tmp)) unlinkSync(tmp);
  }
};

// ---- CLI ----
const parseArgs = (argv) => {
  const pos = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const nxt = argv[i + 1];
      if (nxt === undefined || nxt.startsWith("--")) flags[k] = true;
      else {
        flags[k] = nxt;
        i++;
      }
    } else pos.push(a);
  }
  return { pos, flags };
};

const main = (argv) => {
  const { pos, flags } = parseArgs(argv);
  const file = typeof flags.file === "string" ? resolve(flags.file) : DEFAULT_FILE;
  const [cmd, ...rest] = pos;
  const update = (fn) => writeLedger(file, fn(readLedger(file)));
  switch (cmd) {
    case "init": {
      if (existsSync(file) && !flags.force) throw new Error(`${file} exists; use --force to overwrite`);
      writeLedger(file, createLedger());
      console.log(`ledger created at ${file}`);
      return 0;
    }
    case "resume": {
      if (!existsSync(file)) {
        console.log(`no ledger at ${file}. Create it first: node scripts/ledger.mjs init`);
        return 2;
      }
      const stop = typeof flags["stop-file"] === "string" ? resolve(flags["stop-file"]) : DEFAULT_STOP;
      console.log(resumeSummary(readLedger(file), { stopFile: existsSync(stop) }));
      return 0;
    }
    case "show":
      console.log(JSON.stringify(readLedger(file), null, 2));
      return 0;
    case "validate": {
      const errs = validate(readLedger(file));
      if (errs.length) {
        console.error(errs.join("\n"));
        return 1;
      }
      console.log("ledger valid");
      return 0;
    }
    case "stage":
      update((l) => setStage(l, rest[0], rest[1]));
      return 0;
    case "batch":
      update((l) =>
        setBatch(l, {
          id: rest[0],
          stage: flags.stage,
          spec: flags.spec,
          tasks: typeof flags.tasks === "string" ? flags.tasks.split(",").filter(Boolean) : undefined,
          status: flags.status,
          round: flags.round === undefined ? undefined : Number(flags.round),
        }),
      );
      return 0;
    case "verdict":
      update((l) => addVerdict(l, { lane: flags.lane, batch: flags.batch, text: flags.text }));
      return 0;
    case "block":
      update((l) => addBlocker(l, { id: rest[0], reason: flags.reason, ownerCommand: flags.owner, stage: flags.stage }));
      return 0;
    case "unblock":
      update((l) => resolveBlocker(l, rest[0]));
      return 0;
    case "usage":
      update((l) => addUsage(l, { stage: flags.stage, credits: flags.credits === undefined ? 0 : Number(flags.credits), minutes: flags.minutes === undefined ? 0 : Number(flags.minutes) }));
      return 0;
    case "note":
      update((l) => addNote(l, rest.join(" ")));
      return 0;
    default:
      console.error(`unknown command "${cmd ?? ""}". Commands: init resume show validate stage batch verdict block unblock usage note`);
      return 1;
  }
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    console.error(`ledger: ${e.message}`);
    process.exitCode = 1;
  }
}
