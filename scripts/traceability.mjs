#!/usr/bin/env node
/**
 * Regenerates docs/traceability.md from .kiro/specs/<spec>/{requirements,design,tasks}.md.
 *
 *   node scripts/traceability.mjs [--date "17 Nov 2026"] [--check] [--root <dir>]
 *
 * Method:
 *  - requirements: `### <ID>-R<n>:` headings and the numbered criteria under them (`1. ...`);
 *  - tasks: `- [ ] <n.m>` or `- [x] <n.m>` (an optional `*` after the id marks an optional task), then the
 *    `_Requirements:`, `_Properties:` and `_Test:` lines beneath it;
 *  - properties: `- **P<n>: ... Validates: ...` lines in design.md, written `<ID>-P<n>`.
 * The section "Tasks whose proof is a result file, a run or a manual step" is curated: it is kept from the
 * existing file and any task whose _Test: names no test file and is not listed yet is appended to it.
 *
 * Exit codes: 0 ok; 1 a task cites an unknown id, a criterion has no task, or (--check) the file is stale;
 * 2 usage or read error. --check regenerates to memory and never writes.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SPECS = {
  tatsuniya: "TATSU",
  "corpus-and-tale-pipeline": "CORP",
  "reader-engine": "READ",
  "fright-engine": "FRIGHT",
  "library-offline-pwa": "LIB",
  "class-packet-and-exam-mode": "PACK",
  "judges-tour-and-pricing": "JUDGE",
  "marketing-site": "MKT",
  deploy: "DEPLOY",
  interfaces: "IFACE",
};

function parseArgs(argv) {
  const out = { check: false, date: "an unrecorded date", root: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--check") out.check = true;
    else if (a === "--date" && argv[i + 1]) out.date = argv[++i];
    else if (a === "--root" && argv[i + 1]) out.root = argv[++i];
    else {
      process.stderr.write(`usage: node scripts/traceability.mjs [--date "D Mon YYYY"] [--check] [--root <dir>]\n`);
      process.exit(2);
    }
  }
  return out;
}

const opts = parseArgs(process.argv.slice(2));
const here = path.dirname(fileURLToPath(import.meta.url));
const root = opts.root ? path.resolve(opts.root) : path.resolve(here, "..");
const out = path.join(root, "docs", "traceability.md");

const readLines = (file) => {
  try {
    return fs.readFileSync(file, "utf8").split("\n");
  } catch {
    return [];
  }
};

const reqs = new Map(); // requirement id -> criterion ids
const critReq = new Map(); // criterion id -> requirement id
const props = new Map(); // property id -> validated ids
const tasks = []; // { spec, num, ticked, title, reqs, props, test }
const perSpec = new Map();

for (const [dir, prefix] of Object.entries(SPECS)) {
  const base = path.join(root, ".kiro", "specs", dir);
  if (!fs.existsSync(path.join(base, "requirements.md"))) continue;
  const stat = { reqs: 0, crit: 0, props: 0, tasks: 0 };
  perSpec.set(prefix, stat);

  let cur = null;
  for (const line of readLines(path.join(base, "requirements.md"))) {
    let m = line.match(new RegExp(`^### (${prefix}-R\\d+):`));
    if (m) {
      cur = m[1];
      reqs.set(cur, []);
      stat.reqs++;
    } else if (line.startsWith("## ")) {
      cur = null;
    } else if (cur !== null && (m = line.match(/^(\d+)\. /))) {
      const id = `${cur}.${m[1]}`;
      reqs.get(cur).push(id);
      critReq.set(id, cur);
      stat.crit++;
    }
  }

  for (const line of readLines(path.join(base, "design.md"))) {
    const m = line.match(/^- \*\*P(\d+): .*Validates: ([^*]+?)\.?\*\*/) ?? line.match(/^- \*\*P(\d+): .*Validates: (.+?)\.?\s*$/);
    if (m) {
      props.set(`${prefix}-P${m[1]}`, m[2].trim().replace(/\.$/, "").split(",").map((s) => s.trim()));
      stat.props++;
    }
  }

  let t = null;
  const flush = () => {
    if (t) tasks.push(t);
    t = null;
  };
  for (const line of readLines(path.join(base, "tasks.md"))) {
    let m = line.match(/^- \[([ xX])\] (\d+\.\d+)(\*?) (.*)$/);
    if (m) {
      flush();
      t = { spec: prefix, num: m[2], ticked: m[1].toLowerCase() === "x", title: m[4], reqs: [], props: [], test: "" };
      stat.tasks++;
    } else if (t && (m = line.match(/^\s+- _(Requirements|Properties|Test): (.*)_\s*$/))) {
      if (m[1] === "Requirements") t.reqs = m[2].split(",").map((s) => s.trim());
      else if (m[1] === "Properties") t.props = m[2].split(",").map((s) => s.trim());
      else t.test = m[2];
    } else if (line.startsWith("## ")) {
      flush();
    }
  }
  flush();
}

