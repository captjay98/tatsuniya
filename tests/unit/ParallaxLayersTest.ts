// @vitest-environment jsdom
// READ 8.1 (READ-R18.1, READ-R18.7, READ-P31): parallax `layers[]` come from the tale pack. Each plane's depth is the
// scene's own `depth`, the planes drift with the lamp, and they freeze under Reduced Motion and Gentle (and, P32, for
// every baby-witch-town scene). An extra image layer that fails to load leaves the still plate and an `image` error event.
import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { planeDepths, layersFrozen, parallaxOffset, PLANE_FOR_ROLE } from "../../src/stage/layers.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => {
  vi.useFakeTimers();
  installBrowserStubs();
  localStorage.clear();
  // jsdom has no layout: give the stage a phone-sized box so a pointer move maps to a lamp position.
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return { x: 0, y: 0, left: 0, top: 0, right: 360, bottom: 800, width: 360, height: 800, toJSON() {} } as DOMRect;
  });
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const css = (p: string) => document.documentElement.style.getPropertyValue(p);
const plane = (id: string) => document.getElementById(id)!;
const moveTo = (x: number, y: number) =>
  document.getElementById("stage-viewport")!.dispatchEvent(new MouseEvent("pointermove", { clientX: x, clientY: y, bubbles: true }));

async function mount(tale = demoTale(), settings: Record<string, unknown> = {}) {
  const h = mountStage(host(), tale, { skipGate: true, frightMode: "night", ...settings });
  const errors: { code: string }[] = [];
  h.on("error", (e: { code: string }) => errors.push(e));
  await h.ready;
  await vi.advanceTimersByTimeAsync(0);
  return { h, errors };
}

describe("layers.js (pure)", () => {
  it("maps roles to the three planes", () => {
    expect(PLANE_FOR_ROLE).toEqual({ bg: "plane-bg", mid: "plane-mid", "mid-threat": "plane-mid", fg: "plane-fg" });
  });

  it("takes each plane's depth from the first layer of its role, with the mock's depths as the fallback", () => {
    expect(planeDepths([{ role: "bg", depth: 0.5 }, { role: "fg", depth: 2 }])).toEqual({ "plane-bg": 0.5, "plane-mid": 0.75, "plane-fg": 2 });
    expect(planeDepths([])).toEqual({ "plane-bg": 0.35, "plane-mid": 0.75, "plane-fg": 1.25 });
    expect(planeDepths(undefined)).toEqual({ "plane-bg": 0.35, "plane-mid": 0.75, "plane-fg": 1.25 });
    // A broken depth is ignored, never NaN in a transform.
    expect(planeDepths([{ role: "mid", depth: Number.NaN }, { role: "mid-threat", depth: 0.9 }])["plane-mid"]).toBe(0.9);
  });

  it("freezes under Reduced Motion, in Gentle and for baby-witch-town, and nowhere else", () => {
    expect(layersFrozen({ reducedMotion: true, fright: "fulldark", taleId: "auta-dodo" })).toBe(true);
    expect(layersFrozen({ reducedMotion: false, fright: "gentle", taleId: "auta-dodo" })).toBe(true);
    expect(layersFrozen({ reducedMotion: false, fright: "nightmare", taleId: "baby-witch-town" })).toBe(true);
    for (const fright of ["night", "fulldark", "nightmare"]) expect(layersFrozen({ reducedMotion: false, fright, taleId: "auta-dodo" })).toBe(false);
  });

  it("gives a zero offset when frozen and a bounded one otherwise", () => {
    expect(parallaxOffset(0, 1, true)).toEqual({ px: 0, py: 0 });
    for (const [x, y] of [[0, 0], [1, 1], [0.5, 0.5], [0.2, 0.9]] as const) {
      const o = parallaxOffset(x, y, false);
      expect(Math.abs(o.px)).toBeLessThanOrEqual(9);
      expect(Math.abs(o.py)).toBeLessThanOrEqual(6);
    }
    expect(parallaxOffset(0, 0, false)).toEqual({ px: 9, py: 6 });
  });
});

