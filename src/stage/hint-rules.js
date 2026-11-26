// Which lamp hint shows (d41-reader-r1 F5b, F7). Pure.
const RANK = { gentle: 0, night: 1, fulldark: 2, nightmare: 3 };

/**
 * True when the "Drag the lamp" hint stays hidden: already done, Reduced Motion, below Full Dark, while the
 * "Light the lamp" button is shown (the two sat on top of each other). The headphones prompt does not hide it: the CSS
 * stacks the hint under the prompt (class is-below-prompt).
 * @param {{hintDone: boolean, reducedMotion: boolean, fright: string, lightLampShown: boolean}} s
 */
export function dragHintHidden(s) {
  const rank = RANK[String(s.fright).replace(/[^a-z]/g, "")] ?? 1;
  return Boolean(s.hintDone || s.reducedMotion || rank < RANK.fulldark || s.lightLampShown);
}
