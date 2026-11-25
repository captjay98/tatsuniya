// CORP 6.2 (CORP-P17, CORP-P18): for any generated scene, an atlas outside 8 to 24 frames, a clip over clipMaxSeconds,
// or a flagged flash at 3 or more per second fails; a valid scene passes. Baby-witch scenes never carry an atlas or clip.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkAnimationAssets, checkBabyWitchAssets, checkFlashRates } from "../../scripts/lib/animation-assets.mjs";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "anim-prop-"));
fs.mkdirSync(path.join(root, "public/art/t"), { recursive: true });
for (const f of ["atlas.webp", "c.webm", "c.webp"]) fs.writeFileSync(path.join(root, "public/art/t", f), "x");
const pack = { clipMaxSeconds: 6 };

const tale = (frames: number, stillFrame: number, durationSec: number): any => ({
  slug: "t", fright: { interactive: null },
  scenes: { s1: {
    id: "s1",
    atlas: { src: "art/t/atlas.webp", frames, cols: 4, frameW: 1, frameH: 1, fps: 8, stillFrame, revealInLampOnly: true },
    clips: [{ src: "art/t/c.webm", poster: "art/t/c.webp", bytes: 1, durationSec, loop: true, maskedByLamp: true, beat: 1 }],
  } },
  beats: [{ n: 1, sceneId: "s1" }],
});

describe("animation assets", () => {
  it("passes exactly when frames are 8 to 24, stillFrame is inside, and the clip is within clipMaxSeconds", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 40 }), fc.integer({ min: -2, max: 40 }), fc.double({ min: 0.1, max: 12, noNaN: true }), (frames, still, dur) => {
      const ok = frames >= 8 && frames <= 24 && still >= 0 && still < frames && dur <= pack.clipMaxSeconds;
      expect(checkAnimationAssets(tale(frames, still, dur), { root, pack }).length === 0).toBe(ok);
    }), { numRuns: 300 });
  });

  it("a flagged flash passes exactly when its recorded rate is under 3 per second", () => {
    fc.assert(fc.property(fc.option(fc.double({ min: -2, max: 10, noNaN: true }), { nil: undefined }), (rate) => {
      const t = tale(8, 0, 2);
      t.scenes.s1.clips[0].flashes = true;
      if (rate !== undefined) t.scenes.s1.clips[0].flashRatePerSec = rate;
      expect(checkFlashRates(t).length === 0).toBe(rate !== undefined && rate >= 0 && rate < 3);
    }), { numRuns: 200 });
  });

  it("baby-witch-town fails with any atlas or clip and passes with none; other tales are not affected", () => {
    fc.assert(fc.property(fc.boolean(), fc.boolean(), (atlas, clip) => {
      const t: any = { slug: "baby-witch-town", scenes: { s1: { id: "s1" } } };
      if (atlas) t.scenes.s1.atlas = {};
      if (clip) t.scenes.s1.clips = [{}];
      expect(checkBabyWitchAssets(t).length).toBe((atlas ? 1 : 0) + (clip ? 1 : 0));
      expect(checkBabyWitchAssets({ ...t, slug: "auta-dodo" })).toEqual([]);
    }));
  });
});
