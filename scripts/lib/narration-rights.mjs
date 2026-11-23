// Narration rights check (CORP-R6.1, CORP-R6.3): a human recording is not used unless docs/narration/<slug>.md
// records a written agreement. The template is docs/narration/AGREEMENT-TEMPLATE.md.
import fs from "node:fs";
import path from "node:path";

export const SLUG = /^[a-z0-9-]+$/;
export const REQUIRED_FIELDS = [
  { label: "Narrator name" },
  { label: "Credit line" },
  { label: "Dialect" },
  { label: "Right to publish and sell", yes: true },
  { label: "Payment" },
  { label: "Signed", notNo: true },
  { label: "Aligner and version", aligner: true },
];
const WORDS = /^(todo|tbd|none yet|n\/a)\b/i;
// A placeholder has no letter or digit, a <...> slot, a [...] slot or one of the template words.
export const isPlaceholder = (v) => !/[\p{L}\p{N}]/u.test(v) || /<[^>]*>/.test(v) || /^\[.*\]$/.test(v) || WORDS.test(v);
const NEGATIVE = /^(no|not|pending|unsigned)\b/i;
const YES = /^yes(?:[,.;:\s]|$)/i;

// Lines inside a ``` fence are example text, never the agreement.
const unfenced = (text) => {
  let fenced = false;
  return text.split(/\r?\n/).filter((l) => {
    if (/^\s*```/.test(l)) { fenced = !fenced; return false; }
    return !fenced;
  });
};

export function checkNarrationRights(slug, { root = process.cwd(), humanAudio } = {}) {
  if (!SLUG.test(String(slug))) return { ok: false, problems: [`slug must match ${SLUG}`] };
  const rel = `docs/narration/${slug}.md`;
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) return { ok: false, problems: [`${rel} is missing: no written agreement, no human audio`] };
  const lines = unfenced(fs.readFileSync(file, "utf8"));
  const needAligner = humanAudio ?? humanAudioFiles(slug, { root }).length > 0;
  const problems = [];
  for (const f of REQUIRED_FIELDS) {
    const prefix = `- ${f.label.toLowerCase()}:`;
    const found = lines.filter((l) => l.toLowerCase().startsWith(prefix)).map((l) => l.slice(prefix.length).trim());
    if (found.length === 0) { problems.push(`${rel}: field "${f.label}" is missing`); continue; }
    if (found.length > 1) { problems.push(`${rel}: field "${f.label}" appears twice or more; keep one`); continue; }
    const v = found[0];
    // CORP-R6.3: the aligner is recorded when the recording is aligned, so "none yet" is allowed until human audio exists.
    if (f.aligner && !needAligner) continue;
    if (isPlaceholder(v)) problems.push(`${rel}: field "${f.label}" is empty or a placeholder`);
    else if (f.yes && (!YES.test(v) || v.includes("?"))) problems.push(`${rel}: "${f.label}" must start with "yes" and carry no question mark`);
    else if (f.notNo && NEGATIVE.test(v)) problems.push(`${rel}: "${f.label}" says the agreement is not signed`);
  }
  return { ok: problems.length === 0, problems };
}

// What counts as human narration: public/audio/<slug>/<nn|nnn>.opus or .wav (not .synthetic / .spitch), and any
// beat in public/data/tales/<slug>.json whose audio.kind is "human". Returns file names, then "tale JSON beat <n>".
export function humanAudioFiles(slug, { root = process.cwd() } = {}) {
  const out = [];
  const dir = path.join(root, "public/audio", slug);
  if (fs.existsSync(dir)) out.push(...fs.readdirSync(dir).filter((f) => /^\d{2,3}\.(opus|wav)$/.test(f)));
  const tale = path.join(root, "public/data/tales", `${slug}.json`);
  if (fs.existsSync(tale)) {
    try {
      const j = JSON.parse(fs.readFileSync(tale, "utf8"));
      for (const b of Array.isArray(j?.beats) ? j.beats : []) if (b?.audio?.kind === "human") out.push(`tale JSON beat ${b.n}`);
    } catch { /* an unreadable tale JSON is verify-tales' finding, not this check's */ }
  }
  return out;
}

// Every slug that has human audio of either kind.
export function slugsWithHumanAudio({ root = process.cwd() } = {}) {
  const slugs = new Set();
  for (const [dir, ext] of [["public/audio", null], ["public/data/tales", ".json"]]) {
    const d = path.join(root, dir);
    if (!fs.existsSync(d)) continue;
    for (const e of fs.readdirSync(d)) {
      const s = ext ? (e.endsWith(ext) ? e.slice(0, -ext.length) : "") : e;
      if (SLUG.test(s)) slugs.add(s);
    }
  }
  return [...slugs].filter((s) => humanAudioFiles(s, { root }).length > 0).sort();
}
