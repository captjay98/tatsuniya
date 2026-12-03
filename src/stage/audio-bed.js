// The synthesised sound bed (FRIGHT-R4.2 to R4.4). Rewritten on the owner's live review of commit 0588994 (3 Dec 2026): the earlier
// bed had piercing 4.3-4.8 kHz cricket beeps, raw sawtooth buzzers and a metronomic bloop drum. Now four calm, low voices:
//   - a sub-bass room drone: two sines at 46 Hz and 48.2 Hz that beat slowly, lowpass under 150 Hz (it stays, even in Gentle);
//   - a soft breathing Harmattan wind: noise through a bandpass at 320-500 Hz, swelling and falling on a very slow LFO;
//   - a dark bowed-cello swell: two low voices a minor second apart (16:15) through a lowpass under 240 Hz, from Full Dark dread;
//   - sparse, irregular, muffled deep thumps: a low sine through a lowpass at about 100 Hz, at random gaps (never a metronome).
// WebAudio only: oscillators, filtered noise made in memory, envelopes. No audio file, no fetch, no copyrighted music.
// No oscillator is set above 1 kHz, and every sawtooth goes through a lowpass. Every gain change is a ramp with a non-zero time
// constant, so nothing clicks. The caller starts the bed only after the reader's first gesture (the engine's `hasGesture` rule);
// this module never starts itself.
// Gentle and Reduced Motion (the media query, html[data-reduced-motion="true"], or setCalm(true)) switch the wind, the cello and the
// thumps off; only the plain low drone is left, under the reader's own sound switch.
// Ducking: while the narration voice plays, setDuck(true) takes the whole bed to 35 percent of its level; setDuck(false) restores it.
// Dread budget: the voices' target shares add up to at most 1 before the master, the cello is capped at 0.2 and arrives with a time
// constant of at least a second (no peak), and a held silence stops every thump.

const MIN_TC = 0.02; // seconds: the smallest time constant we ever pass
const DEFAULT_TC = 0.25;
const SILENCE_TC = 0.08;
const RISE_TC = 1.2; // every voice that rises does so slowly
const FALL_TC = 0.5;
const CUT_TC = 0.015; // wind: the room holds its breath when the threat is near
const BACK_TC = 1.5; // wind: a slow return
const CUT_AT = 0.6; // proximity at which the wind stops
const BACK_AT = 0.4; // proximity under which it may return
const CELLO_FROM = 0.5; // dread at which the cello begins to sound (Full Dark)
const CELLO_MAX = 0.2;
const DUCK_LEVEL = 0.35; // the bed's share while the narration voice plays (30-40 percent)
const DUCK_TC = 0.4;
const MINOR_SECOND = 16 / 15;
const POLL_MS = 200;
const clamp01 = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

/** True under prefers-reduced-motion or html[data-reduced-motion="true"] (the in-app switch). Safe outside a browser. */
function osCalm() {
  try {
    if (typeof document !== "undefined" && document.documentElement?.getAttribute("data-reduced-motion") === "true") return true;
    if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  } catch { /* no DOM: not calm by this route */ }
  return false;
}

/**
 * @param {{AudioContextCtor?: (new () => any) | undefined}} [o] defaults to the page's AudioContext
 */
