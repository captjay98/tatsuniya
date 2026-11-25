// CORP 9.0 (CORP-R12.1, R12.2, R12.3, R12.5; CORP-P21): is a tale truly done?
// A tale is done only when every earlier tale in the D22 build order is done, `docs/tales/<slug>.md` records all nine
// checklist items with evidence, the sign-off names a human reviewer and a date, the compiled tale passes the
// verify-tales checks (pack budget included) and carries the same signed review, and its label is "Complete".
// Pure apart from reading files under `root`. An agent check is never a sign-off.
import fs from "node:fs";
import path from "node:path";
import { verifyTale } from "./verify-tales.mjs";
import { loadPackConfig } from "./pack-config.mjs";
import { provenanceLabel } from "../../src/lib/tale-status.js";

export const CHECKLIST_ITEMS = [
  "transcript proofread",
  "compile",
  "scenes and plates",
  "creature set",
  "sound design",
  "narration with the two voices",
  "fright config",
  "QA matrix",
  "owner review sign-off",
];

const named = (s) => typeof s === "string" && s.trim() !== "";
const dated = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

/** The build order of root: launch.json reviewOrder then stretchOrder. Throws if the file is unreadable. */
export function buildOrder(root) {
  const l = readJson(path.join(root, "corpus/launch.json"));
  return [...(l.reviewOrder ?? []), ...(l.stretchOrder ?? [])];
}

/**
 * Parse docs/tales/<slug>.md. Item lines look like `- [x] 4. Creature set — evidence text`; evidence may continue on
 * the indented lines that follow. Returns items 1..9 as { checked, evidence, block } or undefined when absent.
 */
export function parseChecklist(text) {
  const lines = text.split(/\r?\n/);
  const starts = [];
  lines.forEach((ln, i) => {
    const m = /^\s*[-*]\s*\[( |x|X)\]\s*([1-9])[.)]\s*(.*)$/.exec(ln);
    if (m) starts.push({ i, n: Number(m[2]), checked: m[1] !== " ", rest: m[3] ?? "" });
  });
  const items = {};
  starts.forEach((s, k) => {
    const end = k + 1 < starts.length ? starts[k + 1].i : lines.length;
    const cont = lines.slice(s.i + 1, end).filter((l) => !/^\s*(?:#|$)/.test(l) || l.trim() !== "").join(" ");
    const sep = /\s(?:—|–|--|:)\s+(.*)$/.exec(s.rest);
    const evidence = `${sep ? sep[1] : ""} ${cont}`.replace(/Reviewer:\s*[^;\n|]*[;|]?/gi, "").replace(/Date:\s*\S+/gi, "").trim();
    items[s.n] ??= { checked: s.checked, evidence, block: `${s.rest} ${cont}` };
  });
  return items;
}

/** The first gap in this tale's own record, ignoring the earlier tales. Returns a string or null. */
export function ownGap(root, slug, { verify = verifyTale } = {}) {
  const rel = `docs/tales/${slug}.md`;
  let text;
  try { text = fs.readFileSync(path.join(root, rel), "utf8"); } catch { return `${rel} does not exist: no checklist is recorded`; }
  const items = parseChecklist(text);
  for (let n = 1; n <= 9; n++) {
    const it = items[n];
    if (!it) return `${rel} has no item ${n} (${CHECKLIST_ITEMS[n - 1]})`;
    if (!it.checked) return `${rel} item ${n} (${CHECKLIST_ITEMS[n - 1]}) is not ticked`;
    if (it.evidence.replace(/\s/g, "").length < 8) return `${rel} item ${n} (${CHECKLIST_ITEMS[n - 1]}) records no evidence`;
  }
  const sign = items[9].block;
  const who = /Reviewer:\s*([^;\n|]+?)\s*(?:;|\||Date:|$)/i.exec(sign)?.[1]?.trim();
  const when = /Date:\s*(\d{4}-\d{2}-\d{2})/i.exec(sign)?.[1];
  if (!named(who)) return `${rel} item 9 (owner review sign-off) names no reviewer (write "Reviewer: <name>")`;
  if (/^\s*agent/i.test(who)) return `${rel} item 9 names "${who}", which is an agent; an agent check is never a sign-off`;
  if (!dated(when)) return `${rel} item 9 (owner review sign-off) has no date (write "Date: YYYY-MM-DD")`;

  const talePath = `public/data/tales/${slug}.json`;
  let tale;
  try { tale = readJson(path.join(root, talePath)); } catch { return `${talePath} does not exist or is not JSON: the tale is not compiled`; }
  let pack;
  let fright;
  try { pack = loadPackConfig(root); fright = readJson(path.join(root, "config/fright.json")); } catch (e) { return `cannot read the pack or fright config: ${e instanceof Error ? e.message : String(e)}`; }
  const faults = verify(tale, { file: talePath, mock: false, root, fright, pack, warnings: [] });
  if (faults.length) {
    const f = faults[0];
    return `verify-tales fails for ${slug}: [${f.check}] ${f.path ? `${f.path}: ` : ""}${f.message}${faults.length > 1 ? ` (and ${faults.length - 1} more)` : ""}`;
  }
  const r = tale.review ?? {};
  if (r.needsNativeReview !== false || r.status !== "complete") {
    return `${talePath} review is not signed (status ${JSON.stringify(r.status)}, needsNativeReview ${JSON.stringify(r.needsNativeReview)}); the reader still says "Modern Boko draft"`;
  }
  if (!named(r.by) || !dated(r.date)) return `${talePath} review.by and review.date must name the reviewer and a YYYY-MM-DD date`;
  if (r.by.trim().toLowerCase() !== who.toLowerCase() || r.date !== when) {
    return `the sign-off in ${rel} (${who}, ${when}) does not match ${talePath} review (${r.by}, ${r.date})`;
  }
  if (provenanceLabel(tale) !== "Complete") return `${talePath} is labelled "${provenanceLabel(tale)}", not "Complete" (every beat needs a sourcePage and a named human reviewer)`;
  return null;
}

/**
 * @returns {{ ok: boolean, gap: string | null, unknown?: boolean }} the first gap, naming the earliest unfinished tale
 */
export function checkTaleDone(root, slug, opts = {}) {
  let order;
  try { order = buildOrder(root); } catch (e) { return { ok: false, unknown: true, gap: `cannot read corpus/launch.json: ${e instanceof Error ? e.message : String(e)}` }; }
  const at = order.indexOf(slug);
  if (at < 0) return { ok: false, unknown: true, gap: `${slug} is not in the build order of corpus/launch.json (${order.join(", ")})` };
  for (const earlier of order.slice(0, at)) {
    const g = ownGap(root, earlier, opts);
    if (g) return { ok: false, gap: `the previous tale in the build order, ${earlier}, is not done: ${g}` };
  }
  const g = ownGap(root, slug, opts);
  return g ? { ok: false, gap: g } : { ok: true, gap: null };
}
