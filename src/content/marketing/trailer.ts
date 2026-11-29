// MKT 5.2 (MKT-R3.2 to R3.4, R16.5; MKT-P10, MKT-P11). The trailer's words: the voice-over script, the captions, the player's labels and
// the end card. The shot list and timings are in config/trailer.json; tests/unit/TrailerCaptionsTest.ts keeps the two in step.
// Erasable TypeScript only: scripts import this file with Node's type stripping.
import type { TrailerConfig } from "./lib/schema";

/** Feature name -> a file that exists only while the built app has that feature. A shot may name only these (MKT-R3.4, MKT-P11). */
export const FEATURES = {
  lamp: "src/stage/lamp-motion.js",
  "fright-levels": "src/stage/fright-policy.js",
  "source-sheet": "src/stage/source-sheet.js",
  "lamp-death": "src/stage/lamp-death.js",
} as const;

/**
 * The end card's honest labels (closed list, labels.ts). The voice label is the default provider of config/voices.json
 * (`providers[0]`, today gemini), not a hard-coded one: scripts/tests/trailer-assets.test.mjs checks it. See docs/spec-issues.md, MKT-R3.3 vs D26.
 */
export const END_CARD_LABELS = ["AI-assisted art", "synthetic voice (AI)", "Modern Boko draft"] as const;

/**
 * The voice-over audio. `null` means none has been generated: the trailer is captions and synthesised sound only, and the page claims
 * no voice. A real value is set only when files exist under public/audio/trailer/ with a manifest (scripts/tests/trailer-audio-sources.test.mjs).
 */
export const VOICE_OVER: { audio: null | { dir: string; provider: string; label: string } } = { audio: null };

/** The labels an end card may show now: the voice label only when a voice-over exists (review R-1). Every consumer calls this.
 *  The voice labels are the closed list's `voice` kind (labels.ts); repeated here as a prefix test because Node's type stripping
 *  cannot import labels.ts without its extension, and the bundler cannot import it with one. TrailerCaptionsTest pins both. */
export function endCardLabels(audio: typeof VOICE_OVER.audio): string[] {
  return END_CARD_LABELS.filter((l) => audio !== null || !/^(synthetic voice|human narration)/i.test(l));
}

export const TRAILER = {
  heading: "The trailer",
  poster: { avif: "art/auta-dodo/lair.avif", webp: "art/auta-dodo/lair.webp", alt: "A dark mud porch with a small fire and a tall archway onto a night sky. Press play to see the trailer." },
  plateLabel: "AI-assisted art",
  captureSource: "A page of the printed 1913 to 1914 source.",
  loadFailed: "The trailer could not load. Check your connection and press play again.",
  playSound: "Play trailer (sound)",
  playQuiet: "Play without sound",
  pause: "Pause",
  resume: "Resume",
  replay: "Play again",
  calm: "Calm",
  calmOn: "Calm cut: cross-fades only, no sting.",
  transcript: "Transcript",
  levelNote: "Night level here; the tales go darker.",
  notesLead: "Content notes for Auta and the Dodo:",
  headphones: "Best with headphones.",
  voiceAbsent: "Voice-over not recorded yet: captions only.",
  ember: "The trailer is playing. Black, with one ember.",
  // Shot 5 steps through the four levels of the reader's level control (src/stage/fright-policy.js, first-run.js).
  levels: ["Gentle", "Night", "Full Dark", "Nightmare (tsoro)"], // D15: the top level's label (visual review r1 S-17)
  // The voice-over script. English lines are also the captions (MKT-R3.3); `Ga ta nan.` is the traditional opener of the product's
  // own opening ritual (MKT-R3.8), spoken in shot 3 and captioned with lang="ha".
  lines: [
    { text: "Hausa folk-tales, as they were first written down.", lang: "en" },
    { text: "Ga ta nan.", lang: "ha" },
    { text: "You choose how dark.", lang: "en" },
    { text: "Every word traced to the page it came from.", lang: "en" },
    { text: "Tatsuniya.", lang: "en" },
  ],
  endCard: { title: "Tatsuniya", line: "Seven tales, with more to come. Free to start." },
} as const;

export type TranscriptEntry = { shot: string; at: number; text: string; lang: "en" | "ha" };

/** Every spoken line with its start time, in time order: the transcript the player shows and the caption track it plays. */
export function transcript(c: Pick<TrailerConfig, "shots" | "hausaLines">): TranscriptEntry[] {
  const out: TranscriptEntry[] = [];
  for (const s of c.shots) {
    if (s.vo) out.push({ shot: s.id, at: s.at, text: s.vo, lang: "en" });
    for (const h of c.hausaLines) if (h.shot === s.id) out.push({ shot: s.id, at: s.at + Math.min(1, s.dur / 4), text: h.text, lang: "ha" });
  }
  return out.sort((a, b) => a.at - b.at);
}
