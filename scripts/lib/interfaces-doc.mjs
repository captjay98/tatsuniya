// IFACE 1.1, 1.2 (IFACE-R1.1 to R1.5, IFACE-P1 to P4). Parser and hygiene checks for docs/interfaces.md.
// A block is the fenced text directly after an `<!-- iface:<name> -->` comment. Nothing here throws on a bad document:
// every check returns a list of problem strings (never a secret value) and the caller prints them all.
import fs from "node:fs";
import path from "node:path";
import { scanText } from "./secret-scan.mjs";

const TAG = /^<!--\s*iface:([A-Za-z0-9_-]*)\s*-->\s*$/;
const FENCE = /^```/;
const HEADING = /^(#{2,3}) (.+?)\s*$/;

/**
 * @param {string} markdown
 * @returns {{ blocks: Map<string,string>, sections: { level: number, title: string, line: number, parent: number, body: string, blocks: string[] }[], problems: string[] }}
 */
export function parse(markdown) {
  const lines = String(markdown ?? "").split("\n");
  const blocks = new Map();
  const problems = [];
  /** @type {{ level: number, title: string, line: number, parent: number, body: string[], blocks: string[] }[]} */
  const sections = [];
  let cur = -1;
  let i = 0;
  const stack = []; // indexes of open headings by level
  while (i < lines.length) {
    const line = lines[i] ?? "";
    const tag = TAG.exec(line);
    if (tag) {
      const name = tag[1] ?? "";
      let j = i + 1;
      while (j < lines.length && (lines[j] ?? "").trim() === "") j++;
      if (!name) problems.push(`line ${i + 1}: an iface tag has no name`);
      if (j >= lines.length || !FENCE.test(lines[j] ?? "")) {
        problems.push(`block "${name}" (line ${i + 1}) has no fenced block after its tag`);
        i++;
        continue;
      }
      let k = j + 1;
      while (k < lines.length && !FENCE.test(lines[k] ?? "")) k++;
      if (k >= lines.length) {
        problems.push(`block "${name}" (line ${i + 1}) is never closed`);
        break;
      }
      if (name) {
        if (blocks.has(name)) problems.push(`duplicate block "${name}" (line ${i + 1})`);
        else blocks.set(name, lines.slice(j + 1, k).join("\n"));
        if (cur >= 0) sections[cur]?.blocks.push(name);
      }
      i = k + 1;
      continue;
    }
    if (FENCE.test(line)) { // a fence not owned by a tag: skip it whole so its lines are never headings
      let k = i + 1;
      while (k < lines.length && !FENCE.test(lines[k] ?? "")) k++;
      if (cur >= 0) sections[cur]?.body.push(...lines.slice(i, Math.min(k + 1, lines.length)));
      i = k + 1;
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      const level = (h[1] ?? "##").length;
      while (stack.length && (sections[stack[stack.length - 1] ?? 0]?.level ?? 0) >= level) stack.pop();
      sections.push({ level, title: h[2] ?? "", line: i + 1, parent: stack.length ? (stack[stack.length - 1] ?? -1) : -1, body: [], blocks: [] });
      cur = sections.length - 1;
      stack.push(cur);
    } else if (cur >= 0) sections[cur]?.body.push(line);
    i++;
  }
  return { blocks, sections: sections.map((s) => ({ ...s, body: s.body.join("\n") })), problems };
}

/** Block names cited as `iface:<name>` in task or spec text. @param {string[]} texts */
export function citedBlocks(texts) {
  const out = new Set();
  for (const t of texts) for (const m of String(t).matchAll(/iface:([a-z0-9][a-z0-9-]*)/g)) out.add(m[1] ?? "");
  return out;
}

export function checkCited(parsed, cited) {
  return [...cited].filter((n) => !parsed.blocks.has(n)).sort().map((n) => `cited block "${n}" is not in docs/interfaces.md`);
}

const PREFIXES = { tatsuniya: "TATSU", "corpus-and-tale-pipeline": "CORP", "reader-engine": "READ", "fright-engine": "FRIGHT", "library-offline-pwa": "LIB", "class-packet-and-exam-mode": "PACK", "judges-tour-and-pricing": "JUDGE", "marketing-site": "MKT", deploy: "DEPLOY", interfaces: "IFACE" };
const TASK_REF = /\b(TATSU|CORP|READ|FRIGHT|LIB|PACK|JUDGE|MKT|DEPLOY|IFACE) (\d+\.\d+)\b/g;

/** Every task id ("CORP 1.2") in `.kiro/specs/<spec>/tasks.md` under root. @returns {Set<string>} */
export function loadTaskIds(root) {
  const ids = new Set();
  for (const [dir, prefix] of Object.entries(PREFIXES)) {
    const f = path.join(root, ".kiro/specs", dir, "tasks.md");
    if (!fs.existsSync(f)) continue;
    for (const m of fs.readFileSync(f, "utf8").matchAll(/^- \[[ xX]\] (\d+\.\d+)\b/gm)) ids.add(`${prefix} ${m[1]}`);
  }
  return ids;
}

/** IFACE-R1.3: each section that holds a block has Owner, Status (own or its parent's) and names tasks that exist. */
export function checkSections(parsed, taskIds) {
  const problems = [];
  const chainText = (s) => {
    const parts = [s.body];
    let p = s.parent;
    while (p >= 0) { const ps = parsed.sections[p]; if (!ps) break; parts.push(ps.body); p = ps.parent; }
    return parts.join("\n");
  };
  for (const s of parsed.sections) {
    if (s.blocks.length === 0) continue;
    const label = `section "${s.title}" (blocks ${s.blocks.join(", ")})`;
    const text = chainText(s);
    if (!/^Owner:\s*\S/m.test(text)) problems.push(`${label} has no Owner line`);
    if (!/\bStatus(?::\s*|\s+)(`(?:exists|mock|new)`|per row)/.test(text)) problems.push(`${label} has no Status line (exists, mock, new or per row)`);
    const refs = [...text.matchAll(TASK_REF)].map((m) => `${m[1]} ${m[2]}`);
    if (refs.length === 0) problems.push(`${label} names no task that builds or pins it`);
    for (const r of new Set([...s.body.matchAll(TASK_REF)].map((m) => `${m[1]} ${m[2]}`))) {
      if (!taskIds.has(r)) problems.push(`${label} names ${r}, but there is no such task`);
    }
  }
  return problems;
}

/** IFACE-R1.4: findings carry the line and pattern name, never the matched text. */
export function checkSecrets(markdown) {
  return scanText(String(markdown)).map((h) => `line ${h.line}: secret-like string (${h.pattern})`);
}

/** IFACE-R1.5: a line marked Assumption cites a spec-issues id that has a heading in docs/spec-issues.md. */
export function checkAssumptions(markdown, issuesText) {
  const problems = [];
  const have = new Set([...String(issuesText).matchAll(/^#{1,4} ([A-Z]+-SI-\d+)\b/gm)].map((m) => m[1]));
  String(markdown).split("\n").forEach((line, i) => {
    if (!/(?<!\*\*)Assumption(?!\*\*)/.test(line)) return;
    const ids = [...line.matchAll(/\b([A-Z]+-SI-\d+)\b/g)].map((m) => m[1] ?? "");
    if (ids.length === 0) problems.push(`line ${i + 1}: Assumption cites no spec-issues id`);
    for (const id of ids) if (!have.has(id)) problems.push(`line ${i + 1}: Assumption cites ${id}, which has no entry in docs/spec-issues.md`);
  });
  return problems;
}
