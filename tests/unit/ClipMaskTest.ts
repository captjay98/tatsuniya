// @vitest-environment jsdom
// READ 8.4 (READ-R18.4, READ-R18.7, READ-R18.8; READ-P31, READ-P32): a scene's looping clip plays on its beat only,
// composited through the lamp mask, muted, loaded lazily (no video element and no request before its beat), limited by
// config/pack.json `clipMaxBytes` (never a constant), unaffected by narration speed and the Loop line. Under Reduced
// Motion, in Gentle and in baby-witch-town only the poster frame shows (docs/interfaces.md clip event: "poster" under
// Reduced Motion or Gentle). A clip that fails to load leaves the still plate and an `image` error event.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// A configured limit below the shipped default, so a clip between the two proves the config is the one read.
vi.mock("../../config/pack.json", async (orig) => {
  const real = (await orig()) as { default: Record<string, unknown> };
  return { default: { ...real.default, clipMaxBytes: 500000 } };
});

import packCfg from "../../config/pack.json";
import { mountStage } from "../../src/stage/stage.js";
import { clipValid } from "../../src/stage/clips.js";
import { demoTale, host, installBrowserStubs, type Counters } from "./stage-harness";

let c: Counters;
beforeEach(() => { vi.useFakeTimers(); c = installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const CLIP = { src: "./art/dodo-climax.webm", poster: "./art/dodo-climax-poster.webp", bytes: 400000, durationSec: 4, loop: true as const, maskedByLamp: true as const, beat: 4 };
const CFG = { clipMaxBytes: 500000, clipMaxSeconds: 6 };

function taleWithClip(clip: Record<string, unknown> = CLIP, id?: string) {
  const t = demoTale();
  const b = t.beats.find((x: { n: number }) => x.n === (clip.beat ?? 4));
  t.scenes[b.sceneId].clips = [clip];
  if (id) t.id = id;
  return { t, idx: t.beats.indexOf(b), sceneId: b.sceneId as string };
}

async function mount(tale: ReturnType<typeof demoTale>, settings: Record<string, unknown> = {}) {
  const h = mountStage(host(), tale, { skipGate: true, frightMode: "fulldark", ...settings });
  const errors: { code: string; message: string }[] = [];
  const clips: { sceneId: string; state: string }[] = [];
  h.on("error", (e: { code: string; message: string }) => errors.push(e));
  h.on("clip", (e: { sceneId: string; state: string }) => clips.push(e));
  await h.ready;
  document.dispatchEvent(new Event("pointerdown")); // the reader's first tap: the lazy plan (LIB-R8.1) holds clips until it
  return { h, errors, clips };
}
const settle = () => vi.advanceTimersByTimeAsync(50);
const video = () => document.querySelector<HTMLVideoElement>(".clip-layer video");
const poster = () => document.querySelector<HTMLImageElement>(".clip-layer img.clip-poster");

describe("clips.js (pure)", () => {
  it("accepts a WebM clip within the configured bytes and seconds, looping and lamp-masked", () => {
    expect(clipValid(CLIP, CFG)).toBe(true);
    expect(clipValid({ ...CLIP, bytes: 500001 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, bytes: 900000 }, { ...CFG, clipMaxBytes: 1000000 })).toBe(true);
    expect(clipValid({ ...CLIP, durationSec: 7 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, src: "./art/x.mp4" }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, src: "https://cdn.example/x.webm" }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, poster: "" }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, loop: false }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, maskedByLamp: false }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, beat: 0 }, CFG)).toBe(false);
    expect(clipValid(undefined, CFG)).toBe(false);
  });

  it("refuses a clip that flashes at 3 per second or more, or flashes without a declared rate", () => {
    expect(clipValid({ ...CLIP, flashes: true, flashMs: 100, flashRatePerSec: 2 }, CFG)).toBe(true);
    expect(clipValid({ ...CLIP, flashes: true, flashMs: 100, flashRatePerSec: 3 }, CFG)).toBe(false);
    expect(clipValid({ ...CLIP, flashes: true }, CFG)).toBe(false);
  });

  it("the limit is read from config/pack.json", () => {
    expect(packCfg.clipMaxBytes).toBe(500000);
    const real = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../config/pack.json"), "utf8"));
    for (const k of ["clipMaxBytes", "clipMaxSeconds", "clipsPerTaleMax", "clipBytesPerTaleMax"]) expect(Number.isInteger(real[k]) && real[k] > 0, k).toBe(true);
    const src = fs.readFileSync(path.resolve(__dirname, "../../src/stage/clips.js"), "utf8");
    expect(src).not.toMatch(/\b1000000\b|\b1_000_000\b/);
  });
});

