// CORP 1.2. Property CORP-P9 (shape half), requirements CORP-R3.1, CORP-R3.6; docs/interfaces.md section 1.1.
// The mock tale validates only in mock mode; every one-key mutation of it is rejected.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { validateTale } from "../../src/lib/tale-schema.js";

const mock = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));

// The mock upgraded to the compiled shape: D3 to D11 keys added, legacy shock removed.
function compiled(): any {
  const t = mock();
  t.prompts = [];
  t.source.editorialNotes = [];
  delete t.fright.shock;
  t.fright.interactiveSkipLabel = { ha: "Tsallake zuwa labari", en: "Skip to story" };
  t.fright.events = [{ beat: 4, kind: "sound", score: 4 }];
  t.fright.budget = { peakThreshold: 4, maxPeaks: 1, maxTotalScore: 8, minRecoverySeconds: 8, maxVibrationPulses: 2 };
  for (const s of Object.values<any>(t.scenes)) {
    s.reason = "location";
    s.brief = "art/briefs/auta-dodo.md";
    s.aiAssisted = true;
  }
  return t;
}

const errs = (r: any) => r.errors.map((e: any) => `${e.path}: ${e.message}`).join("\n");
const parse = (v: any, mock = false) => validateTale(v, { mock });

describe("validateTale", () => {
  it("accepts the mock tale in mock mode", () => {
    const r = parse(mock(), true);
    expect(errs(r)).toBe("");
    expect(r.ok).toBe(true);
  });

  it("rejects the mock tale outside mock mode (legacy shock, no events, budget or scene keys)", () => {
    const r = parse(mock());
    expect(r.ok).toBe(false);
    const text = errs(r);
    expect(text).toMatch(/fright\.shock/);
    expect(text).toMatch(/fright\.events/);
    expect(text).toMatch(/fright\.budget/);
    expect(text).toMatch(/scenes\.courtyard\.reason/);
  });

  it("accepts the mock upgraded to the compiled shape", () => {
    const r = parse(compiled());
    expect(errs(r)).toBe("");
    expect(r.ok).toBe(true);
  });

  it("rejects the legacy fright.shock in every compiled tale", () => {
    const t = compiled();
    t.fright.shock = { beat: 4, once: true };
    expect(parse(t).ok).toBe(false);
  });

  // Keys that may be absent in mock mode (optional in section 1.1, or added after the mock was written).
  const OPTIONAL = new Set([
    "prompts", "source.editorialNotes", "source.hausaYear", "source.volume",
    "fright.interactiveSkipLabel", "fright.events", "fright.budget", "fright.shock",
    "scenes.*.reason", "scenes.*.brief", "scenes.*.aiAssisted", "scenes.*.atlas", "scenes.*.effects", "scenes.*.clips",
    "scenes.*.layers.*.src", "scenes.*.layers.*.id", "scenes.*.layers.*.revealInDark", "scenes.*.layers.*.transform",
    "beats.*.speaker", "beats.*.interactive",
  ]);
  const generic = (p: string) => p.replace(/^scenes\.[^.]+/, "scenes.*").replace(/^(beats)\.\d+/, "$1.*").replace(/\.layers\.\d+/, ".layers.*");

  // Every key (objects, and index 0 of every array) with its path.
  function walk(v: any, p: string, out: { p: string; parent: any; key: string }[]) {
    if (Array.isArray(v)) { if (v.length) walkChild(v, "0", p, out); return; }
    if (v && typeof v === "object") for (const k of Object.keys(v)) walkChild(v, k, p, out);
  }
  function walkChild(parent: any, key: string, p: string, out: { p: string; parent: any; key: string }[]) {
    const here = p ? `${p}.${key}` : key;
    out.push({ p: here, parent, key });
    walk(parent[key], here, out);
  }
  const paths = () => { const out: any[] = []; walk(mock(), "", out); return out; };

  it("rejects the deletion of every required key, at every level (one-key mutations)", () => {
    const keys = paths();
    expect(keys.length).toBeGreaterThan(100);
    const survivors: string[] = [];
    for (const { p } of keys) {
      if (/\.0$/.test(p)) continue; // an array element, not a key
      if (/^scenes\.[^.]+$/.test(p)) continue; // a scene id is a map entry; beat-to-scene links are checked in CORP 5.1
      const t = mock();
      const segs = p.split(".");
      let o = t;
      for (const s of segs.slice(0, -1)) o = o[s];
      delete o[segs[segs.length - 1] as string];
      if (parse(t, true).ok && !OPTIONAL.has(generic(p))) survivors.push(p);
    }
    expect(survivors).toEqual([]);
  });

  it("rejects every leaf and container replaced by a value of the wrong kind", () => {
    const survivors: string[] = [];
    for (const { p } of paths()) {
      const t = mock();
      const segs = p.split(".");
      let o = t;
      for (const s of segs.slice(0, -1)) o = o[s];
      o[segs[segs.length - 1] as string] = { wrong: true };
      if (parse(t, true).ok) survivors.push(p);
    }
    expect(survivors).toEqual([]);
  });

  it("rejects unknown keys (no age key, no stray top-level key)", () => {
    for (const mut of [(t: any) => { t.age = "7+"; }, (t: any) => { t.beats[0].age = 7; }, (t: any) => { t.extra = 1; }, (t: any) => { t.source.extra = 1; }]) {
      const t = compiled();
      mut(t);
      expect(parse(t).ok).toBe(false);
    }
  });

  it("narrator.dialect accepts null and \"Kano\", rejects any other string; narrator.year stays an int", () => {
    const n = compiled();
    n.narrator.dialect = null;
    expect(parse(n).ok).toBe(true);
    const k = compiled();
    k.narrator.dialect = "Kano";
    expect(parse(k).ok).toBe(true);
    const s = compiled();
    s.narrator.dialect = "anything";
    expect(parse(s).ok).toBe(false);
    const y = compiled();
    y.narrator.dialect = null;
    y.narrator.year = "1914";
    expect(parse(y).ok).toBe(false);
  });

  it("rejects out-of-enum and out-of-range values", () => {
    const cases: [string, (t: any) => void][] = [
      ["schemaVersion", (t) => { t.schemaVersion = 1; }],
      ["id uppercase", (t) => { t.id = "Auta"; }],
      ["id differs from slug", (t) => { t.id = "other"; }],
      ["shortId differs from number", (t) => { t.shortId = "87"; }],
      ["night", (t) => { t.night = 4; }],
      ["status", (t) => { t.status = "done"; t.review.status = "done"; }],
      ["status differs from review.status", (t) => { t.status = "proofread"; }],
      ["collection", (t) => { t.source.collection = "other"; }],
      ["volume", (t) => { t.source.volume = 3; }],
      ["scan host", (t) => { t.source.scans.primary = "https://example.com/x"; }],
      ["narrator dialect", (t) => { t.narrator.dialect = "Sokoto"; }],
      ["haSha256 short", (t) => { t.review.haSha256 = "abc"; }],
      ["haSha256 upper", (t) => { t.review.haSha256 = "A".repeat(64); }],
      ["date format", (t) => { t.status = "reviewed"; t.review.status = "reviewed"; t.review.needsNativeReview = false; t.review.date = "23/11/2026"; t.review.by = "x"; }],
      ["fright.level", (t) => { t.fright.level = "scary"; }],
      ["fright.interactive", (t) => { t.fright.interactive = "other"; }],
      ["interactive without skip label", (t) => { delete t.fright.interactiveSkipLabel; }],
      ["dread above 1", (t) => { t.fright.dread[0] = 1.5; }],
      ["dread below 0", (t) => { t.fright.dread[0] = -0.1; }],
      ["event kind", (t) => { t.fright.events[0].kind = "gore"; }],
      ["event score", (t) => { t.fright.events[0].score = 6; }],
      ["budget missing key", (t) => { delete t.fright.budget.maxPeaks; }],
      ["scene reason", (t) => { t.scenes.courtyard.reason = "because"; }],
      ["scene artSize", (t) => { t.scenes.courtyard.artSize = { w: 1280, h: 720 }; }],
      ["layer role", (t) => { t.scenes.courtyard.layers[0].role = "sky"; }],
      ["beat artZoom below 1", (t) => { t.beats[0].artZoom = 0.9; }],
      ["beat artFocus outside [0,1]", (t) => { t.beats[0].artFocus = [1.2, 0.5]; }],
      ["beat n not an integer", (t) => { t.beats[0].n = 1.5; }],
      ["hotspot x outside [0,1]", (t) => { t.beats[0].hotspots[0].x = 2; }],
      ["word time negative", (t) => { t.beats[0].words[0].t0 = -1; }],
      ["audio shape", (t) => { t.beats[0].audio = { src: "audio/auta-dodo/01.opus", kind: "robot", durationSec: 3 }; }],
      ["prompts not strings", (t) => { t.prompts = [1]; }],
      ["empty beats", (t) => { t.beats = []; }],
    ];
    for (const [name, mut] of cases) {
      const t = compiled();
      mut(t);
      expect(parse(t).ok, name).toBe(false);
    }
  });

  it("accepts a well-formed audio object and a clip, an atlas and an effect on a scene", () => {
    const t = compiled();
    t.beats[0].audio = { src: "audio/auta-dodo/01.opus", kind: "spitch", durationSec: 3.2, voice: "aliyu" };
    const s = t.scenes.courtyard;
    s.atlas = { src: "art/a.webp", frames: 12, cols: 4, frameW: 200, frameH: 300, fps: 8, stillFrame: 3, revealInLampOnly: true };
    s.effects = [{ kind: "fog", ref: "fog", params: { density: 0.4 } }];
    s.clips = [{ src: "art/c.webm", poster: "art/c.webp", bytes: 4096, durationSec: 4, loop: true, maskedByLamp: true, beat: 1 }];
    const r = parse(t);
    expect(errs(r)).toBe("");
  });

  it("rejects an atlas with fewer than 8 or more than 24 frames", () => {
    for (const frames of [7, 25]) {
      const t = compiled();
      t.scenes.courtyard.atlas = { src: "a.webp", frames, cols: 4, frameW: 1, frameH: 1, fps: 8, stillFrame: 0, revealInLampOnly: true };
      expect(parse(t).ok, String(frames)).toBe(false);
    }
  });

  it("names the path of each fault", () => {
    const t = compiled();
    t.beats[2].en = 5;
    const r = parse(t);
    expect(r.errors.some((e: any) => e.path === "beats.2.en")).toBe(true);
  });
});
