// @vitest-environment jsdom
// READ 8.5 (READ-R18.7; READ-P31; docs/interfaces.md error event: `"image"` also covers a missing or blocked layer,
// atlas, shader or clip): with every animation asset of a scene broken at once (a layer image that 404s, an atlas that
// fails to load, no canvas context for the effects, a clip that fails to decode, and a lazy module that fails to
// import), the tale stays readable and playable: the still plate and the text remain, each failure is one `image`
// error event, nothing throws (no `unknown` error) and the reader still moves from beat to beat.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); vi.doUnmock("../../src/stage/effects.js"); vi.resetModules(); document.body.innerHTML = ""; });

const ATLAS = { src: "./art/missing-atlas.webp", frames: 12, cols: 4, frameW: 200, frameH: 300, fps: 8, stillFrame: 3, revealInLampOnly: true };
const CLIP = { src: "./art/missing.webm", poster: "./art/missing-poster.webp", bytes: 4096, durationSec: 4, loop: true, maskedByLamp: true, beat: 1 };

function brokenTale() {
  const t = demoTale();
  const s = t.scenes.courtyard;
  s.layers = [...s.layers, { role: "fg", src: "./art/missing-fg.webp", depth: 1.25 }];
  s.atlas = ATLAS;
  s.effects = [{ kind: "fog", ref: "fog" }];
  s.clips = [CLIP];
  return t;
}

/** Fire `error` on every animation image and video the engine made (as a 404 or a decode failure would). */
function breakAssets() {
  for (const el of document.querySelectorAll<HTMLElement>("img.layer-img, .atlas-creature img, .clip-layer video, .clip-layer img")) el.dispatchEvent(new Event("error"));
}

async function mountBroken(mod: typeof import("../../src/stage/stage.js")) {
  // Module loading is real I/O, not fake time: load the lazy modules first so the engine's import() resolves at once.
  await Promise.all([import("../../src/stage/atlas.js"), import("../../src/stage/clips.js"), import("../../src/stage/effects.js")].map((p) => p.catch(() => null)));
  // No canvas context for the effects canvas; the engine's own canvases keep the harness double.
  const orig = HTMLCanvasElement.prototype.getContext;
  // @ts-expect-error test double
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...a: unknown[]) { return this.classList.contains("fx-layer") ? null : (orig as (...x: unknown[]) => unknown).apply(this, a); };
  const h = mod.mountStage(host(), brokenTale(), { skipGate: true, frightMode: "fulldark" });
  const errors: { code: string; message: string }[] = [];
  const beats: number[] = [];
  h.on("error", (e: { code: string; message: string }) => errors.push(e));
  h.on("beat", (e: { index: number }) => beats.push(e.index));
  await h.ready;
  document.dispatchEvent(new Event("pointerdown")); // the reader's first tap: the lazy plan (LIB-R8.1) holds clips until it
  await vi.advanceTimersByTimeAsync(50);
  breakAssets();
  await vi.advanceTimersByTimeAsync(50);
  return { h, errors, beats };
}

function stillReadable() {
  expect((document.getElementById("stage-art") as HTMLImageElement).getAttribute("src")).toBeTruthy();
  expect(document.getElementById("sub-boko")!.textContent!.trim().length).toBeGreaterThan(0);
  expect(document.querySelector(".atlas-creature, .clip-layer, canvas.fx-layer, img.layer-img")).toBeNull();
}

describe("a scene whose every animation asset is broken", () => {
  it("keeps the plate and the text, reports each failure as one image error, and never throws", async () => {
    const { h, errors, beats } = await mountBroken(await import("../../src/stage/stage.js"));
    stillReadable();
    expect(errors.every((e) => e.code === "image"), JSON.stringify(errors)).toBe(true);
    const msgs = errors.map((e) => e.message).join(" | ");
    for (const what of ["missing-fg.webp", "missing-atlas.webp", "effects", "missing.webm"]) expect(msgs).toContain(what);
    expect(errors).toHaveLength(4);
    h.goTo(1);
    await vi.advanceTimersByTimeAsync(50);
    expect(beats.at(-1)).toBe(1);
    expect(errors.some((e) => e.code === "unknown")).toBe(false);
    h.destroy();
  });

  it("a lazy module that fails to import is an image error too; the plate and the text stay", async () => {
    vi.resetModules();
    vi.doMock("../../src/stage/effects.js", () => { throw new Error("blocked"); });
    const { h, errors } = await mountBroken(await import("../../src/stage/stage.js"));
    stillReadable();
    expect(errors.some((e) => e.code === "image" && /effects module failed to load/.test(e.message))).toBe(true);
    expect(errors.some((e) => e.code === "unknown")).toBe(false);
    h.destroy();
  });
});
