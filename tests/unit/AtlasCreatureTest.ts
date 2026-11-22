// @vitest-environment jsdom
// READ 8.2 (READ-R18.2, READ-R18.7, READ-R18.8; READ-P31, READ-P32): a scene's creature atlas (8 to 24 frames) plays
// only inside the lamp aperture and shows its still frame under Reduced Motion, in Gentle and in baby-witch-town.
// A bad or missing atlas leaves the still plate and an `image` error event. The module is lazy (READ-R18.6).
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { mountStage } from "../../src/stage/stage.js";
import { atlasValid, atlasFrame, framePos, frameTransform } from "../../src/stage/atlas.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const ATLAS = { src: "./art/dodo-atlas.webp", frames: 12, cols: 4, frameW: 200, frameH: 300, fps: 8, stillFrame: 3, revealInLampOnly: true as const };

function taleWithAtlas(atlas: Record<string, unknown> = ATLAS, id?: string) {
  const t = demoTale();
  t.scenes.courtyard.atlas = atlas;
  if (id) t.id = id;
  return t;
}

async function mount(tale: ReturnType<typeof demoTale>, settings: Record<string, unknown> = {}) {
  const h = mountStage(host(), tale, { skipGate: true, frightMode: "night", ...settings });
  const errors: { code: string }[] = [];
  h.on("error", (e: { code: string }) => errors.push(e));
  await h.ready;
  await vi.advanceTimersByTimeAsync(50); // the lazy atlas module loads
  return { h, errors };
}

const sheet = () => document.querySelector<HTMLImageElement>(".atlas-creature img.atlas-sheet");
const stillTransform = frameTransform(ATLAS.stillFrame, ATLAS);

describe("atlas.js (pure)", () => {
  it("accepts only 8 to 24 frames, a still frame in range and a lamp-only reveal", () => {
    expect(atlasValid(ATLAS)).toBe(true);
    expect(atlasValid({ ...ATLAS, frames: 8, stillFrame: 0 })).toBe(true);
    expect(atlasValid({ ...ATLAS, frames: 24, cols: 6 })).toBe(true);
    expect(atlasValid({ ...ATLAS, frames: 7, stillFrame: 0 })).toBe(false);
    expect(atlasValid({ ...ATLAS, frames: 25 })).toBe(false);
    expect(atlasValid({ ...ATLAS, stillFrame: 12 })).toBe(false);
    expect(atlasValid({ ...ATLAS, stillFrame: -1 })).toBe(false);
    expect(atlasValid({ ...ATLAS, revealInLampOnly: false })).toBe(false);
    expect(atlasValid({ ...ATLAS, fps: 0 })).toBe(false);
    expect(atlasValid({ ...ATLAS, cols: 0 })).toBe(false);
    expect(atlasValid({ ...ATLAS, src: "" })).toBe(false);
    expect(atlasValid(undefined)).toBe(false);
  });

  it("steps at fps and wraps; frozen always shows the still frame", () => {
    expect(atlasFrame(0, ATLAS, false)).toBe(0);
    expect(atlasFrame(1 / 8, ATLAS, false)).toBe(1);
    expect(atlasFrame(12 / 8, ATLAS, false)).toBe(0);
    fc.assert(fc.property(fc.double({ min: 0, max: 1e6, noNaN: true }), (t) => {
      const f = atlasFrame(t, ATLAS, false);
      return Number.isInteger(f) && f >= 0 && f < ATLAS.frames && atlasFrame(t, ATLAS, true) === ATLAS.stillFrame;
    }));
    expect(atlasFrame(Number.NaN, ATLAS, false)).toBe(0);
  });

  it("finds a frame's cell in the grid", () => {
    expect(framePos(0, ATLAS)).toEqual({ x: 0, y: 0 });
    expect(framePos(5, ATLAS)).toEqual({ x: 200, y: 300 });
    expect(framePos(11, ATLAS)).toEqual({ x: 600, y: 600 });
    // 4 columns, 3 rows: frame 5 is column 1, row 1.
    expect(frameTransform(0, ATLAS)).toBe("translate(0%, 0%)");
    expect(frameTransform(5, ATLAS)).toBe("translate(-25%, -33.3333%)");
    expect(frameTransform(11, ATLAS)).toBe("translate(-75%, -66.6667%)");
  });
});

