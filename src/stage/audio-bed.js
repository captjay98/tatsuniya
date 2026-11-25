// The synthesised sound bed (FRIGHT-R4.2 to R4.4) and, since D41 (25 Nov 2026), the Northern Nigerian night soundscape:
//   - Harmattan dry wind: a low hush that stays, and thin dry gusts through the eaves that swell and fall;
//   - bush crickets: high chirp clusters that CUT DEAD SILENT (a 15 ms ramp, no chirp scheduled) when the threat is near,
//     and come back slowly once it has gone;
//   - a distant kalangu/ganga talking-drum throb: a low membrane whose pitch is squeezed up and let fall, slower than a
//     heart, quickening a little with dread;
//   - an algaita reed groan: two low reeds a minor second apart (16:15), rising slowly with dread from Full Dark (0.5).
// WebAudio only: oscillators, filtered noise made in memory, envelopes. No audio file, no fetch, no copyrighted music.
// Every gain change is a ramp with a non-zero time constant, so nothing clicks. The caller starts the bed only after the
// reader's first gesture (the engine's `hasGesture` rule); this module never starts itself.
// Gentle and Reduced Motion (the media query, html[data-reduced-motion="true"], or setCalm(true)) switch the crickets,
// the drum, the algaita and the gusts off; only the plain low hush is left, under the reader's own sound switch.
// Dread budget: the voices' target shares add up to at most 1 before the master, the algaita is capped at 0.2 and arrives
// with a time constant of at least a second (no peak), and a held silence stops every hit and chirp.

