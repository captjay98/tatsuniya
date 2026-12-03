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
  // Shown before any sound starts (MKT-R17.3): the hero is capped at the Night level. Short on purpose (owner, 27 Nov).
  levelNote: "Night level.",
  notesLead: "Content notes:",
  plateLabel: "AI-assisted art",
  lampGroup: "The lamp. Drag it, or use the arrow keys, to see what the light finds.",
  calmWhy: {
    "reduced-motion": "Calm is on because Reduced Motion is set.",
    "reduced-data": "Calm is on because your device asks to save data.",
    gentle: "Calm is on because Gentle is chosen.",
    "unreadable-settings": "Calm is on because your settings could not be read.",
    chosen: "Calm is on, as you chose.",
  },
  notSaved: "Not saved. Calm is on for this visit only.",
  plate: {
    avif: "art/auta-dodo/lair.avif",
    webp: "art/auta-dodo/lair.webp",
    alt: "Inside a cracked mud porch, a low fire burns with seven round stones set in its embers. At the left a tall, gaunt night-ogre with sunken glowing eyes stoops in the dark, its long fingers touching the floor at the edge of the firelight. At the right a tall arch opens onto black thorn bushes. When the lamp finds it, a gaunt horned shape stoops by the arch with its head bowed and its face unseen.",
  },
  // The cutout is the same scene's own layer, drawn in the aperture only (PL-2: same 1376x768 canvas as the plate).
  creature: {
    avif: "art/auta-dodo/lair-creature.avif",
    webp: "art/auta-dodo/lair-creature.webp",
  },
  notes: ["killing", "eating people", "slavery", "beating", "marriage/wives", "death"],
} as const;
