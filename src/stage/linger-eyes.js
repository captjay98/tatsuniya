// D41 C: pinpoint eyes that stay staring in the dark for about a second after the lamp leaves a revealed monster
// (docs/decisions.md D41). The host is decorative (aria-hidden, no pointer events): it carries no notice and takes no taps (UI-1).
// Off in Gentle and under Reduced Motion; one fade out, never a blink.

export const LINGER_MS = 1000;

export function lingerAllowed(fright, reducedMotion) {
  return !reducedMotion && fright !== "gentle";
}

/**
 * @param {HTMLElement} host the `.linger-eyes` element
 * @returns {{ update(s: { lit: boolean, monster: boolean, x: number, y: number, fright: string, reducedMotion: boolean }): void, dispose(): void }}
 */
export function createLingerEyes(host) {
  host.setAttribute("aria-hidden", "true");
  let wasLit = false;
  let last = { x: 0.5, y: 0.5 };
  let timer = 0;
  let lastShown = -Infinity;
  const clear = () => {
    if (timer) clearTimeout(timer);
    timer = 0;
    delete host.dataset.linger;
  };

  return {
    update({ lit, monster, x, y, fright, reducedMotion }) {
      const allowed = monster && lingerAllowed(fright, reducedMotion);
      if (!allowed) { wasLit = false; clear(); return; }
      if (lit) {
        wasLit = true;
        last = { x, y };
        clear();
        return;
      }
      if (!wasLit) return;
      wasLit = false;
      clear();
      const now = Date.now();
      if (now - lastShown < LINGER_MS) return; // one stare a second at most, however fast the lamp sweeps
      lastShown = now;
      host.style.setProperty("--linger-x", `${Math.round(last.x * 1000) / 10}%`);
      host.style.setProperty("--linger-y", `${Math.round(last.y * 1000) / 10}%`);
      host.dataset.linger = "true";
      timer = setTimeout(() => { timer = 0; delete host.dataset.linger; }, LINGER_MS);
    },
    dispose() {
      wasLit = false;
      clear();
    },
  };
}