describe("the engine plays a clip on its beat", () => {
  it("creates nothing before the clip's beat, then a muted, looping video in a lamp-masked layer", async () => {
    const { t, idx, sceneId } = taleWithClip();
    const { h, errors, clips } = await mount(t);
    await settle();
    expect(document.querySelector(".clip-layer")).toBeNull();
    expect(c.mediaPlays).toBe(0);
    h.goTo(idx);
    await settle();
    const v = video()!;
    expect(v).not.toBeNull();
    expect(v.muted).toBe(true);
    expect(v.loop).toBe(true);
    expect(v.getAttribute("src")).toBe("/art/dodo-climax.webm");
    expect(v.closest(".clip-layer")!.getAttribute("aria-hidden")).toBe("true");
    expect(c.mediaPlays).toBe(1);
    expect(clips.map((e) => e.state)).toEqual(["loading", "playing"]);
    expect(clips.every((e) => e.sceneId === sceneId)).toBe(true);
    expect(errors).toEqual([]);
    h.goTo(idx + 1);
    await settle();
    expect(document.querySelector(".clip-layer")).toBeNull();
    h.destroy();
  });

  it("is masked by a radial gradient on the lamp, like the creature", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../../src/stage/reader.css"), "utf8");
    const rule = css.match(/\.clip-layer\s*\{[^}]*\}/)?.[0] ?? "";
    expect(rule).toMatch(/mask-image:\s*radial-gradient\(circle at var\(--lamp-x\) var\(--lamp-y\)/);
    expect(rule).toMatch(/pointer-events:\s*none/);
  });

  it("ignores narration speed and the Loop line: the clip keeps rate 1 and keeps looping", async () => {
    const { t, idx } = taleWithClip();
    const { h } = await mount(t);
    h.goTo(idx);
    await settle();
    const v = video()!;
    h.setSettings({ speed: 0.75, loop: false });
    await settle();
    expect(video()).toBe(v);
    expect(v.playbackRate).toBe(1);
    expect(v.loop).toBe(true);
    v.playbackRate = 0.5;
    v.dispatchEvent(new Event("ratechange"));
    expect(v.playbackRate).toBe(1);
    h.destroy();
  });

  it("refuses a clip over the configured clipMaxBytes: no video, the plate stays, an image error", async () => {
    const { t, idx } = taleWithClip({ ...CLIP, bytes: 600000 });
    const { h, errors } = await mount(t);
    h.goTo(idx);
    await settle();
    expect(document.querySelector(".clip-layer")).toBeNull();
    expect(errors.map((e) => e.code)).toEqual(["image"]);
    expect(errors[0]!.message).toMatch(/clipMaxBytes/);
    h.destroy();
  });

  for (const [name, settings, id] of [
    ["Reduced Motion", { reducedMotion: true }, undefined],
    ["Gentle", { frightMode: "gentle" }, undefined],
    ["baby-witch-town (P32)", {}, "baby-witch-town"],
  ] as const) {
    it(`shows only the poster frame, with no video and no play, in ${name}`, async () => {
      const { t, idx } = taleWithClip(CLIP, id);
      const { h, clips } = await mount(t, settings);
      h.goTo(idx);
      await settle();
      expect(video()).toBeNull();
      expect(poster()!.getAttribute("src")).toBe("/art/dodo-climax-poster.webp");
      expect(c.mediaPlays).toBe(0);
      expect(clips.map((e) => e.state)).toEqual(["poster"]);
      h.destroy();
    });
  }

  it("swaps the playing clip for its poster when Reduced Motion is switched on mid-beat", async () => {
    const { t, idx } = taleWithClip();
    const { h } = await mount(t);
    h.goTo(idx);
    await settle();
    expect(video()).not.toBeNull();
    h.setSettings({ reducedMotion: true });
    await settle();
    expect(video()).toBeNull();
    expect(poster()).not.toBeNull();
    h.destroy();
  });

  it("a clip that fails to load is removed with an image error; the plate and the text stay", async () => {
    const { t, idx } = taleWithClip();
    const { h, errors } = await mount(t);
    h.goTo(idx);
    await settle();
    video()!.dispatchEvent(new Event("error"));
    expect(document.querySelector(".clip-layer")).toBeNull();
    expect(errors.map((e) => e.code)).toEqual(["image"]);
    expect(document.getElementById("stage-art")).not.toBeNull();
    expect(document.getElementById("sub-boko")!.textContent!.length).toBeGreaterThan(0);
    h.destroy();
  });

  it("removes the clip on destroy", async () => {
    const { t, idx } = taleWithClip();
    const { h } = await mount(t);
    h.goTo(idx);
    await settle();
    h.destroy();
    expect(document.querySelector(".clip-layer")).toBeNull();
  });

  it("is loaded lazily, outside the reader's main module graph (READ-R18.6)", () => {
    const engine = fs.readFileSync(path.resolve(__dirname, "../../src/stage/engine.js"), "utf8");
    expect(engine).toMatch(/import\(\s*["']\.\/clips\.js["']\s*\)/);
    expect(engine).not.toMatch(/^import[^\n]*["']\.\/clips\.js["']/m);
  });
});
