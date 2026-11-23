// Seven Stones state machine (FRIGHT-R3). Pure reducer; ported from the stone handlers in mocks/theater/motion-theater.js.

export const STONES = 7;

/**
 * @param {number} [thrown] a persisted count (FRIGHT-R3.7), clamped to 0..7
 */
export function initialStones(thrown = 0) {
  const n = Number.isFinite(thrown) ? Math.min(STONES, Math.max(0, Math.floor(thrown))) : 0;
  return { thrown: n, lamped: false, done: n === STONES, hint: false, cue: /** @type {string | null} */ (null), text: `${n} of ${STONES}` };
}

const withCount = (s, patch) => {
  const n = { ...s, ...patch };
  n.text = `${n.thrown} of ${STONES}`;
  return n;
};

/**
 * @param {ReturnType<typeof initialStones>} state
 * @param {string | {type: string}} event throw | skip | lampOn | lampOff
 */
export function stonesReducer(state, event) {
  const type = typeof event === "string" ? event : event?.type;
  switch (type) {
    case "lampOn":
      return withCount(state, { lamped: true, hint: false });
    case "lampOff":
      return withCount(state, { lamped: false });
    case "throw": {
      if (state.done) return state;
      if (!state.lamped) return withCount(state, { hint: true, cue: null });
      const thrown = Math.min(STONES, state.thrown + 1);
      const done = thrown === STONES;
      return withCount(state, { thrown, done, hint: false, cue: done ? "dawn" : "sizzle" });
    }
    case "skip":
      // Always reachable, no fright effect: no cue, no hint.
      return withCount(state, { thrown: STONES, done: true, hint: false, cue: null });
    default:
      return state;
  }
}

/** `--dawn` is 1 exactly when the machine is done. */
export const dawnFor = (state) => (state.done ? 1 : 0);
