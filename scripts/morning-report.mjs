#!/usr/bin/env node
// scripts/morning-report.mjs: writes docs/MORNING-REPORT.md from the ledger and the hook logs.
//
//   node scripts/morning-report.mjs [--root <dir>]
//
// Reads docs/RUN-LEDGER.json, .kiro/hooks/logs/blocks.jsonl, .kiro/hooks/logs/sessions.jsonl and the
// spec task lists. Anything it cannot read is reported as "not run" or "no log", never guessed.
// Text that looks like a secret is redacted before it is written.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SECRET = [/sk-[A-Za-z0-9_-]{16,}/g, /\b[A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD)\s*[=:]\s*\S{8,}/gi];
const redact = (s) => SECRET.reduce((t, re) => t.replace(re, "[redacted]"), String(s ?? ""));
const cell = (s) => redact(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

const readJson = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; } };
const readJsonl = (p) => {
  if (!existsSync(p)) return null;
  return readFileSync(p, "utf8").split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
};

const countTasks = (root) => {
  const dir = join(root, ".kiro/specs");
  let done = 0, open = 0;
  const specs = [];
  if (existsSync(dir)) {
    for (const s of readdirSync(dir).sort()) {
      const f = join(dir, s, "tasks.md");
      if (!existsSync(f)) continue;
      const txt = readFileSync(f, "utf8");
      const d = (txt.match(/^\s*- \[[xX]\]/gm) || []).length;
      const o = (txt.match(/^\s*- \[ \]/gm) || []).length;
      done += d; open += o;
      specs.push({ spec: s, done: d, open: o });
    }
  }
  return { done, open, specs };
};

export const buildReport = ({ root = DEFAULT_ROOT, now = new Date().toISOString() } = {}) => {
  const out = [];
  const ledger = readJson(join(root, "docs/RUN-LEDGER.json"));
  const blocks = readJsonl(join(root, ".kiro/hooks/logs/blocks.jsonl"));
  const sessions = readJsonl(join(root, ".kiro/hooks/logs/sessions.jsonl"));
  const tasks = countTasks(root);

  out.push("# Morning report", "", `Generated ${now} by scripts/morning-report.mjs from the ledger and the hook logs. Anything not run is said so.`, "");

  out.push("## Run", "");
  if (!ledger) {
    out.push("Ledger not found (docs/RUN-LEDGER.json): the autopilot has not run, so nothing is claimed about what ran.", "");
  } else {
    out.push(`- Run status: **${cell(ledger.status)}**; created ${cell(ledger.createdAt)}; updated ${cell(ledger.updatedAt)}`);
    out.push(`- Credits used: ${ledger.usage?.credits ?? "not recorded"}; time: ${ledger.usage?.minutes ?? "not recorded"} minutes`, "");
    out.push("### What ran, passed, blocked (by stage)", "", "| Stage | Status | Iterations | Credits | What |", "|---|---|---|---|---|");
    for (const [id, s] of Object.entries(ledger.stages || {})) out.push(`| ${id} | ${cell(s.status)} | ${s.iterations ?? 0} | ${s.credits ?? 0} | ${cell(s.title)} |`);
    out.push("");
    const batches = Object.entries(ledger.batches || {});
    out.push("### Task batches", "");
    if (!batches.length) out.push("No batches recorded.", "");
    else {
      out.push("| Batch | Stage | Status | Round |", "|---|---|---|---|");
      for (const [id, b] of batches) out.push(`| ${cell(id)} | ${cell(b.stage)} | ${cell(b.status)} | ${b.round ?? 0} |`);
      out.push("");
    }
    const vs = ledger.verdicts || [];
    out.push("### Last verdicts", "");
    if (!vs.length) out.push("None recorded.", "");
    else { for (const v of vs.slice(-10)) out.push(`- ${cell(v.at)} ${cell(v.lane)}${v.batch ? ` [${cell(v.batch)}]` : ""}: ${cell(v.verdict)}${v.reason ? ` (${cell(v.reason)})` : ""}`); out.push(""); }
    const ob = (ledger.blockers || []).filter((b) => b.open);
    out.push("### BLOCKED (owner commands)", "");
    if (!ob.length) out.push("No open blockers.", "");
    else { for (const b of ob) out.push(`- **${cell(b.id)}**${b.stage ? ` [${cell(b.stage)}]` : ""}: ${cell(b.reason)}. Owner: \`${cell(b.ownerCommand)}\``); out.push(""); }
  }

  out.push("## Notes and the hooks self-check", "");
  const notes = ledger?.notes ?? [];
  const hookNote = [...notes].reverse().find((n) => /current session row: (yes|no)/i.test(n.text));
  if (!hookNote) out.push("- hook-checked: no. The hooks self-check was not recorded in the ledger (it never ran, or there is no ledger), so this run's evidence is not hook-checked: re-verify with the hook suite, `node scripts/kiro-ready.mjs` and the audits.");
  else if (/current session row: yes/i.test(hookNote.text)) out.push(`- hook-checked: yes. ${cell(hookNote.text)} (${cell(hookNote.at)}). A session row proves Kiro fired the session hooks; it does not prove every guard fired.`);
  else out.push(`- hook-checked: no. ${cell(hookNote.text)} (${cell(hookNote.at)}). No row for the run's own session: its evidence is not hook-checked.`);
  if (notes.length) { out.push("", "Ledger notes (latest last):"); for (const n of notes.slice(-20)) out.push(`- ${cell(n.at)}: ${cell(n.text)}`); }
  out.push("");

  out.push("## Tasks ticked", "");
  out.push(`- ticked: ${tasks.done} of ${tasks.done + tasks.open} across ${tasks.specs.length} spec task lists (ticked only by the task-auditor after a green post-task-verify run)`);
  for (const s of tasks.specs) out.push(`  - ${s.spec}: ${s.done} ticked, ${s.open} open`);
  out.push("");

  out.push("## Hook logs", "");
  if (!blocks) out.push("blocks.jsonl: no log found (hooks may not have fired, or none blocked); not claimed either way.");
  else {
    const by = {};
    for (const b of blocks) by[b.hook || b.name || "unknown"] = (by[b.hook || b.name || "unknown"] || 0) + 1;
    out.push(`blocks.jsonl: ${blocks.length} block(s). A block is information, not a failure.`, "");
    for (const [k, v] of Object.entries(by).sort()) out.push(`- ${cell(k)}: ${v}`);
  }
  out.push("");
  if (!sessions) out.push("sessions.jsonl: no log found; not run.");
  else {
    const first = sessions[0], last = sessions.at(-1);
    out.push(`sessions.jsonl: ${sessions.length} sessions; first ${cell(first?.at)}, last ${cell(last?.at)}.`);
    if (last) out.push(`Latest line: ticked ${last.ticked ?? "?"}, open ${last.open ?? "?"}, blocks ${last.blocks ?? "?"}, head ${cell(last.head)}.`);
  }
  out.push("", "## Honesty", "", "Every tale is a Modern Boko draft, agent-checked, needsNativeReview true. Nothing here was signed by a Hausa reader. Fake narration is not audio. Review with `node scripts/review-board.mjs`.", "");
  return out.join("\n");
};

export const writeReport = ({ root = DEFAULT_ROOT, now } = {}) => {
  const md = buildReport({ root, now });
  const path = join(root, "docs/MORNING-REPORT.md");
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, md);
  return { path, md };
};

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const i = process.argv.indexOf("--root");
  const root = i >= 0 ? resolve(process.argv[i + 1]) : DEFAULT_ROOT;
  const r = writeReport({ root });
  console.log(`morning report written: ${r.path}`);
}