export function createAudioBed({ AudioContextCtor = typeof window === "undefined" ? undefined : window.AudioContext || window.webkitAudioContext } = {}) {
  let ctx = null;
  let master = null;
  let sources = [];
  let level = 0.3;
  let silent = false;
  let ducked = false;
  let silenceTimer = 0;
  let dead = false;
  let dread = 0;
  let cut = false;
  let manualCalm = false;
  let calm = false;
  let hits = 0;
  let thumpTimer = 0;
  let pollTimer = 0;
  const voice = {}; // name -> gain node
  const last = {}; // name -> last target sent

  const ramp = (target, tc = DEFAULT_TC) => {
    if (!ctx || !master) return;
    const t = Math.max(MIN_TC, Number.isFinite(tc) ? tc : DEFAULT_TC);
    master.gain.setTargetAtTime(clamp01(target), ctx.currentTime, t);
  };
  /** The master target: 0 in a held silence, else the level, ducked while the voice plays. */
  const effective = () => (silent ? 0 : level * (ducked ? DUCK_LEVEL : 1));

  /** The target share of each voice before the master. drone + wind + thump + cello <= 0.8. */
  const targets = () => {
    const d = clamp01(dread);
    return {
      drone: 0.3,
      wind: calm || cut ? 0 : 0.1 + 0.1 * d,
      thump: calm || d <= 0.16 ? 0 : 0.1 + 0.18 * d,
      cello: calm || d < CELLO_FROM ? 0 : CELLO_MAX * ((d - CELLO_FROM) / (1 - CELLO_FROM)),
    };
  };

  const send = (name, target, tc) => {
    const g = voice[name];
    if (!ctx || !g) return;
    g.gain.setTargetAtTime(target, ctx.currentTime, Math.max(MIN_TC, tc));
    if (name === "wind" && voice.windDepth) voice.windDepth.gain.setTargetAtTime(target * 0.6, ctx.currentTime, Math.max(MIN_TC, tc));
  };

  const applyLayers = () => {
    if (!ctx) return;
    const t = targets();
    for (const name of Object.keys(t)) {
      const v = t[name];
      if (last[name] === v) continue;
      const falling = last[name] !== undefined && v < last[name];
      let tc = falling ? FALL_TC : RISE_TC;
      if (name === "wind") tc = v === 0 ? CUT_TC : BACK_TC;
      else if (falling && v === 0) tc = 0.15;
      last[name] = v;
      send(name, v, tc);
    }
  };

  const refreshCalm = () => {
    const next = manualCalm || osCalm();
    if (next === calm) return;
    calm = next;
    applyLayers();
  };

  const playing = () => Boolean(ctx) && !dead && !silent && !calm;

  /** One muffled deep thump: a low sine whose pitch sinks, through the thump lowpass (about 100 Hz). */
  const thump = () => {
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const env = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(72, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.6);
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 0.05);
    env.gain.linearRampToValueAtTime(0, t + 0.8);
    o.connect(env); env.connect(voice.thumpLow);
    o.start(t); o.stop(t + 0.9);
    hits += 1;
  };

  /** Random gaps of 3 to 7.5 seconds, a little shorter with dread; never a fixed beat. */
  const thumpLoop = () => {
    if (dead || !ctx) return;
    if (playing() && targets().thump > 0) { try { thump(); } catch { /* a node was refused: skip this thump */ } }
    const gap = (3000 + Math.random() * 4500) * (1 - 0.35 * clamp01(dread));
    thumpTimer = setTimeout(thumpLoop, Math.round(gap));
  };

  const stopTimers = () => {
    clearTimeout(thumpTimer); clearInterval(pollTimer);
    thumpTimer = pollTimer = 0;
  };

  const make = (name) => {
    const g = ctx.createGain();
    g.gain.value = 0; // silent until its first ramp
    voice[name] = g;
    return g;
  };
  const setQ = (f, q) => { if (f.Q) f.Q.value = q; };

  return {
    available: () => typeof AudioContextCtor === "function",
    /** Build the graph on first call (after a gesture). Returns false when WebAudio is missing or the bed was destroyed. */
    start() {
      if (dead || typeof AudioContextCtor !== "function") return false;
      if (ctx) { ctx.resume?.(); ramp(effective()); return true; }
      try {
        ctx = new AudioContextCtor();
        master = ctx.createGain();
        master.gain.value = 0; // silent until the first ramp
        const limiter = ctx.createDynamicsCompressor?.();
        if (limiter) { master.connect(limiter); limiter.connect(ctx.destination); } else master.connect(ctx.destination);
        const T = ctx.currentTime;
        const len = Math.max(1, Math.floor(ctx.sampleRate * 2));
        const white = ctx.createBuffer(1, len, ctx.sampleRate);
        const wd = white.getChannelData(0);
        for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;

        // Room drone: 46 Hz and 48.2 Hz sines beat about once every 0.45 s, far below any hiss
        const droneF = ctx.createBiquadFilter();
        droneF.type = "lowpass"; droneF.frequency.setValueAtTime(140, T);
        for (const hz of [46, 48.2]) {
          const o = ctx.createOscillator();
          o.type = "sine"; o.frequency.setValueAtTime(hz, T);
          o.connect(droneF); o.start(); sources.push(o);
        }
        droneF.connect(make("drone")); voice.drone.connect(master);

        // Harmattan: a soft breathing wind, noise in a 320-500 Hz band, swelling on a very slow LFO
        const gust = ctx.createBufferSource();
        gust.buffer = white; gust.loop = true;
        const windF = ctx.createBiquadFilter();
        windF.type = "bandpass"; windF.frequency.setValueAtTime(400, T); setQ(windF, 0.7);
        gust.connect(windF); windF.connect(make("wind")); voice.wind.connect(master);
        gust.start();
        const lfo = ctx.createOscillator();
        lfo.type = "sine"; lfo.frequency.setValueAtTime(0.07, T);
        const depth = make("windDepth");
        lfo.connect(depth); depth.connect(voice.wind.gain);
        lfo.start();

        // Thumps: each goes to this lowpass bus (about 100 Hz), one sine per thump
        const thumpF = ctx.createBiquadFilter();
        thumpF.type = "lowpass"; thumpF.frequency.setValueAtTime(100, T);
        voice.thumpLow = thumpF;
        thumpF.connect(make("thump")); voice.thump.connect(master);

        // Cello: two bowed low voices a minor second apart, the saw tamed by a lowpass under 240 Hz
        const celloF = ctx.createBiquadFilter();
        celloF.type = "lowpass"; celloF.frequency.setValueAtTime(220, T); setQ(celloF, 0.7);
        for (const hz of [73.4, 73.4 * MINOR_SECOND]) {
          const r = ctx.createOscillator();
          r.type = "sawtooth"; r.frequency.setValueAtTime(hz, T);
          r.connect(celloF); r.start(); sources.push(r);
        }
        celloF.connect(make("cello")); voice.cello.connect(master);

        sources.push(gust, lfo);
        calm = manualCalm || osCalm();
        applyLayers();
        pollTimer = setInterval(refreshCalm, POLL_MS);
        thumpTimer = setTimeout(thumpLoop, 2500);
        ctx.resume?.();
        ramp(effective(), 1.2); // a slow fade in
        return true;
      } catch {
        this.destroy();
        return false;
      }
    },
    /** Set the bed level in [0, 1]. Held until the end of a silence beat; kept ducked while the voice plays. */
    setLevel(v, tc) {
      level = clamp01(v);
      if (!silent) ramp(effective(), tc);
    },
    /** True while the narration voice plays: the bed sits at 35 percent of its level, then comes back. */
    setDuck(v) {
      const next = Boolean(v);
      if (next === ducked) return; // nothing changes: the bed is not touched
      ducked = next;
      if (!silent) ramp(effective(), DUCK_TC);
    },
    isDucked: () => ducked,
    /** The tale's dread in [0, 1]: the thumps quicken, the cello rises from 0.5. */
    setDread(d) {
      dread = clamp01(d);
      applyLayers();
    },
    /** How near the threat is, in [0, 1]. At 0.6 the wind stops (the room holds its breath); under 0.4 it may return, slowly. */
    setProximity(p) {
      const v = clamp01(p);
      if (!cut && v >= CUT_AT) cut = true;
      else if (cut && v < BACK_AT) cut = false;
      applyLayers();
    },
    /** Gentle (the caller's mode) switches the moving voices off; Reduced Motion does so on its own (media query, data attribute). */
    setCalm(v) {
      manualCalm = Boolean(v);
      calm = manualCalm || osCalm();
      applyLayers();
    },
    /** What each voice is aiming at, and how many thumps have been scheduled (for tests and the status line). */
    layers() {
      return { ...targets(), cut, hits, calm };
    },
    /** A held silence: ramp to 0, then back to the level after `ms`. No thump is scheduled meanwhile. */
    silence(ms) {
      if (!ctx || dead) return;
      silent = true;
      ramp(0, SILENCE_TC);
      clearTimeout(silenceTimer);
      silenceTimer = setTimeout(() => { silent = false; ramp(effective(), 0.4); }, Math.max(0, Number(ms) || 0));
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
      stopTimers();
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
