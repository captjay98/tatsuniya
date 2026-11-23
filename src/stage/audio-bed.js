// The synthesised sound bed (FRIGHT-R4.2 to R4.4): low filtered wind noise made in memory plus a faint drone, WebAudio
// only. No audio file, no fetch, no copyrighted music. Every gain change is a setTargetAtTime ramp with a non-zero time
// constant, so nothing clicks; a silence beat ramps to 0 and back. The caller starts it only after the reader's first
// gesture (the engine's `hasGesture` rule); this module never starts itself.

const MIN_TC = 0.02; // seconds: the smallest time constant we ever pass
const DEFAULT_TC = 0.25;
const SILENCE_TC = 0.08;
const clamp01 = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/**
 * @param {{AudioContextCtor?: (new () => any) | undefined}} [o] defaults to the page's AudioContext
 */
export function createAudioBed({ AudioContextCtor = typeof window === "undefined" ? undefined : window.AudioContext || window.webkitAudioContext } = {}) {
  let ctx = null;
  let master = null;
  let sources = [];
  let level = 0.3;
  let silent = false;
  let silenceTimer = 0;
  let dead = false;

  const ramp = (target, tc = DEFAULT_TC) => {
    if (!ctx || !master) return;
    const t = Math.max(MIN_TC, Number.isFinite(tc) ? tc : DEFAULT_TC);
    master.gain.setTargetAtTime(clamp01(target), ctx.currentTime, t);
  };

  return {
    available: () => typeof AudioContextCtor === "function",
    /** Build the graph on first call (after a gesture). Returns false when WebAudio is missing or the bed was destroyed. */
    start() {
      if (dead || typeof AudioContextCtor !== "function") return false;
      if (ctx) { ctx.resume?.(); ramp(silent ? 0 : level); return true; }
      try {
        ctx = new AudioContextCtor();
        master = ctx.createGain();
        master.gain.value = 0; // silent until the first ramp
        master.connect(ctx.destination);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(380, ctx.currentTime);
        filter.connect(master);
        const len = Math.max(1, Math.floor(ctx.sampleRate * 2));
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = last * 3.5; } // brown-ish noise
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        noise.loop = true;
        noise.connect(filter);
        noise.start();
        const drone = ctx.createOscillator();
        drone.type = "sine";
        drone.frequency.setValueAtTime(52, ctx.currentTime);
        drone.connect(filter);
        drone.start();
        sources = [noise, drone];
        ctx.resume?.();
        ramp(silent ? 0 : level, 1.2); // a slow fade in
        return true;
      } catch {
        this.destroy();
        return false;
      }
    },
    /** Set the bed level in [0, 1]. Held until the end of a silence beat. */
    setLevel(v, tc) {
      level = clamp01(v);
      if (!silent) ramp(level, tc);
    },
    /** A held silence: ramp to 0, then back to the level after `ms`. */
    silence(ms) {
      if (!ctx || dead) return;
      silent = true;
      ramp(0, SILENCE_TC);
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => { silent = false; ramp(level, 0.4); }, Math.max(0, Number(ms) || 0));
    },
    isSilent: () => silent,
    /** The live AudioContext once started (cues share it), else null. */
    context: () => ctx,
    stop() {
      clearTimeout(silenceTimer);
      silent = false;
      ramp(0, 0.3);
    },
    destroy() {
      dead = true;
      clearTimeout(silenceTimer);
      for (const s of sources) { try { s.stop?.(); } catch { /* already stopped */ } }
      sources = [];
      try { ctx?.close?.(); } catch { /* closing twice is harmless */ }
      ctx = null;
      master = null;
    },
  };
}

/** FRIGHT-R4.3: with no WebAudio the sound switch (and its label) is hidden and the tale stays complete. */
export function hideSoundSwitchIfUnavailable(input, bed) {
  if (!input || bed.available()) return false;
  const holder = input.closest?.("label") ?? input;
  holder.hidden = true;
  input.disabled = true;
  return true;
}
