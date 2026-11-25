// MKT 4.4 (MKT-R2.4, MKT-R17.1, MKT-R17.3; MKT-P6, MKT-P38) and D41 (25 Nov 2026). The opt-in hero sound bed, in the Northern Nigerian
// night: Harmattan dry wind, bush crickets, a distant pitch-bending kalangu/ganga talking-drum throb, a low minor-second algaita reed
// groan and footsteps outside the lamp. WebAudio only, no file, no fetch. Nothing is built until start() is called from a press.
// The master gain is the Night level of config/fright.json and nothing is ever louder, so there is no peak. No vibration.
// Off under Reduced Motion (the media query and html[data-reduced-motion="true"]): start() builds nothing and returns false, and a
// bed that is playing goes quiet within a quarter second when the switch turns on. Erasable TypeScript only.

/** The Night threshold of config/fright.json (levelThresholds.night). tests/unit/HeroSoundCapTest.ts checks it against the file. */
export const HERO_SOUND_CAP = 0.2;

type AnyCtx = {
  currentTime: number; sampleRate: number; destination: unknown;
  resume?: () => unknown; close?: () => unknown;
  createGain: () => any; createOscillator: () => any; createBufferSource: () => any; createBiquadFilter: () => any; createBuffer: (c: number, n: number, r: number) => any;
};
type Ctor = new () => AnyCtx;

const clampCap = (v: number): number => (Number.isFinite(v) ? Math.min(HERO_SOUND_CAP, Math.max(0, v)) : HERO_SOUND_CAP);

/** True under prefers-reduced-motion or html[data-reduced-motion="true"]. Safe outside a browser. */
function calmNow(): boolean {
  try {
    if (typeof document !== "undefined" && document.documentElement?.getAttribute("data-reduced-motion") === "true") return true;
    if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  } catch { /* no DOM */ }
  return false;
}

/** The voices' own peaks: drum 0.9 and tap 0.5, wind 0.35, cricket 0.25, reed 0.4, footstep 0.5. Each is scaled by its share so that
 *  all voices sounding at once still sum to at most 1 before the master, and the master cap then holds for the combined output (review S-2). */
const PEAKS = [0.9, 0.5, 0.35, 0.25, 0.4, 0.5];
const SHARE = 1 / PEAKS.reduce((a, b) => a + b, 0);
const MINOR_SECOND = 16 / 15;

export function createHeroSound({ AudioContextCtor = typeof window === "undefined" ? undefined : ((window as any).AudioContext || (window as any).webkitAudioContext) as Ctor | undefined, cap = HERO_SOUND_CAP }: { AudioContextCtor?: Ctor | undefined; cap?: number } = {}) {
  let ctx: AnyCtx | null = null;
  let master: any = null;
  let noiseBuf: any = null;
  let on = false;
  let dead = false;
  let cut = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let poll: ReturnType<typeof setInterval> | 0 = 0;

  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => { timers.delete(id); if (on && !dead) fn(); }, ms);
    timers.add(id);
  };

  /** A short enveloped tone through its own gain (peak at most 1; the master carries the cap). */
  const tone = (c: AnyCtx, type: string, f0: number, bends: Array<[number, number]>, peak: number, dur: number, at = 0) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t = c.currentTime + at;
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    for (const [hz, when] of bends) o.frequency.exponentialRampToValueAtTime(hz, t + when);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + 0.03);
    g.gain.setTargetAtTime(0, t + 0.03, dur / 3);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.3);
  };

  const noise = (c: AnyCtx, type: string, freq: number, peak: number, attack: number, hold: number) => {
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    const t = c.currentTime;
    s.buffer = noiseBuf; f.type = type;
    f.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + attack);
    g.gain.setTargetAtTime(0, t + attack, hold / 3);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + attack + hold + 0.5);
  };

  // Kalangu: a slow, far throb (about 54 a minute): the membrane is squeezed up, then let fall, with a damped tap after it.
  const drum = () => {
    if (!ctx) return;
    tone(ctx, "sine", 66, [[104, 0.07], [54, 0.5]], 0.9, 0.3);
    tone(ctx, "sine", 88, [[60, 0.18]], 0.5, 0.2, 0.2);
    later(drum, 1110);
  };
  // Harmattan: a dry, thin gust through the eaves, swelling and falling.
  const wind = () => { if (!ctx) return; noise(ctx, "bandpass", 1500, 0.35, 1.8, 2.2); later(wind, 5200); };
  // Bush crickets: three short pulses of a high chirp; cut dead silent while the threat is near.
  const crickets = () => {
    if (!ctx) return;
    if (!cut) for (let k = 0; k < 3; k++) tone(ctx, "sine", k % 2 ? 4780 : 4300, [], 0.25, 0.04, k * 0.07);
    later(crickets, 450 + Math.round(Math.random() * 500));
  };
  // Algaita: two low reeds a minor second apart, slow in and slow out.
  const groan = () => {
    if (!ctx) return;
    tone(ctx, "sawtooth", 92, [], 0.4, 3.2);
    tone(ctx, "sawtooth", 92 * MINOR_SECOND, [], 0.4, 3.2);
    later(groan, 23000);
  };
  const step = () => { if (!ctx) return; noise(ctx, "lowpass", 240, 0.5, 0.02, 0.18); later(step, 2100); };

  const silenceForCalm = () => {
    if (on && calmNow()) api.stop();
  };

  const api = {
    available: () => typeof AudioContextCtor === "function",
    isOn: () => on,
    /** Build the graph on the first press and start the voices. Returns false when WebAudio is missing or Reduced Motion is on. */
    start(): boolean {
      if (dead || typeof AudioContextCtor !== "function" || calmNow()) return false;
      try {
        if (!ctx) {
          ctx = new AudioContextCtor();
          master = ctx.createGain();
          master.gain.value = 0;
          master.connect(ctx.destination);
          const n = Math.max(1, Math.floor(ctx.sampleRate * 2));
          noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        }
        ctx.resume?.();
        on = true;
        master.gain.setTargetAtTime(clampCap(cap), ctx.currentTime, 0.6);
        later(drum, 400);
        later(wind, 600);
        later(crickets, 900);
        later(groan, 6000);
        later(step, 2600);
        if (poll) clearInterval(poll);
        poll = setInterval(silenceForCalm, 200);
        return true;
      } catch {
        this.destroy();
        return false;
      }
    },
    /** The threat is near (p >= 0.6): the crickets cut dead silent; under 0.4 they return. */
    setProximity(p: number) {
      const v = Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
      if (!cut && v >= 0.6) cut = true;
      else if (cut && v < 0.4) cut = false;
    },
    /** Fade to silence and end the timers. The context stays for a later start(). */
    stop() {
      on = false;
      if (poll) { clearInterval(poll); poll = 0; }
      for (const id of timers) clearTimeout(id);
      timers.clear();
      if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    },
    destroy() {
      dead = true;
      this.stop();
      try { ctx?.close?.(); } catch { /* closing twice is harmless */ }
      ctx = null; master = null; noiseBuf = null;
    },
  };
  return api;
}
