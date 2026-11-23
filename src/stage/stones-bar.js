// `#stones-bar` (FRIGHT-R3.1 to R3.7): the seven dots, throw, skip, hint, "n of 7" text and a resumable count.
// The rules live in the pure reducer (stones.js); this file only draws them and reports changes.
import { initialStones, stonesReducer, STONES } from "./stones.js";

/**
 * @param {{els: {bar?: HTMLElement, dots: HTMLElement, count?: HTMLElement, throwBtn: HTMLElement, skipBtn: HTMLElement},
 *   initial?: number, onChange?: (thrown: number) => void, onCue?: (cue: string) => void,
 *   onHint?: (show: boolean) => void, onDone?: () => void, onSkip?: () => void}} o
 */
export function createStonesBar({ els, initial = 0, onChange, onCue, onHint, onDone, onSkip }) {
  let s = initialStones(initial);
  let alive = true;

  function render() {
    els.dots.textContent = "";
    for (let i = 0; i < STONES; i++) {
      const dot = document.createElement("span");
      dot.className = `stone-dot${i < s.thrown ? " is-used" : ""}`;
      els.dots.appendChild(dot);
    }
    els.dots.setAttribute("role", "img");
    els.dots.setAttribute("aria-label", `${s.text} stones thrown`);
    if (els.count) els.count.textContent = s.text;
  }

  function send(event) {
    if (!alive) return;
    const before = s;
    s = stonesReducer(s, event);
    if (s === before) return;
    render();
    if (s.hint !== before.hint) onHint?.(s.hint);
    if (s.thrown !== before.thrown) onChange?.(s.thrown);
    if (event === "throw" && s.cue && s.thrown !== before.thrown) onCue?.(s.cue);
    if (s.done && !before.done && event !== "skip") onDone?.();
    if (event === "skip") onSkip?.(); // Skip always reaches the story, also from a stored 7 or after the dawn (FRIGHT-R3.4, R5.6)
  }

  const onThrow = () => send("throw");
  const onSkipClick = () => send("skip");
  els.throwBtn.addEventListener("click", onThrow);
  els.skipBtn.addEventListener("click", onSkipClick);
  render();

  return {
    state: () => s,
    setLamp: (on) => send(on ? "lampOn" : "lampOff"),
    render,
    destroy() {
      alive = false;
      els.throwBtn.removeEventListener("click", onThrow);
      els.skipBtn.removeEventListener("click", onSkipClick);
    },
  };
}
