// MKT 4.4 (MKT-R2.4, MKT-R17.1, MKT-R17.3; MKT-P6, MKT-P38). The opt-in hero sound bed: a slow heartbeat, breath and footsteps outside the lamp.
// WebAudio only, no file, no fetch. Nothing is built until start() is called from a press. The master gain is the Night level of
// config/fright.json and nothing is ever louder, so there is no peak. No vibration. Erasable TypeScript only.

/** The Night threshold of config/fright.json (levelThresholds.night). tests/unit/HeroSoundCapTest.ts checks it against the file. */
export const HERO_SOUND_CAP = 0.2;

type AnyCtx = {
  currentTime: number; sampleRate: number; destination: unknown;
  resume?: () => unknown; close?: () => unknown;
  createGain: () => any; createOscillator: () => any; createBufferSource: () => any; createBiquadFilter: () => any; createBuffer: (c: number, n: number, r: number) => any;
};
type Ctor = new () => AnyCtx;

const clampCap = (v: number): number => (Number.isFinite(v) ? Math.min(HERO_SOUND_CAP, Math.max(0, v)) : HERO_SOUND_CAP);

export function createHeroSound({ AudioContextCtor = typeof window === "undefined" ? undefined : ((window as any).AudioContext || (window as any).webkitAudioContext) as Ctor | undefined, cap = HERO_SOUND_CAP }: { AudioContextCtor?: Ctor | undefined; cap?: number } = {}) {
  let ctx: AnyCtx | null = null;
  let master: any = null;
  let noiseBuf: any = null;
  let on = false;
  let dead = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();

  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => { timers.delete(id); if (on && !dead) fn(); }, ms);
    timers.add(id);
  };

  /** A short enveloped tone through its own gain (peak at most 1; the master carries the cap). */
  /** The voices' own peaks (heartbeat 0.9 and 0.6, breath 0.35, footstep 0.5) add to 2.35. Each is scaled by its share so that all voices
   *  sounding at once still sum to at most 1 before the master, and the master cap then holds for the combined output (review S-2). */
  const SHARE = 1 / 2.35;
  const thump = (c: AnyCtx, f0: number, f1: number, peak: number, dur: number, at = 0) => {
    const o = c.createOscillator();
    const g = c.createGain();
    const t = c.currentTime + at;
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + 0.03);
    g.gain.setTargetAtTime(0, t + 0.03, dur / 3);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.3);
  };

  const noise = (c: AnyCtx, freq: number, peak: number, attack: number, hold: number) => {
    const s = c.createBufferSource();
    const f = c.createBiquadFilter();
    const g = c.createGain();
    const t = c.currentTime;
    s.buffer = noiseBuf; f.type = "lowpass";
    f.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + attack);
    g.gain.setTargetAtTime(0, t + attack, hold / 3);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + attack + hold + 0.5);
  };

  // About 62 beats a minute, two soft pulses: the reader's Night heartbeat range (config/fright.json heartbeat 50 to 140), at its slow end.
  const beat = () => { if (!ctx) return; thump(ctx, 62, 40, 0.9, 0.22); thump(ctx, 56, 38, 0.6, 0.2, 0.2); later(beat, 970); };
  const breath = () => { if (!ctx) return; noise(ctx, 520, 0.35, 1.4, 1.6); later(breath, 4600); };
  const step = () => { if (!ctx) return; noise(ctx, 240, 0.5, 0.02, 0.18); later(step, 1500); };

  return {
    available: () => typeof AudioContextCtor === "function",
    isOn: () => on,
    /** Build the graph on the first press and start the three voices. Returns false when WebAudio is missing. */
    start(): boolean {
      if (dead || typeof AudioContextCtor !== "function") return false;
      try {
        if (!ctx) {
          ctx = new AudioContextCtor();
          master = ctx.createGain();
          master.gain.value = 0;
          master.connect(ctx.destination);
          const n = Math.max(1, Math.floor(ctx.sampleRate * 2));
          noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
          const d = noiseBuf.getChannelData(0);
          let last = 0;
          for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
        }
        ctx.resume?.();
        on = true;
        master.gain.setTargetAtTime(clampCap(cap), ctx.currentTime, 0.6);
        beat();
        later(breath, 1200);
        later(step, 2600);
        return true;
      } catch {
        this.destroy();
        return false;
      }
    },
    /** Fade to silence and end the timers. The context stays for a later start(). */
    stop() {
      on = false;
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
}
