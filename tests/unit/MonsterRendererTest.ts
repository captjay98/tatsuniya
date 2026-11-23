// @vitest-environment jsdom
// FRIGHT 2.5. Property FRIGHT-P15. Requirement FRIGHT-R6.5 (and READ-R18 atlas path).
// The 2.5D cutout renderer: Canvas 2D only, no WebGL, no getImageData, lit with `source-atop`, at most 5 KB gzipped,
// one WebP sprite or an 8 to 24 frame atlas, and a still under reduced motion.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { describe, expect, it } from "vitest";
import { createMonster25D } from "../../src/stage/monster-25d.js";

const root = path.resolve(__dirname, "../..");
const FILE = path.join(root, "src/stage/monster-25d.js");

type Log = { fn: string; args: unknown[] }[];
function fakeCanvas(w = 640, h = 360, shared?: Log) {
  const log: Log = shared ?? [];
  const props: Record<string, unknown> = {};
  const ctx = new Proxy({}, {
    get: (_t, k: string) => {
      if (k in props) return props[k];
      return (...args: unknown[]) => {
        log.push({ fn: k, args });
        if (k === "createRadialGradient" || k === "createLinearGradient") return { addColorStop() {} };
        return undefined;
      };
    },
    set: (_t, k: string, v) => { props[k] = v; if (k === "globalCompositeOperation") log.push({ fn: `op=${v}`, args: [] }); return true; },
  });
  const canvas = document.createElement("canvas");
  canvas.getContext = ((kind: string) => { log.push({ fn: `getContext:${kind}`, args: [] }); return kind === "2d" ? ctx : null; }) as never;
  canvas.getBoundingClientRect = (() => ({ width: w, height: h, left: 0, top: 0, right: w, bottom: h, x: 0, y: 0, toJSON() {} })) as never;
  return { canvas, log };
}

class FakeImage {
  naturalWidth = 520; naturalHeight = 609; decoding = ""; onload: (() => void) | null = null; onerror: (() => void) | null = null;
  set src(v: string) { (FakeImage.srcs as string[]).push(v); queueMicrotask(() => this.onload?.()); }
  static srcs: string[] = [];
}

const STATE = { lx: 0.5, ly: 0.4, creep: 0.3, fright: "fulldark", reducedMotion: false };
const mk = (extra: Record<string, unknown> = {}) => {
  const f = fakeCanvas();
  FakeImage.srcs = [];
  const m = createMonster25D(f.canvas, { src: "./art/dodo-cutout.webp", ImageCtor: FakeImage, makeCanvas: () => fakeCanvas(64, 64, f.log).canvas, ...extra })!;
  return { ...f, m };
};

describe("FRIGHT-P15 the cutout renderer is light and Canvas 2D only", () => {
  it("is at most 5 KB gzipped", () => {
    const gz = zlib.gzipSync(fs.readFileSync(FILE)).length;
    expect(gz).toBeLessThanOrEqual(5 * 1024);
  });

  it("never mentions WebGL or getImageData in its source", () => {
    const src = fs.readFileSync(FILE, "utf8");
    expect(src).not.toMatch(/webgl|getImageData|experimental-webgl/i);
  });

  it("asks only for a 2d context", async () => {
    const { log, m } = mk();
    await Promise.resolve();
    m.render(STATE, 0.016, 1);
    const kinds = log.filter((l) => l.fn.startsWith("getContext")).map((l) => l.fn);
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.every((k) => k === "getContext:2d")).toBe(true);
  });

  it("returns null when there is no canvas or no 2d context", () => {
    expect(createMonster25D(null as never, {})).toBeNull();
    const c = document.createElement("canvas");
    c.getContext = (() => null) as never;
    expect(createMonster25D(c, {})).toBeNull();
  });

  it("lights the sprite with source-atop and requests the one sprite, same origin", async () => {
    const { log, m } = mk();
    await Promise.resolve();
    expect(m.isSpriteLoaded()).toBe(true);
    m.render(STATE, 0.016, 1);
    expect(log.some((l) => l.fn === "op=source-atop")).toBe(true);
    expect(FakeImage.srcs).toEqual(["./art/dodo-cutout.webp"]);
  });

  it("draws a plain soot silhouette until the sprite has decoded", () => {
    const { log, m } = mk();
    m.render(STATE, 0.016, 1);
    expect(m.isSpriteLoaded()).toBe(false);
    expect(log.some((l) => l.fn === "ellipse")).toBe(true);
  });

  it("refuses an off-origin sprite", () => {
    const { m } = mk({ src: "https://example.com/x.webp" });
    expect(m.isSpriteLoaded()).toBe(false);
    expect(FakeImage.srcs).toEqual([]);
  });

  it("under reduced motion the pose is fixed: the same draw at two different times", async () => {
    const a = mk(); await Promise.resolve();
    const b = mk(); await Promise.resolve();
    a.m.render({ ...STATE, reducedMotion: true }, 0.016, 1);
    b.m.render({ ...STATE, reducedMotion: true }, 0.016, 7.3);
    const pick = (l: Log) => JSON.stringify(l.filter((x) => x.fn === "translate" || x.fn === "rotate").map((x) => x.args));
    expect(pick(a.log)).toBe(pick(b.log));
  });

  it("in Gentle the pose is fixed too and the eyes do not pulse (review SF-3, FRIGHT-R5.1)", async () => {
    const a = mk(); await Promise.resolve();
    const b = mk(); await Promise.resolve();
    a.m.render({ ...STATE, fright: "gentle" }, 0.016, 1);
    b.m.render({ ...STATE, fright: "gentle" }, 0.016, 7.3);
    const pick = (l: Log) => JSON.stringify(l.filter((x) => x.fn === "translate" || x.fn === "rotate" || x.fn === "createRadialGradient").map((x) => x.args));
    expect(pick(a.log)).toBe(pick(b.log));
  });

  it("with an atlas it draws one frame of the sheet, the still frame when frozen, and a frame count of 8 to 24 only", async () => {
    const atlas = { src: "./art/dodo-atlas.webp", frames: 8, cols: 4, frameW: 100, frameH: 120, fps: 4, stillFrame: 2, revealInLampOnly: true };
    const { log, m } = mk({ atlas });
    await Promise.resolve();
    m.render({ ...STATE, reducedMotion: true }, 0.016, 5);
    const draws = log.filter((l) => l.fn === "drawImage" && l.args.length === 9);
    expect(draws.length).toBeGreaterThan(0);
    // the still frame (index 2) is at column 2, row 0: sx 200, sy 0
    expect(draws[0]!.args.slice(1, 5)).toEqual([200, 0, 100, 120]);
    const bad = createMonster25D(fakeCanvas().canvas, { atlas: { ...atlas, frames: 30 }, ImageCtor: FakeImage });
    expect(bad === null || bad.isSpriteLoaded() === false).toBe(true);
  });

  it("has no animation loop of its own: it draws only when asked", () => {
    const src = fs.readFileSync(FILE, "utf8");
    expect(src).not.toMatch(/requestAnimationFrame|setInterval/);
  });
});
