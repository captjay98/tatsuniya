// JUDGE 2.2 review round 2, SF-3 and SF-4. What /sources shows for one compiled tale, read from that tale's own data:
// its source block (pages, scans; docs/interfaces.md section 1, `source`) and the kind of audio its beats carry.
// Plain JS with no Node imports, so the page and scripts/sources-facts.mjs share it.
import { BADGE_HUMAN, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI, audioBadge, shelfAudioBadge, syntheticVoiceLabel } from "../tale-status.js";
import VOICES from "../../../config/voices.json" with { type: "json" };

export const NARRATION_NONE = "No narration: text only";

// Review F-9: the provider in the synthetic-voice line is the configured default (`providers[0]` of config/voices.json, D26),
// never a hard-coded name. "fake" is a test provider and is never shown as a voice.
// The configured default provider (`providers[0]`) names the legacy synthetic line, read inside narrationLine: a top-level
// constant built from PROVIDER_LABELS pulled tale-status.js into a shared chunk over the route JS budget.

/**
 * The narration line for an audio badge: human narration, a synthetic voice, or none. Mixed or missing audio is none.
 * @param {string | null | undefined} badge
 * @returns {string}
 */
export function narrationLine(badge) {
  if (badge === BADGE_HUMAN) return "Human narration";
  if (badge === BADGE_SYNTHETIC) return syntheticVoiceLabel(VOICES.providers[0]);
  if (badge === BADGE_SYNTHETIC_GEMINI) return syntheticVoiceLabel("gemini");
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
 * @returns {{ pages: string | null, scans: { label: string, href: string }[], audio: string, shelfBadge: string }}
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
    shelfBadge: shelfAudioBadge(tale),
  };
}
