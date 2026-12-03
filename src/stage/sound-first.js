// The sound-first layer (FRIGHT-R10, FRIGHT-P20): the "Best with headphones" rule, breath and footsteps panned toward
// the unseen threat, held silences, a heartbeat that follows dread, a voice and a bed that are independent, switches
// that persist, and a sound plus a non-sound counterpart for every peak. WebAudio only, no file, no fetch.
// Nothing here creates an AudioContext until start() is called from a reader gesture (the engine's `hasGesture` rule),
// and no scare cue plays in Gentle or under Reduced Motion (FRIGHT-R5.1), where the counterpart carries the beat.
import { createAudioBed } from "./audio-bed.js";
import { levelRank, normLevel } from "./first-run.js";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const KEY = { sound: "tatsuniya_sound", vibration: "tatsuniya_vibration" };

/** FRIGHT-R10.1: a tale of level night or above gets the prompt; an unknown level fails closed to gentle (no prompt). */
export const headphonesPromptNeeded = (level) => levelRank(normLevel(level)) >= levelRank("night");

/** FRIGHT-R10.2: the stereo pan that puts a sound on the threat's side of the lamp, in [-1, 1]. Positions are plate fractions. */
export function panFor(threatX, lampX) {
  if (!Number.isFinite(threatX) || !Number.isFinite(lampX)) return 0;
  return clamp((threatX - lampX) * 2, -1, 1);
}

// FRIGHT-R10.4: the sound cue of each kind, and what carries the beat with sound off (the lamp, the line or a still).
const PLAN = {
  sound: { sound: "footsteps", counterpart: "text" },
  lamp: { sound: "thump", counterpart: "lamp" },
  text: { sound: "breath", counterpart: "text" },
  creature: { sound: "footsteps", counterpart: "still" },
  clip: { sound: "thump", counterpart: "still" },
  haptic: { sound: "thump", counterpart: "lamp" },
};
/** @returns {{sound: string, counterpart: "lamp"|"text"|"still"}} both parts of a peak; an unknown kind gets the still. */
export const peakPlan = (event) => PLAN[event?.kind] ?? { sound: "thump", counterpart: "still" };

/**
 * @param {{AudioContextCtor?: Function, store?: {get: (k: string) => string | null, set: (k: string, v: string) => void}, cfg?: {heartbeat?: {minBpm?: number, maxBpm?: number}}, voiceElement?: () => HTMLMediaElement | null}} [o]
 */
