// gizo-greedy-birds r1, visual review pass 3 (docs/evidence/visual/ui-gizo-greedy-birds-r1-verdict.md):
// F4 the Spider is cut at the left edge on phones in beats 3 and 4; F5 the Spider is lost (dark on dark leaves, or out of
// frame on phones) in beats 6 and 7; F6 the scene-3 wings cover about half the plate; F8 at 1440 the twig and rings of
// beats 8 to 10 sit under the caption shading; N3 the phone landing says "Modern Boko draft" twice.
// The figure boxes are measured on the shipped cutouts and plate with `magick ... -alpha extract -threshold 50% -trim`
// (art/briefs/gizo-greedy-birds.md, render log "r1 pass 3"); each is pinned to its file's sha256 so a new asset fails here
// until it is re-measured. The boxes go through the engine's own cover-crop geometry (src/stage/geometry.js).
import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { coverCrop, plateLift } from "../../src/stage/geometry.js";

type Box = [number, number, number, number]; // x, y, w, h in plate pixels (1376x768)
const PLATE = { w: 1376, h: 768 };
const ART = "public/art/gizo-greedy-birds/";
const tale = JSON.parse(readFileSync("public/data/tales/gizo-greedy-birds.json", "utf8"));
const beat = (n: number) => tale.beats[n - 1] as { artFocus: [number, number]; artZoom: number; sceneId: string };
const sha = (f: string) => createHash("sha256").update(readFileSync(ART + f)).digest("hex");

const PHONES = [{ w: 360, h: 800 }, { w: 390, h: 844 }];
const DESKTOP = { w: 1440, h: 900 };
// The HUD box starts near 0.56 of the view height (r1 capture, 1440 and phones); its gradient is transparent at the top and
// reaches 0.86 only 42 % of the way down (reader.css .stage-hud), so up to 0.62 a figure is under at most a light veil.
const CLEAR_BOTTOM = 0.62;
const HEADER = 48;

function inView(b: Box, n: number, v: { w: number; h: number }) {
  const out: string[] = [];
  for (const zoom of [beat(n).artZoom, 1]) {
    const c = coverCrop(PLATE, v, beat(n).artFocus, zoom);
    // On a portrait view the engine lifts the stage so the focus sits mid-band (applyPlateLift); the band is the clear
    // space between the header and the HUD, taken here as HEADER to 0.56 of the height (the HUD box top in the r1 capture).
    const lift = plateLift(PLATE, v, beat(n).artFocus, zoom, { top: HEADER, bottom: 0.56 * v.h });
    const x0 = c.offsetX + b[0] * c.scale, x1 = c.offsetX + (b[0] + b[2]) * c.scale;
    const y0 = c.offsetY + b[1] * c.scale - lift, y1 = c.offsetY + (b[1] + b[3]) * c.scale - lift;
    if (x0 < 0 || x1 > v.w) out.push(`beat ${n} ${v.w}x${v.h} zoom ${zoom}: x ${Math.round(x0)}-${Math.round(x1)}`);
    if (y0 < HEADER || y1 > CLEAR_BOTTOM * v.h) out.push(`beat ${n} ${v.w}x${v.h} zoom ${zoom}: y ${Math.round(y0)}-${Math.round(y1)}`);
  }
  return out;
}

// Measured boxes, each tied to the file it was measured on.
const SPIDER_S2: Box = [420, 338, 150, 93];
const SPIDER_S3: Box = [562, 241, 252, 163];
const SPIDER_S4: Box = [1100, 310, 144, 104];
// Measured on the 4 Dec 2026 MAI-Image-2.7 void plate, shifted up 66 px so the twig sits where the earlier one did. The box
// is the lit twig (`magick -threshold 35% -trim`: 83x32 at +650+417) and its inner ring (6%: from x 604); the outer rings
// are at about 4% brightness, black on screen, so they are not in the box.
const TWIG_S5: Box = [600, 413, 180, 45];
// Measured on public/art/gizo-greedy-birds/s5-creature.webp with `magick -alpha extract -trim` (d41-reader-r1 F6): 138x100 at +344+102.
const SPIDER_S5: Box = [344, 102, 138, 100];
const MEASURED: Record<string, string> = {
  "s2-creature.webp": "c6d869cf061a690e4f8a763c4c9b99bf47ece559eaf93765da845dd6ec18727e",
  "s3-creature.webp": "8749960e1706869406962b1cf1cc906758cff5a120ad0e88f82287fe3272013e",
  "s4-creature.webp": "3e73b34dab531de4527d9090782ded03ff6c8d91995e29cc22797377e439011f",
  "s5.webp": "85b2ae225906a84706f7ee6070d95cc3d3ffc94ce28bb1f8612a66a920f8d8af",
};

describe("gizo-greedy-birds r1 pass 3: the figures the beats name are in frame and clear of the text", () => {
  it("the measured boxes belong to the shipped files", () => {
    for (const [f, h] of Object.entries(MEASURED)) expect(sha(f), f).toBe(h);
  });
  it("F4: the Spider at his door is whole on phones and at 1440 in beats 2 to 4", () => {
    const bad = [2, 3, 4].flatMap((n) => [...PHONES, DESKTOP].flatMap((v) => inView(SPIDER_S2, n, v)));
    expect(bad).toEqual([]);
  });
  it("F5: the Spider in the tree is whole on phones and at 1440 in beats 6 and 7", () => {
    const bad = [6, 7].flatMap((n) => [...PHONES, DESKTOP].flatMap((v) => inView(SPIDER_S4, n, v)));
    expect(bad).toEqual([]);
  });
  it("F6: the winged Spider covers at most a fifth of the plate's width and is whole in beat 5", () => {
    expect(SPIDER_S3[2] / PLATE.w).toBeLessThanOrEqual(0.2);
    expect([...PHONES, DESKTOP].flatMap((v) => inView(SPIDER_S3, 5, v))).toEqual([]);
  });
  it("F8: the twig and its rings sit above the caption shading at 1440 and on phones in beats 8 and 10 (beat 9 frames the speaking Spider instead; d41-reader-r1 F6, conflict logged in docs/spec-issues.md)", () => {
    const bad = [8, 10].flatMap((n) => [...PHONES, DESKTOP].flatMap((v) => inView(TWIG_S5, n, v)));
    expect(bad).toEqual([]);
    expect([...PHONES, DESKTOP].flatMap((v) => inView(SPIDER_S5, 9, v))).toEqual([]);
    expect(inView(TWIG_S5, 9, DESKTOP)).toEqual([]);
  });
  it("the beats keep their scenes (s2 for 2-4, s3 for 5, s4 for 6-7, s5 for 8-9, s6 (s5's plate, no spider layer) for 10; d41-reader-r1 F6)", () => {
    expect([2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => beat(n).sceneId)).toEqual(["s2", "s2", "s2", "s3", "s4", "s4", "s5", "s5", "s6"]);
  });
});

describe("gizo-greedy-birds r1 pass 3 N3: the landing says Modern Boko draft once", () => {
  it("the status badge is printed only for a tale without a reader (the draft line under the title says it for the rest)", () => {
    const src = readFileSync("src/routes/tales/$slug/index.tsx", "utf8");
    expect(src).toMatch(/\{!t\.readHref && <li className="shelf-badge is-coming" data-status-badge>\{t\.status\}<\/li>\}/);
  });
});
