// IFACE 4.2 (IFACE-R4.2; IFACE-P9). The `iface:hotspot-position` block of docs/interfaces.md against the constants and
// formulas of src/stage/geometry.js (clampPin, coverCrop, plateToView) and the pin's CSS. Where the block and the code
// differ today, the difference is pinned as a named drift with its docs/spec-issues.md entry (IFACE 4.2).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { clampPin, coverCrop, plateToView } from "../../src/stage/geometry.js";
import * as stage from "../../src/stage/stage.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("hotspot-position") ?? "";
const ISSUES = read("docs/spec-issues.md");
const css = read("src/stage/reader.css");
const engine = read("src/stage/engine.js");

const view = { w: 360, h: 800 };
const safe = { minY: 68, maxY: 560 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
// The block's formula, written out from its text: halfW = ceil(pinW/2)+8, halfH = ceil(pinH/2)+4, minY = safe.minY+halfH,
// maxY = max(minY, safe.maxY-halfH), px = clamp(px, halfW, view.w-halfW), py = clamp(py, minY, maxY).
function fromBlock(px: number, py: number, pinW: number, pinH: number, v: { w: number; h: number }, s: { minY: number; maxY: number }) {
  const w = pinW || 180;
  const h = pinH || 38;
  const halfW = Math.ceil(w / 2) + 8;
  const halfH = Math.ceil(h / 2) + 4;
  const minY = s.minY + halfH;
  const maxY = Math.max(minY, s.maxY - halfH);
  return { px: clamp(px, halfW, v.w - halfW), py: clamp(py, minY, maxY) };
}

describe("iface:hotspot-position pin", () => {
  it("the block names the three functions, in order, and the module exports each", () => {
    const names = [...block.matchAll(/^(coverCrop|plateToView|clampPin)\(/gm)].map((m) => m[1]);
    expect(names).toEqual(["coverCrop", "plateToView", "clampPin"]);
    expect(typeof coverCrop).toBe("function");
    expect(typeof plateToView).toBe("function");
    expect(typeof clampPin).toBe("function");
    // the engine seam re-exports them (READ 1.1)
    expect(stage.clampPin).toBe(clampPin);
    expect(stage.coverCrop).toBe(coverCrop);
    expect(stage.plateToView).toBe(plateToView);
  });

  it("the block's constants are in the block: gutter 8, half-height pad 4, defaults 180 and 38", () => {
    expect(block).toMatch(/halfW = ceil\(pinW \/ 2\) \+ 8/);
    expect(block).toMatch(/halfH = ceil\(pinH \/ 2\) \+ 4/);
    expect(block).toMatch(/pinW defaults to 180 and pinH to 38/);
  });

  it("clampPin follows the block's formula on a grid of positions, sizes and views (width of at least 2*halfW)", () => {
    const pins: [number, number][] = [[180, 38], [0, 0], [120, 44], [200, 60], [64, 44]];
    for (const [pw, ph] of pins) {
      for (const v of [{ w: 360, h: 800 }, { w: 390, h: 844 }, { w: 1440, h: 900 }]) {
        for (const s of [{ minY: 68, maxY: 560 }, { minY: 68, maxY: 80 }]) {
          for (const px of [-500, 0, 8, 100, 180, 359, 400, 2000]) {
            for (const py of [-500, 0, 68, 300, 700, 5000]) {
              expect(clampPin(px, py, pw, ph, v, s), `${px},${py} pin ${pw}x${ph} view ${v.w}`).toEqual(fromBlock(px, py, pw, ph, v, s));
            }
          }
        }
      }
    }
  });

  it("post-condition: the pin's box keeps 8 px from the left and the right edge", () => {
    for (const [pw, ph] of [[180, 38], [0, 0], [120, 44]] as [number, number][]) {
      for (const px of [-1000, 0, 90, 180, 359, 1000]) {
        const r = clampPin(px, 300, pw, ph, view, safe);
        const w = pw || 180;
        expect(r.px - w / 2).toBeGreaterThanOrEqual(8 - 1); // ceil(w/2) can add 1 px for an odd width
        expect(r.px + w / 2).toBeLessThanOrEqual(view.w - 8 + 1);
      }
    }
  });

  it("coverCrop at zoom 1 and focus (0.5, 0.5) centres the plate and plateToView maps the plate centre to the view centre", () => {
    const plate = { w: 1376, h: 768 };
    const crop = coverCrop(plate, view, [0.5, 0.5], 1);
    const mid = plateToView({ x: 0.5, y: 0.5 }, crop, plate);
    expect(mid.px).toBeCloseTo(view.w / 2, 5);
    expect(mid.py).toBeCloseTo(view.h / 2, 5);
    expect(crop.scale).toBeGreaterThan(0);
  });

  it("coverCrop covers the viewport: the drawn plate is at least as large as the view on both axes, for each focus and zoom", () => {
    const plate = { w: 1376, h: 768 };
    for (const v of [{ w: 360, h: 800 }, { w: 1440, h: 900 }]) {
      for (const f of [[0, 0], [0.5, 0.5], [1, 1]] as [number, number][]) {
        for (const z of [1, 1.2]) {
          const c = coverCrop(plate, v, f, z);
          expect(plate.w * c.scale).toBeGreaterThanOrEqual(v.w);
          expect(plate.h * c.scale).toBeGreaterThanOrEqual(v.h);
        }
      }
    }
  });

  it("the pin is a .hotspot-pin button, centred by translate(-50%, -50%), at least 44 px tall (the block's Pin line)", () => {
    expect(block).toMatch(/Pin: <button class="hotspot-pin \[is-monster\]"> centred with transform: translate\(-50%, -50%\), min 44 px tall/);
    const rule = /\.hotspot-pin \{([^}]*)\}/.exec(css)?.[1] ?? "";
    expect(rule).toMatch(/transform: translate\(-50%, -50%\)/);
    expect(rule).toMatch(/min-block-size: 44px/);
    expect(engine).toMatch(/\.hotspot-pin/);
  });

  it("recompute on resize, orientation, scene change and font load: the engine calls positionHotspots from each", () => {
    expect(block).toMatch(/Recompute on: resize, orientation, scene change, font load/);
    expect(engine).toMatch(/track\(window, "resize"[\s\S]{0,120}positionHotspots\(\)/);
    expect(engine).toMatch(/track\(window, "orientationchange", \(\) => positionHotspots\(\)\)/);
    expect(engine).toMatch(/document\.fonts, "loadingdone", \(\) => positionHotspots\(\)/);
    expect(engine).toMatch(/els\.stageArt\.addEventListener\("load", \(\) => positionHotspots\(\)\)/);
    expect(engine.match(/positionHotspots\(\)/g)?.length ?? 0).toBeGreaterThanOrEqual(5);
  });

  it("the fallback plate size is 1376x768 (the block's closing note)", () => {
    expect(read("docs/interfaces.md")).toMatch(/Plates are 1376x768 in the mock/);
    expect(engine).toMatch(/artSize \|\| \{ w: 1376, h: 768 \}/);
  });

  it("a one-constant mutation of the block is seen: changing the gutter from 8 to 10 changes the formula", () => {
    const drifted = block.replace("ceil(pinW / 2) + 8", "ceil(pinW / 2) + 10");
    expect(drifted).not.toEqual(block);
    expect(drifted).not.toMatch(/halfW = ceil\(pinW \/ 2\) \+ 8/);
  });

  it("DRIFT 1 (pinned, docs/spec-issues.md IFACE 4.2): the block gives plateToView two parameters; the code takes a third, the plate size", () => {
    expect(block).toMatch(/^plateToView\(hotspot\{x,y\}, crop\) -> \{ px, py \}/m);
    expect(plateToView.length).toBe(3);
    expect(ISSUES).toMatch(/IFACE 4\.2[^\n]*plateToView[^\n]*plate size/);
  });

  it("on a view narrower than 2*halfW the block's clamp and the code's both settle on the left bound", () => {
    expect(block).toMatch(/px = clamp\(px, halfW, view\.w - halfW\)/);
    const narrow = { w: 150, h: 800 };
    expect(clampPin(500, 300, 180, 38, narrow, safe).px).toBe(Math.ceil(180 / 2) + 8);
    expect(fromBlock(500, 300, 180, 38, narrow, safe).px).toBe(Math.ceil(180 / 2) + 8);
  });
});
