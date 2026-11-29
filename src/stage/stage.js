// The engine seam (READ 4.1: READ-R8.1 to READ-R8.4, READ-R1.5) plus the pure hotspot geometry (READ 1.1).
// mountStage is the only function React calls. It inserts the ported markup once, runs the gate and the engine,
// and returns a handle; destroy() removes everything it started.
import { z } from "zod";
import markup from "./stage.html?raw";
import { mountGate } from "./gate.js";
import { startEngine } from "./engine.js";
import { normWord } from "./player.js";

export { coverCrop, plateToView, clampPin } from "./geometry.js";

export class StageAlreadyMounted extends Error {
  constructor() {
    super("StageAlreadyMounted: this element already has a live stage");
    this.name = "StageAlreadyMounted";
  }
}

export class InvalidTale extends Error {
  /** @param {string} key the first failing key, dotted (e.g. "beats.1.ha") */
  constructor(key) {
    super(`InvalidTale: ${key}`);
    this.name = "InvalidTale";
    this.key = key;
  }
}

// The keys the stage reads. The full tale schema v2 (docs/interfaces.md section 1) belongs to the corpus spec;
// this guard only refuses a tale the engine cannot draw.
const Word = z.object({ w: z.string(), t0: z.number(), t1: z.number() });
const Beat = z.object({
  n: z.number().int().positive(),
  sceneId: z.string(),
  ha: z.string(),
  colonial1913: z.string(),
  en: z.string(),
  sourcePage: z.string(),
  audio: z.string().nullable(),
  words: z.array(Word),
  notes: z.array(z.object({ w: z.string() }).passthrough()),
  hotspots: z.array(z.object({ x: z.number(), y: z.number(), label: z.object({ ha: z.string(), en: z.string() }) }).passthrough()),
});
const Tale = z.object({
  id: z.string(),
  title: z.object({ ha: z.string(), en: z.string() }),
  source: z.object({}).passthrough(),
  review: z.object({ needsNativeReview: z.boolean() }).passthrough(),
  fright: z.object({ level: z.enum(["gentle", "night", "full-dark", "nightmare"]) }).passthrough(),
  scenes: z.record(z.string(), z.object({ src: z.string() }).passthrough()),
  beats: z.array(Beat).min(1),
});

/**
 * The compiled tale carries `beat.audio` as { src, kind, durationSec, voice?, provider? } (interfaces 9.2); the engine
 * plays a URL string. This maps one to the other and keeps the provider for the badge. Strings and null pass through.
 * @param {any} tale
 */
export function stageTale(tale) {
  if (!tale || !Array.isArray(tale.beats)) return tale;
  return {
    ...tale,
    beats: tale.beats.map((b) => {
      const a = b?.audio;
      if (!a || typeof a !== "object" || typeof a.src !== "string") return b;
      const { provider } = a;
      const out = { ...b, audio: "/" + a.src.replace(/^\/+/, "") };
      if (typeof provider === "string") out.audioProvider = provider;
      return out;
    }),
  };
}

/** @returns {string | null} the first failing key, or null when the tale is drawable */
export function firstInvalidKey(tale) {
  const r = Tale.safeParse(tale);
  if (r.success) return firstTimingMismatch(r.data);
  const issue = r.error.issues[0];
  return issue && issue.path.length ? issue.path.join(".") : "tale";
}

/** Timings must agree with the text: n is the position, one timing per token of ha, same word at each position. */
function firstTimingMismatch(tale) {
  for (let i = 0; i < tale.beats.length; i++) {
    const b = tale.beats[i];
    if (b.n !== i + 1) return `beats.${i}.n`;
    const tokens = b.ha.split(/\s+/).filter(Boolean);
    if (b.words.length !== tokens.length) return `beats.${i}.words`;
    for (let j = 0; j < tokens.length; j++) {
      if (normWord(b.words[j].w) !== normWord(tokens[j])) return `beats.${i}.words.${j}.w`;
    }
  }
  return null;
}

const live = new WeakSet();

/**
 * @param {HTMLElement} el an empty element that is attached to the document
 * @param {object} tale
 * @param {object} [settings] docs/interfaces.md section 3; `skipGate` is a test and judge-path convenience
 */
export function mountStage(el, tale, settings = {}) {
  if (live.has(el)) throw new StageAlreadyMounted();
  tale = stageTale(tale); // the compiled audio object becomes the URL string the engine plays
  const bad = firstInvalidKey(tale);
  if (bad) throw new InvalidTale(bad);
  live.add(el);

  const listeners = new Map();
  const emit = (event) => {
    for (const fn of listeners.get(event.type) ?? []) {
      try {
        fn(event);
      } catch {
        /* a listener's fault never breaks the stage */
      }
    }
  };

  el.innerHTML = markup;
  const clock = settings.clock ?? (() => new Date());
  const engine = startEngine({ tale, settings, emit, clock });
  const gate = settings.skipGate
    ? null
    : mountGate(el, { clock, title: tale?.title?.en ?? "", onDone: (answer) => { engine.markFirstRunDone(); emit({ type: "gate", answer }); } });
  if (settings.skipGate) el.querySelector("#threshold-gate")?.setAttribute("hidden", "");

  let current = { ...settings };
  let destroyed = false;
  return {
    ready: engine.ready,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      gate?.dispose();
      engine.dispose();
      listeners.clear();
      el.replaceChildren();
      live.delete(el);
    },
    goTo(i) {
      if (!destroyed) engine.goTo(i);
    },
    async play() {
      if (!destroyed) engine.play();
    },
    pause() {
      if (!destroyed) engine.pause();
    },
    setSettings(patch) {
      if (destroyed) return;
      current = { ...current, ...patch };
      engine.setSettings(patch);
      emit({ type: "settings", settings: current });
    },
    on(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
      return () => listeners.get(type)?.delete(fn);
    },
  };
}