describe("the engine shows the creature", () => {
  it("puts the creature in the mid plane, decorative, and animates it at Night", async () => {
    const { h } = await mount(taleWithAtlas());
    const box = document.querySelector<HTMLElement>(".atlas-creature")!;
    expect(box).not.toBeNull();
    expect(box.getAttribute("aria-hidden")).toBe("true");
    expect(sheet()!.getAttribute("alt")).toBe("");
    expect(sheet()!.getAttribute("src")).toBe("/art/dodo-atlas.webp");
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) { seen.add(sheet()!.style.transform); await vi.advanceTimersByTimeAsync(125); }
    expect(seen.size).toBeGreaterThan(1);
    h.destroy();
  });

  // SF-1: the lamp mask must sit on a layer the camera does not move; only an inner mover follows the camera.
  it("masks on a static wrapper outside #plane-mid, and moves the creature with the camera inside it", async () => {
    const { h } = await mount(taleWithAtlas());
    const box = document.querySelector<HTMLElement>(".atlas-creature")!;
    expect(box.closest("#plane-mid")).toBeNull();
    expect(box.classList.contains("plane-mid")).toBe(false);
    const mover = box.querySelector<HTMLElement>(".atlas-mover")!;
    expect(mover.classList.contains("plane-mid")).toBe(true);
    expect(mover.contains(sheet())).toBe(true);
    h.destroy();
  });

  // SF-2: nothing redraws while frozen; a lift of the freeze is still noticed.
  it("does not rewrite the frame every tick while frozen, and resumes when the freeze lifts", async () => {
    const { h } = await mount(taleWithAtlas(), { reducedMotion: true });
    const s = sheet()!;
    let writes = 0;
    const style = s.style;
    let v = style.transform;
    Object.defineProperty(style, "transform", { configurable: true, get: () => v, set: (x: string) => { writes += 1; v = x; } });
    await vi.advanceTimersByTimeAsync(2000);
    expect(writes).toBe(0);
    // SF-C: lift the freeze; the creature moves again within a poll.
    h.setSettings({ reducedMotion: false });
    h.setSettings({ frightMode: "night" }); // Reduced Motion had forced Gentle (D16); the level is chosen after it lifts
    await vi.advanceTimersByTimeAsync(1200);
    expect([document.documentElement.dataset.reducedMotion, document.documentElement.dataset.fright]).toEqual(["false", "night"]);
    expect(writes).toBeGreaterThan(0);
    h.destroy();
  });

  // SF-B: the mover sits outside #plane-mid, so it carries the scene's mid depth itself.
  it("gives the mover the scene's mid-plane depth, not the 0.75 fallback", async () => {
    const t = taleWithAtlas();
    t.scenes.courtyard.layers = [{ role: "mid", id: "svg-courtyard-mid", depth: 0.6 }];
    const { h } = await mount(t);
    const mover = document.querySelector<HTMLElement>(".atlas-mover")!;
    expect(mover.style.getPropertyValue("--layer-depth")).toBe("0.6");
    expect(document.getElementById("plane-mid")!.style.getPropertyValue("--layer-depth")).toBe("0.6");
    h.destroy();
  });

  for (const [name, tale, settings] of [
    ["Gentle", () => taleWithAtlas(), { frightMode: "gentle" }],
    ["Reduced Motion", () => taleWithAtlas(), { reducedMotion: true }],
    ["baby-witch-town (P32)", () => taleWithAtlas(ATLAS, "baby-witch-town"), { frightMode: "fulldark" }],
  ] as const) {
    it(`shows only the still frame in ${name}`, async () => {
      const { h } = await mount(tale(), settings);
      for (let i = 0; i < 6; i++) { expect(sheet()!.style.transform).toBe(stillTransform); await vi.advanceTimersByTimeAsync(125); }
      h.destroy();
    });
  }

  it("stops on the still frame when the reader switches to Gentle mid-tale", async () => {
    const { h } = await mount(taleWithAtlas());
    h.setSettings({ frightMode: "gentle" });
    await vi.advanceTimersByTimeAsync(125);
    for (let i = 0; i < 4; i++) { expect(sheet()!.style.transform).toBe(stillTransform); await vi.advanceTimersByTimeAsync(125); }
    h.destroy();
  });

  it("refuses an atlas outside 8 to 24 frames: no creature, the plate stays, an image error", async () => {
    const { h, errors } = await mount(taleWithAtlas({ ...ATLAS, frames: 30 }));
    expect(document.querySelector(".atlas-creature")).toBeNull();
    expect(document.getElementById("stage-art")).not.toBeNull();
    expect(errors.map((e) => e.code)).toContain("image");
    h.destroy();
  });

  it("drops a creature whose atlas fails to load, with an image error, never an exception", async () => {
    const { h, errors } = await mount(taleWithAtlas());
    sheet()!.dispatchEvent(new Event("error"));
    expect(document.querySelector(".atlas-creature")).toBeNull();
    expect(errors.map((e) => e.code)).toContain("image");
    await vi.advanceTimersByTimeAsync(500); // the frame timer is gone too
    h.destroy();
  });

  it("removes the creature when the scene changes and on destroy, and stops its timer", async () => {
    const tale = taleWithAtlas();
    const { h } = await mount(tale);
    expect(document.querySelector(".atlas-creature")).not.toBeNull();
    const other = tale.beats.findIndex((b: { sceneId: string }) => b.sceneId !== "courtyard");
    h.goTo(other);
    await vi.advanceTimersByTimeAsync(400);
    expect(document.querySelector(".atlas-creature")).toBeNull();
    h.goTo(0);
    await vi.advanceTimersByTimeAsync(400);
    expect(document.querySelector(".atlas-creature")).not.toBeNull();
    h.destroy();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("adds nothing for a scene without an atlas", async () => {
    const { h, errors } = await mount(demoTale());
    expect(document.querySelector(".atlas-creature")).toBeNull();
    expect(errors).toEqual([]);
    h.destroy();
  });
});

describe("the creature is revealed only inside the lamp aperture", () => {
  const css = fs.readFileSync(path.resolve(__dirname, "../../src/stage/reader.css"), "utf8");
  const rule = css.match(/\n\.atlas-creature \{[^}]*\}/)?.[0] ?? "";
  it("is masked by a radial gradient centred on the lamp, opaque inside --lamp-inner and clear beyond it", () => {
    for (const prop of ["mask-image", "-webkit-mask-image"]) {
      expect(rule, prop).toMatch(new RegExp(`${prop}:\\s*radial-gradient\\(\\s*circle at var\\(--lamp-x\\) var\\(--lamp-y\\)`));
    }
    expect(rule).toMatch(/var\(--lamp-inner\)/);
    expect(rule).toMatch(/transparent/);
    expect(rule).toMatch(/pointer-events:\s*none/);
  });
  it("is loaded lazily, outside the reader's main module graph", () => {
    const engine = fs.readFileSync(path.resolve(__dirname, "../../src/stage/engine.js"), "utf8");
    expect(engine).not.toMatch(/^import[^\n]*["']\.\/atlas\.js["']/m);
    expect(engine).toMatch(/import\(\s*["']\.\/atlas\.js["']\s*\)/);
  });
});