describe("the engine applies layers[]", () => {
  it("sets each plane's depth from the scene's layers", async () => {
    const tale = demoTale();
    tale.scenes.courtyard.layers = [{ role: "bg", src: tale.scenes.courtyard.src, depth: 0.5 }, { role: "mid", id: "svg-courtyard-mid", depth: 0.6 }, { role: "fg", id: "plane-fg", depth: 1.4 }];
    const { h } = await mount(tale);
    expect(plane("plane-bg").style.getPropertyValue("--layer-depth")).toBe("0.5");
    expect(plane("plane-mid").style.getPropertyValue("--layer-depth")).toBe("0.6");
    expect(plane("plane-fg").style.getPropertyValue("--layer-depth")).toBe("1.4");
    h.destroy();
  });

  it("drifts with the lamp at Night", async () => {
    const { h } = await mount();
    moveTo(0, 0);
    expect(css("--px")).toBe("9.00px");
    expect(css("--py")).toBe("6.00px");
    h.destroy();
  });

  it("freezes in Gentle: a lamp move leaves the planes still", async () => {
    const { h } = await mount(demoTale(), { frightMode: "gentle" });
    moveTo(0, 0);
    expect(css("--px")).toBe("0px");
    expect(css("--py")).toBe("0px");
    h.destroy();
  });

  it("freezes when the reader switches to Gentle after the planes have drifted", async () => {
    const { h } = await mount();
    moveTo(0, 0);
    expect(css("--px")).toBe("9.00px");
    h.setSettings({ frightMode: "gentle" });
    expect(css("--px")).toBe("0px");
    moveTo(360, 800);
    expect(css("--px")).toBe("0px");
    h.destroy();
  });

  it("freezes under Reduced Motion", async () => {
    const { h } = await mount(demoTale(), { reducedMotion: true });
    moveTo(0, 0);
    expect(css("--px")).toBe("0px");
    h.destroy();
  });

  it("adds an image layer to its plane, and a failed one leaves the plate and an image error", async () => {
    const tale = demoTale();
    tale.scenes.courtyard.layers = [...tale.scenes.courtyard.layers, { role: "mid", src: "./art/missing-mid.webp", depth: 0.8 }];
    const { h, errors } = await mount(tale);
    const img = plane("plane-mid").querySelector<HTMLImageElement>("img[data-layer]");
    expect(img).not.toBeNull();
    expect(img!.getAttribute("alt")).toBe("");
    expect(img!.getAttribute("aria-hidden")).toBe("true");
    expect(img!.getAttribute("src")).toContain("missing-mid.webp");
    img!.dispatchEvent(new Event("error"));
    expect(plane("plane-mid").querySelector("img[data-layer]")).toBeNull();
    expect(errors.map((e) => e.code)).toContain("image");
    expect(document.getElementById("stage-art")).not.toBeNull();
    h.destroy();
  });

  it("does not add the scene plate twice (the bg layer that is the plate itself)", async () => {
    const { h } = await mount();
    expect(plane("plane-bg").querySelectorAll("img[data-layer]").length).toBe(0);
    h.destroy();
  });

  it("removes a scene's image layers when the scene changes", async () => {
    const tale = demoTale();
    tale.scenes.courtyard.layers = [...tale.scenes.courtyard.layers, { role: "mid", src: "./art/extra-mid.webp", depth: 0.8 }];
    const { h } = await mount(tale);
    expect(plane("plane-mid").querySelectorAll("img[data-layer]").length).toBe(1);
    const other = tale.beats.findIndex((b: { sceneId: string }) => b.sceneId !== "courtyard");
    expect(other).toBeGreaterThan(0);
    h.goTo(other);
    await vi.advanceTimersByTimeAsync(400);
    expect(plane("plane-mid").querySelectorAll("img[data-layer]").length).toBe(0);
    h.destroy();
  });
});

describe("the stage CSS reads the depth", () => {
  const sheet = fs.readFileSync(path.resolve(__dirname, "../../src/stage/reader.css"), "utf8");
  it("uses --layer-depth for the bg, mid and fg planes instead of fixed numbers", () => {
    for (const sel of [".plane-bg", ".plane-mid", ".plane-fg"]) {
      const rule = sheet.match(new RegExp(`\\n\\${sel} \\{[^}]*\\}`))?.[0] ?? "";
      expect(rule, sel).toMatch(/var\(--px\) \* var\(--layer-depth/);
    }
  });
});
