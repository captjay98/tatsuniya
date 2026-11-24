// JUDGE 1.2, 1.3 (JUDGE-R1.1, R1.7; JUDGE-P1). The 90-second tour as data, and applyStep.
// The reader route passes real controls (stage.goTo, the level switch, the dialog openers); tests pass a recorder.
// Beats are zero-based (docs/interfaces.md section 4: goTo(beatIndex)), so "Beat 1" is 0.

export type TourOpen = "gate" | "gloss" | "source" | "stones";

export interface TourStep {
  id: string;
  label: string;
  tale: string;
  beat: number;
  /** Fright level id from config/fright.json. */
  fright?: "gentle" | "night" | "fulldark" | "nightmare";
  open?: TourOpen;
}

export interface TourControls {
  goTo(tale: string, beat: number): void;
  setFright(level: NonNullable<TourStep["fright"]>): void;
  open(what: TourOpen): void;
}

export const TOUR_STEPS: readonly TourStep[] = [
  { id: "gate", label: "Beat 1: the gate and the hotspots", tale: "auta-dodo", beat: 0, open: "gate" },
  { id: "gloss", label: "Beat 2: a word gloss and the 1913 to Modern Boko diff", tale: "auta-dodo", beat: 1, open: "gloss" },
  { id: "source", label: "Beat 2: the page scan beside the text", tale: "auta-dodo", beat: 1, open: "source" },
  { id: "full-dark", label: "Beat 4: Full Dark, the creeping Dodo and the Seven Stones", tale: "auta-dodo", beat: 3, fright: "fulldark", open: "stones" },
];

/** The last thing a judge reads (JUDGE-R1.7, D22). Free tales follow the catalogue free tier; titles are from corpus/candidates.json. */
export const TOUR_END = {
  href: "/shelf",
  linkLabel: "Open the shelf",
  sentence: "Seven tales, with more to come",
  freeTales: [
    { id: "auta-dodo", title: "How Auta Killed Dodo" },
    { id: "gizo-greedy-birds", title: "The Greedy Spider and the Birds" },
    { id: "lion-leopard", title: "The Lion and the Leopard" },
  ],
  stretchNote: "More tales are shown on the shelf as Coming until they are ready.",
} as const;

export type ApplyResult = { ok: true } | { ok: false; error: string };

/** Moves the reader to the step's beat, then sets the level, then opens the named surface. A failing control never throws. */
export function applyStep(step: TourStep, ctl: TourControls): ApplyResult {
  try {
    ctl.goTo(step.tale, step.beat);
    if (step.fright) ctl.setFright(step.fright);
    if (step.open) ctl.open(step.open);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export function applyAll(ctl: TourControls): ApplyResult[] {
  return TOUR_STEPS.map((s) => applyStep(s, ctl));
}
