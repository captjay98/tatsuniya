// The unlit creep frame loop (FRIGHT-R2.1, R2.4, R5.1). One requestAnimationFrame chain that writes `--creep` through
// `write`. The loop asks for no frame at all when the rate is 0 (Gentle), reduced motion is on, the tab is hidden or the
// stage is destroyed, and `--creep` then reads 0. The reduced-motion check is the branch the `reduced-motion-fallback`
// hook looks for.
import { stepCreep } from "./creep.js";

const MAX_DT = 0.25; // seconds: a long gap (a throttled tab) is one small step, never a jump

/**
 * @param {{raf: (fn: (t: number) => void) => number, caf: (id: number) => void, write: (v: string) => void,
 *   inputs: () => {rate: number, lit: boolean, reducedMotion: boolean, hidden: boolean}, cfg?: object}} o
 */
export function createCreepLoop({ raf, caf, write, inputs, cfg = {} }) {
  let id = 0;
  let value = 0;
  let last = null;
  let dead = false;

  const off = () => {
    const i = inputs();
    return dead || i.reducedMotion || i.hidden || !(i.rate > 0);
  };
  const halt = () => {
    if (id) caf(id);
    id = 0;
    last = null;
    value = 0;
    write("0");
  };
  const frame = (t) => {
    id = 0;
    if (off()) { halt(); return; }
    const dt = last === null ? 0 : Math.min(MAX_DT, Math.max(0, (t - last) / 1000));
    last = t;
    const i = inputs();
    value = stepCreep(value, dt, i.lit, i.rate, cfg);
    write(String(Math.round(value * 1000) / 1000));
    id = raf(frame);
  };
  const begin = () => {
    if (dead) return;
    if (off()) { halt(); return; }
    if (id) return;
    last = null;
    id = raf(frame);
  };
  return {
    start: begin,
    resume: begin,
    stop: halt,
    destroy() { dead = true; halt(); },
    /** Push the value by `delta` (a thrown stone pushes it back); only while the loop is running. */
    add(delta) {
      if (!id) return;
      value = Math.min(1, Math.max(0, value + (Number.isFinite(delta) ? delta : 0)));
      write(String(Math.round(value * 1000) / 1000));
    },
    value: () => value,
  };
}