const MIN_TC = 0.02; // seconds: the smallest time constant we ever pass
const DEFAULT_TC = 0.25;
const SILENCE_TC = 0.08;
const RISE_TC = 1.2; // every voice that rises does so slowly
const FALL_TC = 0.5;
const CUT_TC = 0.015; // crickets: dead silent on proximity
const BACK_TC = 1.5; // crickets: a slow return
const CUT_AT = 0.6; // proximity at which the crickets stop
const BACK_AT = 0.4; // proximity under which they may return
const ALGAITA_FROM = 0.5; // dread at which the reed begins to sound (Full Dark)
const ALGAITA_MAX = 0.2;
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
  let silenceTimer = 0;
  let dead = false;
  let dread = 0;
  let cut = false;
  let manualCalm = false;
  let calm = false;
  let hits = 0;
  let chirps = 0;
  let drumTimer = 0;
  let chirpTimer = 0;
  let pollTimer = 0;
  const voice = {}; // name -> gain node
  const last = {}; // name -> last target sent

  const ramp = (target, tc = DEFAULT_TC) => {
    if (!ctx || !master) return;
    const t = Math.max(MIN_TC, Number.isFinite(tc) ? tc : DEFAULT_TC);
    master.gain.setTargetAtTime(clamp01(target), ctx.currentTime, t);
  };

  /** The target share of each voice before the master. wind + crickets + drum + algaita <= 0.9; gusts are extra (<= 0.08). */
  const targets = () => {
    const d = clamp01(dread);
    return {
      wind: 0.3,
      gusts: calm ? 0 : 0.04 + 0.04 * d,
      crickets: calm || cut ? 0 : 0.12 * (1 - 0.5 * d),
      drum: calm || d <= 0.16 ? 0 : 0.1 + 0.18 * d,
      algaita: calm || d < ALGAITA_FROM ? 0 : ALGAITA_MAX * ((d - ALGAITA_FROM) / (1 - ALGAITA_FROM)),
    };
  };

  const send = (name, target, tc) => {
    const g = voice[name];
    if (!ctx || !g) return;
    g.gain.setTargetAtTime(target, ctx.currentTime, Math.max(MIN_TC, tc));
    if (name === "gusts" && voice.gustDepth) voice.gustDepth.gain.setTargetAtTime(target * 0.8, ctx.currentTime, Math.max(MIN_TC, tc));
  };

  const applyLayers = () => {
    if (!ctx) return;
    const t = targets();
    for (const name of Object.keys(t)) {
      const v = t[name];
      if (last[name] === v) continue;
      const falling = last[name] !== undefined && v < last[name];
      let tc = falling ? FALL_TC : RISE_TC;
      if (name === "crickets") tc = v === 0 ? CUT_TC : BACK_TC;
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

  /** A kalangu throb: a low membrane, pitch squeezed up then let fall, with a faint damped tap after it. */
  const throb = () => {
    const d = clamp01(dread);
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const env = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(66, t);
    o.frequency.exponentialRampToValueAtTime(100 + 24 * d, t + 0.07); // the squeeze
    o.frequency.exponentialRampToValueAtTime(54, t + 0.5); // and the fall
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(1, t + 0.02);
    env.gain.linearRampToValueAtTime(0, t + 0.55);
    o.connect(env); env.connect(voice.drum);
    o.start(t); o.stop(t + 0.6);
    // the damped tap, higher and quieter: the player's thumb on the skin
    const o2 = ctx.createOscillator();
    const env2 = ctx.createGain();
    o2.type = "sine";
    o2.frequency.setValueAtTime(88, t + 0.2);
    o2.frequency.exponentialRampToValueAtTime(60, t + 0.38);
    env2.gain.setValueAtTime(0, t + 0.2);
    env2.gain.linearRampToValueAtTime(0.45, t + 0.215);
    env2.gain.linearRampToValueAtTime(0, t + 0.4);
    o2.connect(env2); env2.connect(voice.drum);
    o2.start(t + 0.2); o2.stop(t + 0.45);
    hits += 1;
  };

  const drumLoop = () => {
    if (dead || !ctx) return;
    if (playing() && targets().drum > 0) { try { throb(); } catch { /* a node was refused: skip this hit */ } }
    const bpm = 44 + 36 * clamp01(dread); // slower than a heart: a drum heard from far off
    drumTimer = setTimeout(drumLoop, Math.round(60000 / bpm));
  };

  /** A cricket chirp: three short pulses of the chirp cluster. */
  const chirp = () => {
    const t = ctx.currentTime;
    const g = voice.pulse.gain;
    for (let k = 0; k < 3; k++) {
      const at = t + k * 0.07;
      g.setValueAtTime(0, at);
      g.linearRampToValueAtTime(1, at + 0.008);
      g.linearRampToValueAtTime(0, at + 0.03);
    }
    chirps += 1;
  };
  const chirpLoop = () => {
    if (dead || !ctx) return;
    if (playing() && !cut && targets().crickets > 0) { try { chirp(); } catch { /* skip this chirp */ } }
    chirpTimer = setTimeout(chirpLoop, 420 + Math.round(Math.random() * 520));
  };

  const stopTimers = () => {
    clearTimeout(drumTimer); clearTimeout(chirpTimer); clearInterval(pollTimer);
    drumTimer = chirpTimer = pollTimer = 0;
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
      if (ctx) { ctx.resume?.(); ramp(silent ? 0 : level); return true; }
      try {
        ctx = new AudioContextCtor();
        master = ctx.createGain();
        master.gain.value = 0; // silent until the first ramp
        const limiter = ctx.createDynamicsCompressor?.();
        if (limiter) { master.connect(limiter); limiter.connect(ctx.destination); } else master.connect(ctx.destination);
        const T = ctx.currentTime;
        const len = Math.max(1, Math.floor(ctx.sampleRate * 2));
        const brown = ctx.createBuffer(1, len, ctx.sampleRate);
        const bd = brown.getChannelData(0);
        let lastv = 0;
        for (let i = 0; i < len; i++) { lastv = (lastv + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = lastv * 3.5; } // brown-ish noise
        const white = ctx.createBuffer(1, len, ctx.sampleRate);
        const wd = white.getChannelData(0);
        for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;

        // Harmattan: the low hush that stays ...
        const hush = ctx.createBufferSource();
        hush.buffer = brown; hush.loop = true;
        const hushF = ctx.createBiquadFilter();
        hushF.type = "lowpass"; hushF.frequency.setValueAtTime(380, T);
        hush.connect(hushF); hushF.connect(make("wind")); voice.wind.connect(master);
        hush.start();
        // ... and the thin dry gusts through the eaves, swelling on a very slow LFO
        const gust = ctx.createBufferSource();
        gust.buffer = white; gust.loop = true;
        const gustF = ctx.createBiquadFilter();
        gustF.type = "bandpass"; gustF.frequency.setValueAtTime(1500, T); setQ(gustF, 0.6);
        gust.connect(gustF); gustF.connect(make("gusts")); voice.gusts.connect(master);
        gust.start();
        const lfo = ctx.createOscillator();
        lfo.type = "sine"; lfo.frequency.setValueAtTime(0.07, T);
        const depth = make("gustDepth");
        lfo.connect(depth); depth.connect(voice.gusts.gain);
        lfo.start();

        // Bush crickets: a two-voice chirp cluster behind a pulse gate
        const pulse = ctx.createGain();
        pulse.gain.value = 0;
        voice.pulse = pulse;
        for (const hz of [4300, 4780]) {
          const c = ctx.createOscillator();
          c.type = "sine"; c.frequency.setValueAtTime(hz, T);
          c.connect(pulse); c.start(); sources.push(c);
        }
        pulse.connect(make("crickets")); voice.crickets.connect(master);

        // Kalangu: hits go to this bus, one oscillator pair per throb
        make("drum").connect(master);

        // Algaita: two low reeds a minor second apart, through a narrow wooden-reed filter
        const reedF = ctx.createBiquadFilter();
        reedF.type = "lowpass"; reedF.frequency.setValueAtTime(520, T); setQ(reedF, 2.5);
        for (const hz of [92, 92 * MINOR_SECOND]) {
          const r = ctx.createOscillator();
          r.type = "sawtooth"; r.frequency.setValueAtTime(hz, T);
          r.connect(reedF); r.start(); sources.push(r);
        }
        reedF.connect(make("algaita")); voice.algaita.connect(master);

        sources.push(hush, gust, lfo);
        calm = manualCalm || osCalm();
        applyLayers();
        pollTimer = setInterval(refreshCalm, POLL_MS);
        drumTimer = setTimeout(drumLoop, 400);
        chirpTimer = setTimeout(chirpLoop, 700);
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
    /** The tale's dread in [0, 1]: the drum quickens, the algaita rises from 0.5. */
    setDread(d) {
      dread = clamp01(d);
      applyLayers();
    },
    /** How near the threat is, in [0, 1]. At 0.6 the crickets cut dead silent; under 0.4 they may return, slowly. */
    setProximity(p) {
      const v = clamp01(p);
      if (!cut && v >= CUT_AT) cut = true;
      else if (cut && v < BACK_AT) cut = false;
      applyLayers();
    },
    /** Gentle (the caller's mode) switches the Northern voices off; Reduced Motion does so on its own (media query, data attribute). */
    setCalm(v) {
      manualCalm = Boolean(v);
      calm = manualCalm || osCalm();
      applyLayers();
    },
    /** What each voice is aiming at, and how many drum throbs and chirps have been scheduled (for tests and the status line). */
    layers() {
      return { ...targets(), cut, hits, chirps, calm };
    },
    /** A held silence: ramp to 0, then back to the level after `ms`. No hit and no chirp is scheduled meanwhile. */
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
