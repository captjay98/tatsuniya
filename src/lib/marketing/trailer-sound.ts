// MKT 5.3 (MKT-R3.3, R3.6, R17.1; MKT-P10). The trailer's synthesised cues: drone, heartbeat, breath, footsteps outside the lamp, one peak
// sting and a held silence. WebAudio only: no audio file, no Audio element, no request. Nothing is built until start() is called from a
// press. The bed is capped at the Night level and the single sting at the Full Dark level of config/fright.json. The Calm cut has no
// sting. The voice-over is not played here (none exists yet; see VOICE_OVER in src/content/marketing/trailer.ts). Erasable TypeScript only.
import type { Timeline } from "./trailer-timeline";

/** config/fright.json levelThresholds.night and .fulldark; tests/unit/TrailerSoundCuesTest.ts checks both against the file. */
export const TRAILER_BED_CAP = 0.2;
export const TRAILER_PEAK_CAP = 0.5;

/** Every cue the shot list may name. Anything else is refused (MKT-P10). */
export const SOUND_CUES = [
  "room-tone", "heartbeat", "breath", "low-note", "footsteps", "heartbeat-rise",
  "drone-deepen", "drone-thin", "peak-sting", "cut", "silence", "soft-tone",
] as const;
export type SoundCue = (typeof SOUND_CUES)[number];
const KNOWN = new Set<string>(SOUND_CUES);

export type CueEvent = { cue: SoundCue; shot: string; at: number; dur: number; /** 0 to 1 through the shot */ p: number };

/** Turn the timeline's cues into timed events. Repeating cues are expanded inside their shot; silence makes none. */
export function cueEvents(t: Timeline): CueEvent[] {
  const out: CueEvent[] = [];
  for (const c of t.cues) {
    if (!KNOWN.has(c.name)) throw new Error(`unknown sound cue "${c.name}": the trailer's sound is synthesised from a fixed list`);
    const cue = c.name as SoundCue;
    if (cue === "silence") continue;
    const shot = t.shots.find((s) => s.id === c.shot);
    if (!shot) throw new Error(`cue ${cue} names a missing shot ${c.shot}`);
    const end = shot.at + shot.dur;
    const add = (at: number, dur: number) => { if (at < end - 1e-9 || cue === "cut") out.push({ cue, shot: shot.id, at, dur, p: shot.dur > 0 ? Math.min(1, Math.max(0, (at - shot.at) / shot.dur)) : 0 }); };
    if (cue === "heartbeat") for (let at = shot.at; at < end - 0.3; at += 0.97) add(at, 0.42);
    else if (cue === "heartbeat-rise") for (let at = shot.at, gap = 0.9; at < end - 0.3; at += gap) { add(at, 0.42); gap = Math.max(0.55, 0.9 - 0.35 * ((at - shot.at) / shot.dur)); }
    else if (cue === "breath") for (let at = shot.at + 0.4; at < end - 1; at += 4.6) add(at, 3);
    else if (cue === "footsteps") for (let at = shot.at + 0.5; at < end - 0.2; at += 1.5) add(at, 0.3);
    else if (cue === "cut") add(c.at, 0.05);
    else if (cue === "peak-sting") add(c.at, 1.3);
    else add(c.at, cue === "soft-tone" ? Math.min(shot.dur, 3) : shot.dur);
  }
  return out.sort((a, b) => a.at - b.at);
}

type AnyCtx = {
  currentTime: number; sampleRate: number; destination: unknown;
  resume?: () => unknown; suspend?: () => unknown; close?: () => unknown;
  createGain: () => any; createOscillator: () => any; createBufferSource: () => any; createBiquadFilter: () => any;
  createBuffer: (c: number, n: number, r: number) => any; createStereoPanner?: () => any;
};
type Ctor = new () => AnyCtx;

/** Each voice's own peak (before the master) is scaled by this, so several voices sounding at once stay under the master's cap. */
const SHARE = 0.3;

