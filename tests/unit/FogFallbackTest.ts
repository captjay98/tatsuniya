// @vitest-environment jsdom
// READ 8.3 (READ-R18.3, READ-R18.6, READ-R18.7; READ-P31): a scene's `effects` (fog, flicker, embers, soot) draw on one
// lazy canvas: WebGL where it is available, the Canvas 2D fallback where it is not or where the shader fails. Frozen
// (one still frame, no animation timer) under Reduced Motion, in Gentle and in baby-witch-town. An unknown effect or a
// canvas with no context leaves the still plate and an `image` error event, never an exception.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { effectValid, pickBackend, mountEffects, EFFECT_KINDS } from "../../src/stage/effects.js";
import { demoTale, host, installBrowserStubs, type Counters } from "./stage-harness";

let c: Counters;
beforeEach(() => { vi.useFakeTimers(); c = installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const FOG = { kind: "fog", ref: "fog" };
const ALL = EFFECT_KINDS.map((k: string) => ({ kind: k, ref: k }));

/** A fake WebGL context that compiles and links; `fail` makes the shader compile fail. */
function fakeGl(fail = false) {
  const calls: string[] = [];
  const gl: Record<string, unknown> = new Proxy({}, {
    get: (_t, k: string) => {
      if (k === "COMPILE_STATUS" || k === "LINK_STATUS") return k;
      if (k === "getShaderParameter") return () => !fail;
      if (k === "getProgramParameter") return () => true;
      if (k === "drawArrays") return () => { calls.push("draw"); };
      if (typeof k === "string" && /^[A-Z_]+$/.test(k)) return 1;
      return () => ({});
    },
  });
  return { gl, calls };
}

function stubContexts({ webgl, twoD = true }: { webgl: unknown; twoD?: boolean }) {
  const ctx2dCalls: string[] = [];
  const ctx2d = new Proxy({}, { get: (_t, k) => (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : () => { ctx2dCalls.push(String(k)); }), set: () => true });
  const other = new Proxy({}, { get: (_t, k) => (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
  // Only the effects canvas gets the stubbed contexts; the engine's other canvases keep a quiet 2D double.
  // @ts-expect-error test double
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string) {
    if (!this.classList.contains("fx-layer")) return type === "2d" ? other : null;
    return type === "2d" ? (twoD ? ctx2d : null) : webgl;
  };
  return ctx2dCalls;
}

function taleWithEffects(effects: unknown[], id?: string) {
  const t = demoTale();
  t.scenes.courtyard.effects = effects;
  if (id) t.id = id;
  return t;
}

async function mount(tale: ReturnType<typeof demoTale>, settings: Record<string, unknown> = {}) {
  const h = mountStage(host(), tale, { skipGate: true, frightMode: "night", ...settings });
  const errors: { code: string; message: string }[] = [];
  h.on("error", (e: { code: string; message: string }) => errors.push(e));
  await h.ready;
  await vi.advanceTimersByTimeAsync(50); // the lazy effects module loads
  return { h, errors };
}
const layer = () => document.querySelector<HTMLCanvasElement>("canvas.fx-layer");

describe("effects.js (pure)", () => {
  it("knows fog, flicker, embers and soot; ref names a known lazy module", () => {
    expect([...EFFECT_KINDS].sort()).toEqual(["embers", "flicker", "fog", "soot"]);
    for (const e of ALL) expect(effectValid(e)).toBe(true);
    expect(effectValid({ kind: "fog", ref: "fog", params: { density: 0.5 } })).toBe(true);
    expect(effectValid({ kind: "smoke", ref: "smoke" })).toBe(false);
    expect(effectValid({ kind: "fog", ref: "https://cdn.example/fog.js" })).toBe(false);
    expect(effectValid({ kind: "fog", ref: "embers" })).toBe(false);
    expect(effectValid({ kind: "fog", ref: "fog", params: { density: Number.NaN } })).toBe(false);
    expect(effectValid(null)).toBe(false);
  });

  it("picks WebGL when it exists and falls back to Canvas 2D when it does not", () => {
    const fx = () => { const cv = document.createElement("canvas"); cv.className = "fx-layer"; return cv; };
    stubContexts({ webgl: fakeGl().gl });
    expect(pickBackend(fx())).toBe("webgl");
    stubContexts({ webgl: null });
    expect(pickBackend(fx())).toBe("2d");
    stubContexts({ webgl: null, twoD: false });
    expect(pickBackend(fx())).toBe(null);
  });

  it("falls back to Canvas 2D when the shader does not compile", () => {
    const ctx = stubContexts({ webgl: fakeGl(true).gl });
    const plane = document.createElement("div");
    document.body.append(plane);
    const errors: string[] = [];
    const dispose = mountEffects(plane, [FOG], { reducedMotion: () => false, frozen: () => true, onError: (m: string) => errors.push(m) });
    expect(layer()!.dataset.backend).toBe("2d");
    expect(ctx.length).toBeGreaterThan(0);
    expect(errors).toEqual([]);
    dispose();
    expect(layer()).toBeNull();
  });
});

describe("the engine draws a scene's effects", () => {
  it("draws on a lazy, aria-hidden, non-interactive canvas with WebGL, and animates in Night", async () => {
    const { gl, calls } = fakeGl();
    stubContexts({ webgl: gl });
    const { h, errors } = await mount(taleWithEffects(ALL));
    const cv = layer()!;
    expect(cv).not.toBeNull();
    expect(cv.dataset.backend).toBe("webgl");
    expect(cv.getAttribute("aria-hidden")).toBe("true");
    const before = calls.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(calls.length).toBeGreaterThan(before);
    expect(errors).toEqual([]);
    h.destroy();
  });

  it("uses the Canvas 2D fallback where WebGL is missing", async () => {
    const ctx = stubContexts({ webgl: null });
    const { h, errors } = await mount(taleWithEffects(ALL));
    expect(layer()!.dataset.backend).toBe("2d");
    const before = ctx.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(ctx.length).toBeGreaterThan(before);
    expect(errors).toEqual([]);
    h.destroy();
  });

  for (const [name, id, settings] of [
    ["Gentle", undefined, { frightMode: "gentle" }],
    ["Reduced Motion", undefined, { reducedMotion: true }],
    ["baby-witch-town (P32)", "baby-witch-town", { frightMode: "fulldark" }],
  ] as const) {
    it(`draws one still frame and runs no animation frames in ${name}`, async () => {
      const ctx = stubContexts({ webgl: null });
      const { h } = await mount(taleWithEffects(ALL, id), settings);
      expect(layer()!.dataset.motion).toBe("still");
      const drawn = ctx.length;
      expect(drawn).toBeGreaterThan(0);
      await vi.advanceTimersByTimeAsync(2000);
      expect(ctx.length).toBe(drawn);
      h.destroy();
    });
  }

  it("resumes when the freeze lifts", async () => {
    const ctx = stubContexts({ webgl: null });
    const { h } = await mount(taleWithEffects(ALL), { frightMode: "gentle" });
    const drawn = ctx.length;
    h.setSettings({ frightMode: "night" });
    await vi.advanceTimersByTimeAsync(1200);
    expect(layer()!.dataset.motion).toBe("drift");
    expect(ctx.length).toBeGreaterThan(drawn);
    h.destroy();
  });

  it("skips an unknown effect with an image error; the known ones still draw", async () => {
    stubContexts({ webgl: null });
    const { h, errors } = await mount(taleWithEffects([{ kind: "smoke", ref: "smoke" }, FOG]));
    expect(layer()).not.toBeNull();
    expect(errors.map((e) => e.code)).toEqual(["image"]);
    h.destroy();
  });

  it("with no canvas context at all, leaves the still plate and the text, with an image error and no exception", async () => {
    stubContexts({ webgl: null, twoD: false });
    const { h, errors } = await mount(taleWithEffects([FOG]));
    expect(layer()).toBeNull();
    expect(errors.map((e) => e.code)).toEqual(["image"]);
    expect(document.getElementById("plane-bg")).not.toBeNull();
    expect(document.getElementById("sub-boko")!.textContent!.length).toBeGreaterThan(0);
    h.destroy();
  });

  it("removes the canvas and stops its frames when the scene changes and on destroy", async () => {
    stubContexts({ webgl: null });
    const { h } = await mount(taleWithEffects(ALL));
    expect(layer()).not.toBeNull();
    const t = demoTale();
    const other = t.beats.findIndex((b: { sceneId: string }) => b.sceneId !== "courtyard");
    h.goTo(other);
    await vi.advanceTimersByTimeAsync(50);
    expect(layer()).toBeNull();
    h.destroy();
    await vi.advanceTimersByTimeAsync(100);
    expect(c.frames.size).toBe(0);
  });

  it("adds nothing for a scene without effects", async () => {
    const { h } = await mount(demoTale());
    expect(layer()).toBeNull();
    h.destroy();
  });

  it("is loaded lazily, outside the reader's main module graph (READ-R18.6)", () => {
    const engine = fs.readFileSync(path.resolve(__dirname, "../../src/stage/engine.js"), "utf8");
    expect(engine).toMatch(/import\(\s*["']\.\/effects\.js["']\s*\)/);
    expect(engine).not.toMatch(/^import[^\n]*["']\.\/effects\.js["']/m);
    const css = fs.readFileSync(path.resolve(__dirname, "../../src/stage/reader.css"), "utf8");
    expect(css).toMatch(/\.fx-layer\s*\{[^}]*pointer-events:\s*none/);
  });
});