const tid = (t) => `${t.spec} ${t.num}`;
const critTasks = new Map();
const propTasks = new Map();
const reqTasks = new Map();
const push = (map, key, val) => {
  if (!map.has(key)) map.set(key, []);
  map.get(key).push(val);
};
for (const t of tasks) {
  for (const c of t.reqs) {
    push(critTasks, c, t);
    const r = critReq.get(c) ?? c.match(/^(.*-R\d+)(?:\.\d+)?$/)?.[1] ?? c;
    if (!reqTasks.has(r)) reqTasks.set(r, new Map());
    reqTasks.get(r).set(tid(t), t);
  }
  for (const p of t.props) push(propTasks, p, t);
}

const problems = [];
for (const t of tasks) {
  for (const c of t.reqs) if (!critReq.has(c) && !reqs.has(c)) problems.push(`${tid(t)} cites unknown id ${c}`);
  for (const p of t.props) if (!props.has(p)) problems.push(`${tid(t)} cites unknown property ${p}`);
}
for (const [p, validates] of props) {
  for (const v of validates) if (!critReq.has(v) && !reqs.has(v)) problems.push(`${p} validates unknown id ${v}`);
}
for (const c of critReq.keys()) {
  if (!critTasks.has(c)) problems.push(`criterion ${c} is cited by no task`);
}

const totalCrit = critReq.size;
let covered = 0;
const md = [];
md.push("# Traceability (task level and test level)");
md.push("");
md.push(
  `Generated on ${opts.date} by \`node scripts/traceability.mjs\` from \`.kiro/specs/*/requirements.md\`, \`design.md\` and \`tasks.md\`: each requirement, the tasks that cite it, how many are ticked, and the named test each task is proven by. A task is ticked only after its tests are green. Task ids are written \`<SPEC> <n.m>\`, for example \`READ 3.2\`. Until the application code exists, every Ticked cell is 0 and no test named below has been run.`,
);
md.push("");
md.push(
  "Method: the tables and the counts are rebuilt by `scripts/traceability.mjs`, which parses `### <ID>-R<n>:` headings and numbered criteria in each `requirements.md`, `- [ ] <n.m>` tasks (the optional marker `*` after the id is accepted and dropped from the id) with their `_Requirements:`, `_Properties:` and `_Test:` lines in each `tasks.md`, and `- **P<n>: ... Validates:` lines in each `design.md`. It exits 1 and lists any task that cites an id that does not exist and any criterion that no task cites. The section \"Tasks whose proof is a result file\" is curated: the script keeps it and appends any task whose `_Test:` names no test file. Run `node scripts/traceability.mjs --check` to see whether this file is stale.",
);
md.push("");
md.push("## Requirement level");
md.push("");
md.push("| Requirement | Criteria | Covered | Tasks citing it | Ticked | Open tasks |");
md.push("|---|---|---|---|---|---|");
for (const [r, crits] of reqs) {
  const cov = crits.filter((c) => critTasks.has(c)).length;
  const ts = [...(reqTasks.get(r)?.values() ?? [])];
  const ticked = ts.filter((t) => t.ticked).length;
  const open = ts.filter((t) => !t.ticked).map(tid);
  md.push(`| ${r} | ${crits.length} | ${cov} | ${ts.length} | ${ticked} | ${open.join(", ")} |`);
}
md.push("");
md.push("## Criterion to task to test");
md.push("");
md.push("| Criterion | Tasks | Tests (named, not yet run) |");
md.push("|---|---|---|");
for (const crits of reqs.values()) {
  for (const c of crits) {
    const ts = critTasks.get(c) ?? [];
    if (ts.length) covered++;
    md.push(`| ${c} | ${ts.map(tid).join(", ")} | ${[...new Set(ts.map((t) => t.test))].join("; ")} |`);
  }
}
md.push("");
md.push("## Property to criteria to task");
md.push("");
md.push("| Property | Validates | Tasks testing it |");
md.push("|---|---|---|");
let citedProps = 0;
for (const [p, validates] of props) {
  const ts = propTasks.get(p) ?? [];
  if (ts.length) citedProps++;
  md.push(`| ${p} | ${validates.join(", ")} | ${ts.map(tid).join(", ")} |`);
}
md.push("");

