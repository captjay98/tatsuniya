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
        title: "Choose a tale and how dark",
        text: "Pick a tale, then Gentle, Night, Full Dark or Nightmare. A first visit starts at Night.",
        media: { kind: "plate", avif: "art/auta-dodo/town.avif", webp: "art/auta-dodo/town.webp", alt: "A lane through a walled Hausa town at night. Wooden gates are shut, thatched round mud grain bins stand behind the walls, bare thorn trees rise over them, and one wall torch burns at the left. The lane bends away into empty dark on the right.", label: "AI-assisted art", caption: "The town, from Auta and the Dodo." },
      },
      {
        n: "Two",
        title: "Read the Hausa line with the English line",
        text: "Each line has the modern Hausa spelling with the English beside it. The Hausa is a draft until a Hausa reader signs it.",
        media: { kind: "plate", avif: "art/auta-dodo/compound.avif", webp: "art/auta-dodo/compound.webp", alt: "A cracked mud-walled yard at night. At the left a wide doorway is black inside. At the right a small lit doorway shows two dark figures, a grown woman and a child, sitting close by a lamp, with two clay pots outside.", label: "AI-assisted art", caption: "A compound, from Auta and the Dodo." },
      },
      {
        n: "Three",
        title: "Light the lamp and hear it",
        text: "Drag the lamp to see what is in the dark. Sound starts only when you press play, and the tale reads fully with sound off.",
        media: { kind: "plate", avif: "art/auta-dodo/lair.avif", webp: "art/auta-dodo/lair.webp", alt: "Inside a cracked mud porch, a low fire burns with seven round stones set in its embers. At the right a tall arch opens onto black thorn bushes.", label: "AI-assisted art", caption: "The porch, from Auta and the Dodo." },
      },
      {
        n: "Four",
        title: "Open the 1913 page to check the source",
        text: "Every line names the printed page it came from, and the scan opens beside it.",
        media: { kind: "scan", webp: `scans/auta-dodo/tremearne-p${FIRST_PAGE}.webp`, alt: "A page of the printed 1913 book, with the English text of Auta and the Dodo.", label: "Public domain scan", caption: "A page of Hausa Superstitions and Customs (1913)." },
      },
    ] as readonly Step[],
  },
  tales: {
    heading: "The tales",
    lead: "Seven tales, with more to come. Free to start.",
    comingHeading: "Coming",
    comingNote: "The last three cards are Coming. They are not ready, and they arrive as updates if they are built.",
    openCard: "Open",
  },
  tiers: { heading: "What costs what" },
  closing: {
    heading: "Light a lamp and read",
    text: "Start with a free tale. No account, no payment.",
    action: "Start reading",
  },
} as const;
