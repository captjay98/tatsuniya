// MKT 4.4 (MKT-R2.4, MKT-R17.1, MKT-R17.3; MKT-P6) and the owner's live review of commit 0588994 (3 Dec 2026). The opt-in hero sound bed,
// calm and low: a sub-bass room drone (46 Hz and 48.2 Hz, beating, lowpass under 150 Hz), a soft breathing Harmattan wind (noise in a
// 320-500 Hz band, slow swells), a dark bowed-cello minor-second swell (lowpass under 240 Hz) and sparse, irregular, muffled deep
// thumps (lowpass about 100 Hz, random gaps). No oscillator above 1 kHz, no sawtooth without a lowpass. WebAudio only, no file, no
// fetch. Nothing is built until start() is called from a press. The master gain is the Night level of config/fright.json and
// nothing is ever louder, so there is no peak. No vibration. Off under Reduced Motion (the media query and
// html[data-reduced-motion="true"]): start() builds nothing and returns false, and a bed that is playing goes quiet within a quarter
// second when the switch turns on. Erasable TypeScript only.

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

/** Each voice's share of the master (they add up to 0.9, so all of them sounding at once stay under the cap). */
const SHARE = { drone: 0.35, wind: 0.2, cello: 0.15, thump: 0.2 };
const MINOR_SECOND = 16 / 15;

export function createHeroSound({ AudioContextCtor = typeof window === "undefined" ? undefined : ((window as any).AudioContext || (window as any).webkitAudioContext) as Ctor | undefined, cap = HERO_SOUND_CAP }: { AudioContextCtor?: Ctor | undefined; cap?: number } = {}) {
  let ctx: AnyCtx | null = null;
  let master: any = null;
  let noiseBuf: any = null;
  let thumpBus: any = null;
  let windGain: any = null;
  let steady: any[] = [];
  let on = false;
  let dead = false;
  let cut = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let poll: ReturnType<typeof setInterval> | 0 = 0;

  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => { timers.delete(id); if (on && !dead) fn(); }, ms);
    timers.add(id);
  };

  /** One muffled deep thump: a low sine sinking in pitch, through the thump lowpass bus. */
  const thump = () => {
    if (!ctx || !thumpBus) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime;
    o.type = "sine";
    o.frequency.setValueAtTime(72, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.6);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(SHARE.thump, t + 0.05);
    g.gain.linearRampToValueAtTime(0, t + 0.8);
    o.connect(g); g.connect(thumpBus);
    o.start(t); o.stop(t + 0.9);
  };
  /** Random gaps of 3.5 to 8 seconds: sparse and never a fixed beat. */
  const thumpLoop = () => { thump(); later(thumpLoop, 3500 + Math.round(Math.random() * 4500)); };

  const silenceForCalm = () => {
    if (on && calmNow()) api.stop();
  };

  /** A voice: a gain at its share, fed through its own filter. Returns the gain. */
  const voiceGain = (c: AnyCtx, share: number) => { const g = c.createGain(); g.gain.value = share; g.connect(master); return g; };

  const api = {
    available: () => typeof AudioContextCtor === "function",
    isOn: () => on,
    /** Build the graph on the first press and start the voices. Returns false when WebAudio is missing or Reduced Motion is on. */
    start(): boolean {
      if (dead || typeof AudioContextCtor !== "function" || calmNow()) return false;
      try {
        if (!ctx) {
          const c = new AudioContextCtor();
          ctx = c;
          master = c.createGain();
          master.gain.value = 0;
          master.connect(c.destination);
          const t0 = c.currentTime;
          const n = Math.max(1, Math.floor(c.sampleRate * 2));
          noiseBuf = c.createBuffer(1, n, c.sampleRate);
          const d = noiseBuf.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;

          // Room drone: 46 Hz and 48.2 Hz sines beating, lowpass under 150 Hz.
          const droneF = c.createBiquadFilter();
          droneF.type = "lowpass"; droneF.frequency.setValueAtTime(140, t0);
          for (const hz of [46, 48.2]) {
            const o = c.createOscillator();
            o.type = "sine"; o.frequency.setValueAtTime(hz, t0);
            o.connect(droneF); o.start(); steady.push(o);
          }
          droneF.connect(voiceGain(c, SHARE.drone));

          // Harmattan: soft breathing wind, noise in a 320-500 Hz band, swelling on a very slow LFO.
          const s = c.createBufferSource();
          s.buffer = noiseBuf; s.loop = true;
          const windF = c.createBiquadFilter();
          windF.type = "bandpass"; windF.frequency.setValueAtTime(400, t0);
          windGain = voiceGain(c, SHARE.wind);
          s.connect(windF); windF.connect(windGain); s.start(); steady.push(s);
          const lfo = c.createOscillator();
          const depth = c.createGain();
          lfo.type = "sine"; lfo.frequency.setValueAtTime(0.08, t0);
          depth.gain.value = SHARE.wind * 0.6;
          lfo.connect(depth); depth.connect(windGain.gain); lfo.start(); steady.push(lfo);

          // Bowed cello: two low voices a minor second apart, the saw tamed by a lowpass under 240 Hz, swelling very slowly.
          const celloF = c.createBiquadFilter();
          celloF.type = "lowpass"; celloF.frequency.setValueAtTime(220, t0);
          for (const hz of [73.4, 73.4 * MINOR_SECOND]) {
            const o = c.createOscillator();
            o.type = "sawtooth"; o.frequency.setValueAtTime(hz, t0);
            o.connect(celloF); o.start(); steady.push(o);
          }
          const celloG = voiceGain(c, 0);
          celloF.connect(celloG);
          const swell = c.createOscillator();
          const swellDepth = c.createGain();
          swell.type = "sine"; swell.frequency.setValueAtTime(0.045, t0);
          swellDepth.gain.value = SHARE.cello * 0.5;
          celloG.gain.value = SHARE.cello * 0.5;
          swell.connect(swellDepth); swellDepth.connect(celloG.gain); swell.start(); steady.push(swell);

          // Thumps: each sine goes to this bus, lowpass about 100 Hz.
          thumpBus = c.createBiquadFilter();
          thumpBus.type = "lowpass"; thumpBus.frequency.setValueAtTime(100, t0);
          thumpBus.connect(master); // each thump's own envelope peaks at its share, so no extra stage is needed
        }
        ctx.resume?.();
        on = true;
        master.gain.setTargetAtTime(clampCap(cap), ctx.currentTime, 0.6);
        later(thumpLoop, 3000);
        if (poll) clearInterval(poll);
        poll = setInterval(silenceForCalm, 200);
        return true;
      } catch {
        this.destroy();
        return false;
      }
    },
    /** The threat is near (p >= 0.6): the wind stops, the room holds its breath; under 0.4 it returns. */
    setProximity(p: number) {
      const v = Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0;
      if (!cut && v >= 0.6) cut = true;
      else if (cut && v < 0.4) cut = false;
      if (ctx && windGain) windGain.gain.setTargetAtTime(cut ? 0 : SHARE.wind, ctx.currentTime, cut ? 0.02 : 1.5);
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
      for (const s of steady) { try { s.stop?.(); } catch { /* already stopped */ } }
      steady = [];
      try { ctx?.close?.(); } catch { /* closing twice is harmless */ }
      ctx = null; master = null; noiseBuf = null; thumpBus = null; windGain = null;
    },
  };
  return api;
}
