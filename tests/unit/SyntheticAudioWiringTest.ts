// TATSU 1.4 follow-up (gizo-greedy-birds narration wiring). docs/interfaces.md 9.2: BeatAudio.kind is "human" | "synthetic"
// (legacy "spitch"), with an optional provider so the label can say "synthetic voice (Gemini)" and never name a
// provider the audio does not come from.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { validateTale } from "../../src/lib/tale-schema.js";
import { audioBadge } from "../../src/lib/tale-status.js";
import { badgeFor } from "../../src/stage/player.js";
import { firstInvalidKey, stageTale } from "../../src/stage/stage.js";

const gizo = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/data/tales/gizo-greedy-birds.json"), "utf8"));
const wired = (t: any): any => {
  t.beats.forEach((b: any) => {
    b.audio = { src: `audio/gizo-greedy-birds/${String(b.n).padStart(2, "0")}.synthetic.opus`, kind: "synthetic", durationSec: 30, voice: "voice_zv4j2l3z45uf", provider: "gemini" };
  });
  return t;
};

describe("synthetic audio object in the tale schema", () => {
  it("accepts kind synthetic with a provider", () => {
    const r: any = validateTale(wired(gizo()), { mock: false });
    expect(r.ok, JSON.stringify(r.errors ?? r.issues ?? r)).toBe(true);
  });
  it("rejects a provider that is not a string", () => {
    const t = wired(gizo());
    t.beats[0].audio.provider = 3;
    expect((validateTale(t, { mock: false }) as any).ok).toBe(false);
  });
});

describe("badges say the provider only when the beats carry it", () => {
  it("shelf badge names Gemini when every beat is synthetic from gemini", () => {
    expect(audioBadge(wired(gizo()))).toBe("Text + synthetic audio (Gemini)");
  });
  it("a synthetic beat with no provider keeps the legacy Spitch wording", () => {
    const t = wired(gizo());
    delete t.beats[0].audio.provider;
    expect(audioBadge(t)).toBe("Text + synthetic audio (Spitch)");
  });
});

describe("the stage takes the audio object and shows the honest label", () => {
  it("the raw object is refused by the stage guard, the staged tale is drawable", () => {
    expect(firstInvalidKey(wired(gizo()))).toBe("beats.0.audio");
    expect(firstInvalidKey(stageTale(wired(gizo())))).toBeNull();
  });
  it("stageTale maps src to an asset path and keeps the provider label", () => {
    const s = stageTale(wired(gizo()));
    expect(s.beats[0].audio).toBe("/audio/gizo-greedy-birds/01.synthetic.opus");
    expect(badgeFor(s.beats[0])).toBe("synthetic voice (Gemini)");
  });
  it("a tale with no audio stays a text preview and stageTale never invents audio", () => {
    const t = gizo();
    t.beats.forEach((b: any) => { b.audio = null; });
    const s = stageTale(t);
    expect(s.beats.every((b: any) => b.audio === null)).toBe(true);
    expect(badgeFor(s.beats[0])).toBe("Text preview");
  });
  it("string audio from the older tests passes through unchanged", () => {
    const t = gizo();
    t.beats[0].audio = "/audio/gizo-greedy-birds/01.synthetic.opus";
    expect(stageTale(t).beats[0].audio).toBe("/audio/gizo-greedy-birds/01.synthetic.opus");
  });
});
