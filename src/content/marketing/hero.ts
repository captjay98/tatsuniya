// MKT 4.3 (MKT-R2.3, MKT-R2.6). The home hero's words and its plate. Plain copy, no number that is not in a file.
// The plate and the creature are the auta-dodo lair scene (public/data/tales/auta-dodo.json): the alt text and the content notes
// below are copied from that file and tests/unit/HeroStateTest.ts fails if they drift. Erasable TypeScript only.

export const HERO = {
  name: "Tatsuniya",
  sentence: "Hausa night tales as they were first printed, read beside the page they came from.",
  primary: "Read a tale free",
  light: "Light the lamp",
  hint: "Drag the lamp",
  soundOn: "Sound on (best with headphones)",
  soundOff: "Sound off",
  calm: "Calm",
  // Shown before any sound starts (MKT-R17.3): the hero is capped at the Night level.
  levelNote: "Night level here; the tale goes darker.",
  notesLead: "Content notes for Auta and the Dodo:",
  plateLabel: "AI-assisted art",
  lampGroup: "The lamp. Drag it, or use the arrow keys, to see what the light finds.",
  calmWhy: {
    "reduced-motion": "Calm is on because Reduced Motion is set.",
    gentle: "Calm is on because Gentle is chosen.",
    "unreadable-settings": "Calm is on because your settings could not be read.",
    chosen: "Calm is on, as you chose.",
  },
  notSaved: "Not saved. Calm is on for this visit only.",
  plate: {
    avif: "art/auta-dodo/lair.avif",
    webp: "art/auta-dodo/lair.webp",
    alt: "A small fire burns low in a mud porch, with seven round stones lying in the embers. Ahead, a tall dark archway opens onto thorn trees and a night sky. A tall dark shape stoops outside the arch, head turned away, with two faint ember points for eyes.",
  },
  // The cutout is the same scene's own layer, drawn in the aperture only (PL-2: same 1376x768 canvas as the plate).
  creature: {
    avif: "art/auta-dodo/lair-creature.avif",
    webp: "art/auta-dodo/lair-creature.webp",
  },
  notes: ["killing", "eating people", "slavery", "beating", "marriage/wives", "death"],
} as const;
