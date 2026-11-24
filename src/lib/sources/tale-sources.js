// JUDGE 2.2 review round 2, SF-3 and SF-4. What /sources shows for one compiled tale, read from that tale's own data:
// its source block (pages, scans; docs/interfaces.md section 1, `source`) and the kind of audio its beats carry.
// Plain JS with no Node imports, so the page and scripts/sources-facts.mjs share it.
import { BADGE_HUMAN, BADGE_SYNTHETIC, audioBadge } from "../tale-status.js";

export const NARRATION_NONE = "No narration: text only";

/**
 * The narration line for an audio badge: human narration, a synthetic voice, or none. Mixed or missing audio is none.
 * @param {string | null | undefined} badge
 * @returns {string}
 */
export function narrationLine(badge) {
  if (badge === BADGE_HUMAN) return "Human narration";
  if (badge === BADGE_SYNTHETIC) return "Synthetic voice (Spitch)";
  return NARRATION_NONE;
}

const named = (s) => typeof s === "string" && s.trim() !== "" && !/^\s*agent/i.test(s);
const archive = (u) => {
  try {
    return typeof u === "string" && new URL(u).hostname === "archive.org";
  } catch {
    return false;
  }
};

/**
 * @param {any} tale a compiled tale (schema v2)
 * @returns {{ pages: string | null, scans: { label: string, href: string }[], audio: string }}
 */
export function taleSourceFacts(tale) {
  const src = tale?.source ?? {};
  const pages = typeof src.pages === "string" && src.pages.trim() !== "" ? src.pages.trim() : null;
  const signed = named(tale?.review?.by);
  const scans = [];
  if (archive(src.scans?.primary)) scans.push({ label: "Scan of the printed book (Internet Archive)", href: src.scans.primary });
  if (archive(src.scans?.hausa) && src.scans.hausa !== src.scans?.primary) {
    scans.push({ label: "Scan of the Hausa text (Internet Archive)", href: src.scans.hausa });
  }
  return {
    pages: pages === null ? null : signed ? pages : `${pages} (agent-checked)`,
    scans,
    audio: narrationLine(audioBadge(tale)),
  };
}
