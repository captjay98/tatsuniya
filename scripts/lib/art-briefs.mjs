// CORP 8.2 (CORP-R13.1, R13.2, R13.4, CORP-P23): the brief and provenance checks, pure over a parsed tale.
// Brief lines read (one per line, anywhere in art/briefs/<slug>.md):
//   Hand-made: <scene id>
//   Plate flag: <scene id> <sacred-text|gore|drawn-act>
//   Owner review: <scene id> <approved|rejected>
import fs from "node:fs";
import path from "node:path";

const FLAG_KINDS = ["sacred-text", "gore", "drawn-act"];
const read = (root, rel) => {
  if (typeof rel !== "string" || !rel || path.isAbsolute(rel) || rel.split("/").includes("..")) return null;
  try { const s = fs.readFileSync(path.join(root, rel), "utf8"); return s.trim() ? s : null; } catch { return null; }
};
const lines = (text, label) => [...text.matchAll(new RegExp(`^[ \\t>*-]*${label}:[ \\t]*(.+?)[ \\t]*$`, "gim"))].map((m) => (m[1] ?? "").split(/\s+/));

/** @returns {{ path: string, message: string }[]} */
export function checkBriefs(tale, root) {
  const out = [];
  const want = `art/briefs/${tale?.slug}.md`;
  for (const [key, s] of Object.entries(tale?.scenes ?? {})) {
    const p = `scenes.${key}`;
    const text = s?.brief === want ? read(root, s.brief) : null;
    if (text === null) {
      out.push({ path: `${p}.brief`, message: `brief ${JSON.stringify(s?.brief)} must be ${want} and exist with content (CORP-R13.1)` });
      continue;
    }
    const hand = lines(text, "Hand-made").some((w) => w[0] === key);
    if (s?.aiAssisted !== true && !hand) out.push({ path: `${p}.aiAssisted`, message: `scene ${key} must set aiAssisted: true unless ${want} has "Hand-made: ${key}" (CORP-R13.2)` });
    for (const w of lines(text, "Plate flag")) {
      if (w[0] === key && FLAG_KINDS.includes(w[1] ?? "")) out.push({ path: p, message: `scene ${key} is flagged ${w[1]} in ${want}; a flagged plate fails (CORP-R13.4)` });
    }
  }
  return out;
}

/**
 * Per scene: "flagged", "approved", "rejected" or "none". A scene counts as done only when "approved" (CORP-R13.4).
 * @returns {Record<string, "flagged" | "approved" | "rejected" | "none">}
 */
export function briefReviewState(tale, root) {
  const text = read(root, `art/briefs/${tale?.slug}.md`) ?? "";
  const flags = lines(text, "Plate flag");
  const reviews = lines(text, "Owner review");
  const out = {};
  for (const key of Object.keys(tale?.scenes ?? {})) {
    if (flags.some((w) => w[0] === key && FLAG_KINDS.includes(w[1] ?? ""))) { out[key] = "flagged"; continue; }
    const r = [...reviews].reverse().find((w) => w[0] === key && (w[1] === "approved" || w[1] === "rejected"));
    out[key] = r ? /** @type {"approved" | "rejected"} */ (r[1]) : "none";
  }
  return out;
}