// Curated section: keep from the existing file, append new proof-by-file tasks.
let existing = "";
try {
  existing = fs.readFileSync(out, "utf8");
} catch {
  existing = "";
}
const curatedMatch = existing.match(/## Tasks whose proof is a result file[^\n]*\n([\s\S]*?)\n## Counts/);
const curated = curatedMatch ? curatedMatch[1].trim().split("\n") : [];
const intro = curated.filter((l) => l.trim() !== "" && !l.startsWith("- "));
const listed = new Set(curated.filter((l) => l.startsWith("- ")).map((l) => l.match(/^- ([A-Z]+ \d+\.\d+):/)?.[1] ?? l));
const lines = curated.filter((l) => l.startsWith("- "));
const isTestFile = (s) => /`(?:\.kiro\/hooks\/|scripts\/)?tests\//.test(s);
for (const t of tasks) {
  if (!listed.has(tid(t)) && !isTestFile(t.test)) lines.push(`- ${tid(t)}: ${t.test}`);
}
md.push("## Tasks whose proof is a result file, a run or a manual step");
md.push("");
md.push(intro[0] ?? "These tasks have no automated red test; their proof is a saved document or a dated run, and they are not claimed until that file exists.");
md.push("");
md.push(...lines);
md.push("");
md.push("## Counts");
md.push("");
const ticked = tasks.filter((t) => t.ticked).length;
md.push(`${reqs.size} requirements, ${totalCrit} acceptance criteria, ${covered} covered by at least one task; ${props.size} properties, ${citedProps} cited by at least one task; ${tasks.length} tasks, ${ticked} ticked.`);
md.push("");
md.push("| Spec | Requirements | Criteria | Covered (any spec) | Properties | Cited | Tasks |");
md.push("|---|---|---|---|---|---|---|");
for (const [dir, prefix] of Object.entries(SPECS)) {
  const s = perSpec.get(prefix);
  if (!s) continue;
  let cov = 0;
  for (const [r, crits] of reqs) if (r.startsWith(`${prefix}-R`)) cov += crits.filter((c) => critTasks.has(c)).length;
  let cited = 0;
  for (const p of props.keys()) if (p.startsWith(`${prefix}-P`) && propTasks.has(p)) cited++;
  const label = dir === "tatsuniya" ? "tatsuniya (TATSU)" : `${dir} (${prefix})`;
  md.push(`| ${label} | ${s.reqs} | ${s.crit} | ${cov} | ${s.props} | ${cited} | ${s.tasks} |`);
}
md.push("");

const text = md.join("\n");
for (const p of problems) process.stderr.write(`PROBLEM: ${p}\n`);
for (const p of props.keys()) if (!propTasks.has(p)) process.stderr.write(`NOTE: property ${p} is cited by no task\n`);

if (opts.check) {
  const norm = (s) => s.replace(/^Generated on .*? by `node/m, "Generated on <date> by `node");
  const same = norm(existing) === norm(text);
  process.stderr.write(same ? "traceability.md is current\n" : "traceability.md is stale\n");
  process.exit(same && problems.length === 0 ? 0 : 1);
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, text);
process.stderr.write(`wrote ${out}: ${reqs.size} requirements, ${totalCrit} criteria, ${covered} covered, ${props.size} properties, ${tasks.length} tasks\n`);
process.exit(problems.length === 0 ? 0 : 1);