export function createSoundFirst({ AudioContextCtor, store, cfg = {}, voiceElement } = {}) {
  const bed = createAudioBed(AudioContextCtor ? { AudioContextCtor } : undefined);
  let cues = null; // the cue bus, built on start()
  let held = false;
  let holdTimer = 0;
  const pending = []; // peak cues waiting for a held silence to end
  let voiceMuted = false;
  let voiceActive = false;
  let bedMuted = false;
  let level = 0.18;
  const read = (k) => store?.get(k) === "1";
  const write = (k, v) => store?.set(k, v ? "1" : "0");
  const ctx = () => bed.context();

  /** One cue: a source through a stereo panner (when the browser has one) into the cue bus, with eased edges. */
  const voice = (build, pan, at, dur) => {
    const c = ctx();
    if (!c || !cues) return false;
    const g = c.createGain();
    g.gain.setValueAtTime(0, c.currentTime + at);
    g.gain.setTargetAtTime(0.5, c.currentTime + at, 0.05);
    g.gain.setTargetAtTime(0, c.currentTime + at + dur, 0.12);
    const src = build(c);
    src.connect(g);
    if (c.createStereoPanner) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(Number.isFinite(pan) ? pan : 0, -1, 1);
      g.connect(p);
      p.connect(cues);
    } else g.connect(cues);
    src.start(c.currentTime + at);
    src.stop(c.currentTime + at + dur + 1);
    return true;
  };
  const noise = (c) => {
    const len = Math.max(1, Math.floor(c.sampleRate * 1.5));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource();
    s.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.setValueAtTime(700, c.currentTime);
    s.connect(f);
    return { connect: (n) => f.connect(n), start: (t) => s.start(t), stop: (t) => s.stop(t) };
  };
  const thump = (c) => {
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(62, c.currentTime);
    return o;
  };
  const ready = () => !held && cues !== null;

  return {
    bed,
    /** Build the graph. Call only from a reader gesture. @returns {boolean} false when WebAudio is missing */
    start() {
      if (!bed.start()) return false;
      const c = ctx();
      if (c && !cues) {
        cues = c.createGain();
        cues.gain.value = 1;
        cues.connect(c.destination);
      }
      return true;
    },
    available: () => bed.available(),
    /** The heartbeat rate for a dread in [0, 1], from config (FRIGHT-R4.1, 50 to 140 bpm). */
    bpm(dread) {
      const lo = cfg.heartbeat?.minBpm ?? 50, hi = cfg.heartbeat?.maxBpm ?? 140;
      return lo + clamp(Number.isFinite(dread) ? dread : 0, 0, 1) * (hi - lo);
    },
    /** The bed rises with dread. */
    setDread(d) {
      level = 0.12 + 0.28 * clamp(Number.isFinite(d) ? d : 0, 0, 1);
      if (!bedMuted) bed.setLevel(level);
      bed.setDread(d); // D41: the thumps quicken and the cello rises with it
    },
    /** D41: how near the threat is in [0, 1]; the Harmattan wind stops when it is close. */
    setProximity(p) { bed.setProximity(p); },
    /** D41: Gentle and Reduced Motion switch the Northern voices off (the bed also reads the media query and data-reduced-motion itself). */
    setCalm(v) { bed.setCalm(v); },
    breath: ({ pan = 0 } = {}) => ready() && voice(noise, pan, 0, 1.1),
    footsteps({ pan = 0, count = 3 } = {}) {
      if (!ready()) return false;
      const n = clamp(Math.floor(Number(count) || 1), 1, 8);
      return voice((c) => {
        const o = thump(c);
        return { connect: (x) => o.connect(x), start: (t) => o.start(t), stop: (t) => o.stop(t + 0.55 * n) };
      }, pan, 0, 0.18 * n + 0.1 * (n - 1));
    },
    /** FRIGHT-R10.3: hold a silence: the bed ramps to 0 and the cues stay quiet for `ms`, then both come back. */
    hold(ms) {
      if (!ctx()) return false;
      held = true;
      if (cues) cues.gain.setTargetAtTime(0, ctx().currentTime, 0.08);
      bed.silence(ms);
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        held = false;
        if (cues && ctx()) cues.gain.setTargetAtTime(1, ctx().currentTime, 0.4);
        const run = pending.splice(0);
        for (const cue of run) cue();
      }, Math.max(0, Number(ms) || 0));
      return true;
    },
    isHeld: () => held,
    /**
     * FRIGHT-R10.4: the sound of a peak and its counterpart. No scare cue sounds with sound off, in Gentle or under
     * Reduced Motion; the counterpart is still returned so the caller can show it.
     * @param {{beat: number, kind: string, score: number}} event
     * @param {{mode?: string, reducedMotion?: boolean, soundOn?: boolean, pan?: number}} [o]
     */
    playPeak(event, { mode, reducedMotion = false, soundOn = false, pan = 0.6 } = {}) {
      const plan = peakPlan(event);
      const calm = reducedMotion || normLevel(mode) === "gentle";
      let played = false;
      let deferred = false;
      if (soundOn && !calm) {
        const cue = () => (plan.sound === "breath" ? this.breath({ pan }) : this.footsteps({ pan, count: plan.sound === "footsteps" ? 3 : 1 }));
        // SF-A: a cue asked for during a held silence waits for the silence to end, then sounds.
        if (held) { pending.push(cue); deferred = true; } else played = cue();
      }
      return { played, deferred, sound: plan.sound, counterpart: plan.counterpart };
    },
    /** FRIGHT-R10.5: the narration voice and the bed are separate switches. */
    setVoiceMuted(v) {
      voiceMuted = Boolean(v);
      const el = voiceElement?.();
      if (el) el.muted = voiceMuted;
      bed.setDuck(voiceActive && !voiceMuted);
    },
    /** The narration voice is playing (true) or not (false): the bed ducks to about 35 percent while it is heard, then returns. */
    setVoiceActive(v) {
      voiceActive = Boolean(v);
      bed.setDuck(voiceActive && !voiceMuted);
    },
    setBedMuted(v) {
      bedMuted = Boolean(v);
      bed.setLevel(bedMuted ? 0 : level);
    },
    voiceAudible: () => !voiceMuted,
    bedAudible: () => !bedMuted,
    /** FRIGHT-R10.6: off until the reader turns them on, and remembered. */
    prefs: () => ({ sound: read(KEY.sound), vibration: read(KEY.vibration) }),
    setSound(v) { write(KEY.sound, Boolean(v)); },
    setVibration(v) { write(KEY.vibration, Boolean(v)); },
    stop() { pending.length = 0; bed.stop(); },
    /** S-1: drop any peak cue still waiting for a held silence (beat change, Gentle, Reduced Motion, sound off). */
    cancelPending() { pending.length = 0; },
    destroy() {
      clearTimeout(holdTimer);
      pending.length = 0;
      cues = null;
      bed.destroy();
    },
  };
}
