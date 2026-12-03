// MKT 6.1 (MKT-R4.1, MKT-R2.7). The home page's words after the hero. Plain copy; every count is a word, not a digit; no price.
// Step pictures are the tale's own plates and a page of the printed source, with the label the guard wants (label-guard.ts).
// Erasable TypeScript only (copy-lint reads it).

/** The printed page the step four scan shows: the first English page of Auta and the Dodo. A number, not copy. Kept as a constant so
 *  the home page does not bundle the tale data; tests/unit/MarketingReviewFixesTest.ts (N-e) fails if it drifts from beat 1's own
 *  `sourcePage` in public/data/tales/auta-dodo.json (SP-5). */
export const FIRST_PAGE = 408;

export type Step = { n: string; title: string; text: string; media: { kind: "plate" | "scan"; avif?: string; webp: string; alt: string; label: string; caption: string } };

export const HOME = {
  how: {
    heading: "How it works",
    steps: [
      {
        n: "One",
        title: "Pick a tale and how dark",
        text: "Gentle, Night, Full Dark or Nightmare. A first visit starts at Night.",
        media: { kind: "plate", avif: "art/auta-dodo/town.avif", webp: "art/auta-dodo/town.webp", alt: "A narrow lane between low flat-roofed mud walls in a Hausa town at night, almost black. At the left a small arched doorway glows faintly, one clay lamp on its step. The rest of the lane is empty dark. No one is in sight.", label: "AI-assisted art", caption: "The town, from Auta and the Dodo." },
      },
      {
        n: "Two",
        title: "Read Hausa beside English",
        text: "Modern Hausa draft paired line by line with the English.",
        media: { kind: "plate", avif: "art/auta-dodo/compound.avif", webp: "art/auta-dodo/compound.webp", alt: "A cracked mud-walled yard at night. At the left a wide doorway is black inside, and deep in it a tall gaunt shape with two ember-lit eyes and long fingers stands motionless. At the right a small lit doorway shows a grown woman and a child sitting close by a lamp, with two clay pots outside.", label: "AI-assisted art", caption: "A compound, from Auta and the Dodo." },
      },
      {
        n: "Three",
        title: "Drag the lamp into the dark",
        text: "Search the room by lamplight. Sound waits until you press play.",
        media: { kind: "plate", avif: "art/auta-dodo/lair.avif", webp: "art/auta-dodo/lair.webp", alt: "Inside a cracked mud porch, a low fire burns with seven round stones set in its embers. At the left a tall, gaunt night-ogre with sunken glowing eyes stoops in the dark, its long fingers touching the floor at the edge of the firelight. At the right a tall arch opens onto black thorn bushes.", label: "AI-assisted art", caption: "The porch, from Auta and the Dodo." },
      },
      {
        n: "Four",
        title: "Open the 1913 source page",
        text: "Every beat opens the original printed page beside it.",
        media: { kind: "scan", webp: `scans/auta-dodo/tremearne-p${FIRST_PAGE}.webp`, alt: "A page of the printed 1913 book, with the English text of Auta and the Dodo.", label: "Public domain scan", caption: "Hausa Superstitions and Customs (1913)." },
      },
    ] as readonly Step[],
  },
  tales: {
    heading: "The tales",
    lead: "Seven tales, with more to come. Free to start.",
    comingHeading: "Coming",
    comingNote: "Three more are Coming.",
    openCard: "Open",
  },
  tiers: { heading: "What costs what" },
  closing: {
    heading: "Light a lamp and read",
    text: "Start with a free tale. No account, no payment.",
    action: "Start reading",
  },
} as const;
