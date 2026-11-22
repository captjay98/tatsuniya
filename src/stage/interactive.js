// One interactive moment per tale (READ-R18.5, FRIGHT-R3; D4e). docs/interfaces.md: the tale names it in
// `fright.interactive` ("seven-stones" or null) and one beat names it in `beat.interactive`. A beat alone, or a second
// beat, never makes another moment. The `Skip to story` control is always shown with it.

/**
 * @param {{fright?: {interactive?: string | null}, beats?: {interactive?: string}[]}} tale
 * @returns {number} the zero-based index of the tale's one interactive beat, or -1
 */
export function interactiveBeat(tale) {
  const kind = tale?.fright?.interactive;
  if (typeof kind !== "string" || !kind) return -1;
  const beats = Array.isArray(tale?.beats) ? tale.beats : [];
  return beats.findIndex((b) => b?.interactive === kind);
}

/** The Skip control's label: the tale's `interactiveSkipLabel.en`, else "Skip to story". */
export function skipLabel(tale) {
  const en = tale?.fright?.interactiveSkipLabel?.en;
  return typeof en === "string" && en.trim() ? en.trim() : "Skip to story";
}

/** The accessible name always carries the words "Skip to story", even when the tale words its own label. */
export function skipAriaLabel(tale) {
  const label = skipLabel(tale);
  return /skip to story/i.test(label) ? label : `Skip to story: ${label}`;
}