export function createTrailerSound({ AudioContextCtor = typeof window === "undefined" ? undefined : ((window as any).AudioContext || (window as any).webkitAudioContext) as Ctor | undefined }: { AudioContextCtor?: Ctor | undefined } = {}) {
  let ctx: AnyCtx | null = null;
  let master: any = null;
  let noiseBuf: any = null;
  let dead = false;
  let live: { stop: (t?: number) => void }[] = [];

  const route = (c: AnyCtx, node: any, pan: number | null) => {
    if (pan !== null && typeof c.createStereoPanner === "function") { const p = c.createStereoPanner(); p.pan.setValueAtTime(pan, c.currentTime); node.connect(p); p.connect(master); } else node.connect(master);
  };
  const tone = (c: AnyCtx, f0: number, f1: number, peak: number, t: number, dur: number, attack: number, pan: number | null = null) => {
    const o = c.createOscillator(); const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + attack);
    g.gain.setTargetAtTime(0, t + attack, Math.max(0.05, dur / 3));
    o.connect(g); route(c, g, pan);
    o.start(t); o.stop(t + attack + dur + 0.4);
    live.push(o);
  };
  const noise = (c: AnyCtx, freq: number, peak: number, t: number, attack: number, hold: number, pan: number | null = null) => {
    const s = c.createBufferSource(); const f = c.createBiquadFilter(); const g = c.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = "lowpass";
    f.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(Math.min(1, peak) * SHARE, t + attack);
    g.gain.setTargetAtTime(0, t + attack, Math.max(0.05, hold / 3));
    s.connect(f); f.connect(g); route(c, g, pan);
    s.start(t); s.stop(t + attack + hold + 0.5);
    live.push(s);
  };
  /** The one peak: a noise burst and a low, rough pair of tones, on its own path to the output, never above the Full Dark cap. */
  const sting = (c: AnyCtx, t: number) => {
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(TRAILER_PEAK_CAP, t + 0.02);
    g.gain.setTargetAtTime(0, t + 0.02, 0.25);
    g.connect(c.destination);
    const o1 = c.createOscillator(); const o2 = c.createOscillator();
    o1.type = "sawtooth"; o2.type = "sine";
    o1.frequency.setValueAtTime(73, t); o2.frequency.setValueAtTime(77, t);
    const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(420, t);
    o1.connect(f); o2.connect(f); f.connect(g);
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f2 = c.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.setValueAtTime(900, t);
    s.connect(f2); f2.connect(g);
    for (const n of [o1, o2, s]) { n.start(t); n.stop(t + 1.4); live.push(n); }
  };

  const schedule = (c: AnyCtx, e: CueEvent, t: number) => {
    switch (e.cue) {
      case "room-tone": noise(c, 140, 0.5, t, 1.2, e.dur - 1.2); break;
      case "heartbeat": tone(c, 62, 40, 0.9, t, 0.22, 0.03); tone(c, 56, 38, 0.6, t + 0.2, 0.2, 0.03); break;
      case "heartbeat-rise": { const k = 1 + e.p * 0.4; tone(c, 62 * k, 40, 0.9, t, 0.22, 0.03, -0.6); tone(c, 56 * k, 38, 0.6, t + 0.2, 0.2, 0.03, -0.6); break; }
      case "breath": noise(c, 520, 0.7, t, 1.4, 1.6); break;
      case "low-note": tone(c, 55, 55, 0.7, t, e.dur, 0.8); break;
      case "footsteps": noise(c, 240, 0.8, t, 0.02, 0.18); break;
      case "drone-deepen": tone(c, 82, 41, 0.8, t, e.dur, e.dur * 0.6); break;
      case "drone-thin": tone(c, 110, 110, 0.5, t, e.dur, 1.5); break;
      case "soft-tone": tone(c, 220, 220, 0.6, t, e.dur, 0.3); break;
      case "peak-sting": sting(c, t); break;
      case "cut": master.gain.setValueAtTime(0, t); break;
      case "silence": break;
    }
  };

  return {
    available: () => typeof AudioContextCtor === "function",
    /** Build the context on the first press. Returns false when WebAudio is missing. */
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
        return true;
      } catch { this.destroy(); return false; }
    },
    /** Schedule every cue from `from` seconds on, against the context's clock, so pause (suspend) keeps picture and sound together. */
    play(t: Timeline, from = 0): void {
      if (!ctx || !master || dead) return;
      const c = ctx;
      this.stop();
      const now = c.currentTime;
      master.gain.cancelScheduledValues?.(now);
      master.gain.setValueAtTime(0, now);
      master.gain.linearRampToValueAtTime(TRAILER_BED_CAP, now + 0.3);
      let cut = false;
      for (const e of cueEvents(t)) {
        if (e.at < from - 1e-9) { if (e.cue === "cut") cut = true; continue; }
        const at = now + Math.max(0.3, e.at - from);
        if (e.cue === "cut") cut = true;
        if (cut && e.cue === "soft-tone") master.gain.setValueAtTime(TRAILER_BED_CAP, at - 0.01);
        schedule(c, e, at);
      }
    },
    pause() { try { ctx?.suspend?.(); } catch { /* already suspended */ } },
    resume() { try { ctx?.resume?.(); } catch { /* closed */ } },
    /** Stop what is scheduled and fade the master out. The context stays for a later play(). */
    stop() {
      for (const n of live) { try { n.stop(); } catch { /* not started or already stopped */ } }
      live = [];
      if (ctx && master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    },
    destroy() {
      dead = true;
      this.stop();
      try { ctx?.close?.(); } catch { /* closing twice is harmless */ }
      ctx = null; master = null; noiseBuf = null;
    },
  };
}
