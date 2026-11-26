// Honest status labels derived from tale data only (CORP 4.1, 4.2). Plain JS, no Node imports, so the app and scripts share it.
// Requirements CORP-R4.1, CORP-R4.2, CORP-R4.3, CORP-R5.6. Properties CORP-P9, CORP-P11.

// The one display name of a synthetic-voice provider (owner ruling, 26 Nov 2026: "(AI)", not "(Gemini)").
// The provider id stays "gemini" in the data (audio.provider, manifest.provider); only what the reader sees changes.
// It lives here, not in its own module, so the reader's route chunks do not gain a shared chunk (marketing budget).
// The label still says "synthetic" and never "human" (honesty steering).
export const PROVIDER_LABELS = { gemini: "AI", spitch: "Spitch" };
/** The display name for a provider id, or undefined when the id is not a known provider. */
export const providerLabel = (provider) => (Object.hasOwn(PROVIDER_LABELS, provider ?? "") ? PROVIDER_LABELS[provider] : undefined);
/** "Synthetic voice (AI)" for a known provider; "Synthetic voice" otherwise. */
export const syntheticVoiceLabel = (provider) => {
  const l = providerLabel(provider);
  return l ? `Synthetic voice (${l})` : "Synthetic voice";
};

export const DRAFT_LABEL = "Modern Boko draft";
export const BADGE_HUMAN = "Human narration";
export const BADGE_SYNTHETIC = "Text + synthetic audio (Spitch)";
// A literal, not built from providerLabel(): a call at module top level is a side effect that stopped the bundler from
// tree-shaking this module into its callers (it became a shared chunk over the route JS budget). SyntheticLabelTest pins it.
export const BADGE_SYNTHETIC_GEMINI = "Text + synthetic audio (AI)";
export const BADGE_PREVIEW = "Text preview";

const named = (s) => typeof s === "string" && s.trim() !== "";
const dated = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

/**
 * The provenance kicker. "Modern Boko draft" unless a named, dated human review exists and the tale no longer
 * needs native review. An agent check never lifts it. Fails closed on a missing or odd review block.
 * @param {{ review?: { status?: string, by?: string|null, date?: string|null, needsNativeReview?: boolean } } | null | undefined} tale
 * @returns {string}
 */
export function provenanceLabel(tale) {
  const r = tale?.review;
  if (!r || r.needsNativeReview !== false) return DRAFT_LABEL;
  if (!named(r.by) || !dated(r.date)) return DRAFT_LABEL;
  if (/^\s*agent/i.test(r.by)) return DRAFT_LABEL; // an agent check is never a human review
  // TATSU-R2.8: "Complete" also needs a source page on every beat. A tale object that carries no beats array at all
  // (a bare review block) is judged on its review alone; a real tale always carries its beats.
  if (r.status === "complete") {
    const beats = tale?.beats;
    if (Array.isArray(beats) && (beats.length === 0 || !beats.every((b) => typeof b?.sourcePage === "string" && b.sourcePage.trim() !== ""))) return DRAFT_LABEL;
    return "Complete";
  }
  if (r.status === "reviewed") return "Modern Boko";
  return DRAFT_LABEL;
}

const isSynthetic = (k) => k === "spitch" || k === "synthetic";

/**
 * The audio badge, from the beats only. Mixed or missing audio is a text preview, never a human badge.
 * @param {{ beats?: { audio?: { kind?: string } | null }[] } | null | undefined} tale
 * @returns {"Human narration" | "Text + synthetic audio (Spitch)" | "Text preview"}
 */
export function audioBadge(tale) {
  const beats = tale?.beats;
  if (!Array.isArray(beats) || beats.length === 0) return BADGE_PREVIEW;
  const kinds = beats.map((b) => (b && typeof b.audio === "object" && b.audio !== null ? b.audio.kind : undefined));
  if (kinds.every((k) => k === "human")) return BADGE_HUMAN;
  if (kinds.every(isSynthetic)) {
    // The provider is named only when every beat's audio says so (interfaces 9.2); otherwise the legacy wording stands.
    if (beats.every((b) => b?.audio?.provider === "gemini")) return BADGE_SYNTHETIC_GEMINI;
    return BADGE_SYNTHETIC;
  }
  return BADGE_PREVIEW;
}

/**
 * The shelf's audio badge, from the beats only, worded as the reader's badge is (src/stage/player.js):
 * all human -> "Human narration"; all synthetic -> "synthetic voice (<Provider>)" when every beat names one known provider,
 * else "synthetic voice"; anything else (none, mixed) -> "Text preview". PR-9: the shelf never keeps its own list.
 * @param {{ beats?: { audio?: { kind?: string, provider?: string } | null }[] } | null | undefined} tale
 * @returns {string}
 */
export function shelfAudioBadge(tale) {
  const beats = tale?.beats;
  if (!Array.isArray(beats) || beats.length === 0) return BADGE_PREVIEW;
  const kinds = beats.map((b) => (b && typeof b.audio === "object" && b.audio !== null ? b.audio.kind : undefined));
  if (kinds.every((k) => k === "human")) return BADGE_HUMAN;
  if (kinds.every(isSynthetic)) {
    const names = new Set(beats.map((b) => (b?.audio?.kind === "spitch" ? "spitch" : (b?.audio?.provider ?? ""))));
    const only = names.size === 1 ? [...names][0] : undefined;
    const label = only ? providerLabel(only) : undefined;
    return label ? `synthetic voice (${label})` : "synthetic voice";
  }
  return BADGE_PREVIEW;
}

const TAIL = 0.35;
const NO_WORDS_SECONDS = 4.5;

/**
 * Data for the silent text-cadence preview of a beat: the beat's own word timings, no audio source, and the
 * duration the player runs (last word end plus a tail). It is the no-audio path; it never points at a clip.
 * @param {{ words?: { w: string, t0: number, t1: number }[] } | null | undefined} beat
 * @returns {{ silent: true, src: null, words: { w: string, t0: number, t1: number }[], durationSec: number }}
 */
export function cadencePreview(beat) {
  const words = Array.isArray(beat?.words) ? beat.words.map((x) => ({ w: x.w, t0: x.t0, t1: x.t1 })) : [];
  const last = words[words.length - 1];
  return { silent: true, src: null, words, durationSec: (last ? last.t1 : NO_WORDS_SECONDS) + TAIL };
}
