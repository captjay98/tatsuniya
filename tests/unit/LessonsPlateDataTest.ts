import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

// Lessons learned, machine-checkable rules for shipped tale data and cutouts (docs/lessons.md, "enforced by").
// PL-9 alt and layers carried into the tale JSON; PL-3/PL-5 cutout inside its canvas, no green fringe;
// UI-3 every plate is labelled AI-assisted; SP-5 page labels come from each beat's own sourcePage.
// Exported so the mutation proof in docs/lessons.md can run the same checks on a broken tale.
type Layer = { role: string; src: string; id?: string };
type Scene = { id: string; src: string; alt?: string; layers?: Layer[]; aiAssisted?: boolean; artSize?: { w: number; h: number } };
type Beat = { n: number; sceneId: string; sourcePage?: string };
type Tale = { id: string; scenes: Record<string, Scene>; beats: Beat[]; source?: { pages?: string } };

const root = path.resolve(__dirname, "../..");
const pub = (p: string) => path.join(root, "public", p);
// public/demo/auta-dodo.json is the stage-harness mock (scenes have no src), so only the compiled tales are checked.
const taleFiles = readdirSync(pub("data/tales")).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => `data/tales/${f}`);
const load = (f: string): Tale => JSON.parse(readFileSync(pub(f), "utf8"));

// A scene is "creature-bearing" when a `<scene>-creature.*` file ships beside its plate.
export function plateFaults(tale: Tale, exists: (p: string) => boolean = (p) => existsSync(pub(p))): string[] {
  const out: string[] = [];
  for (const [key, s] of Object.entries(tale.scenes)) {
    const alt = (s.alt ?? "").trim();
    // A pending plate (no file, and the honest placeholder alt) is not a rendered plate: PL-9 applies to rendered plates only.
    // A file with a placeholder alt, or a real alt with no file, is still a fault.
    const pending = !!s.src && !exists(s.src) && /not yet made/i.test(alt) && (s.layers ?? []).length === 0;
    if (pending) continue;
    if (alt.length < 20 || /not yet made/i.test(alt)) out.push(`${key}: placeholder or empty alt "${alt}"`);
    if (!s.src || !exists(s.src)) out.push(`${key}: plate file missing (${s.src})`);
    if (s.aiAssisted !== true) out.push(`${key}: aiAssisted is not true (UI-3)`);
    const stem = s.src.replace(/\.[a-z0-9]+$/i, "");
    const creature = `${stem}-creature.avif`;
    if (exists(creature) && !(s.layers ?? []).some((l) => l.src === creature)) out.push(`${key}: ${creature} ships but the scene has no layer for it (PL-9)`);
    for (const l of s.layers ?? []) if (!exists(l.src)) out.push(`${key}: layer file missing (${l.src})`);
  }
  return out;
}

// SP-5: a beat's page label is its own `sourcePage` and names a scene that exists.
export function pageFaults(tale: Tale): string[] {
  const out: string[] = [];
  for (const b of tale.beats) {
    const page = "pp?\\. \\d+(?:[-–]\\d+)?";
    if (!b.sourcePage || !new RegExp(`^HA ${page} · EN ${page}$`).test(b.sourcePage)) out.push(`beat ${b.n}: sourcePage "${b.sourcePage}" is not "HA p. N · EN p. N" (a range is allowed when the beat crosses a page)`);
    // The tale-wide range ("EN pp. 408-410 · HA pp. 151-152") must never stand in for a beat's own page.
    const norm = (s: string) => s.split(" · ").map((x) => x.trim()).sort().join("|");
    if (b.sourcePage && tale.source?.pages && norm(b.sourcePage) === norm(tale.source.pages)) out.push(`beat ${b.n}: sourcePage is the whole tale range (SP-5)`);
    if (!tale.scenes[b.sceneId]) out.push(`beat ${b.n}: scene "${b.sceneId}" does not exist`);
  }
  return out;
}

describe("lessons: tale data", () => {
  for (const f of taleFiles) {
    const tale = load(f);
    it(`PL-9 / UI-3: ${f} scenes carry real alt, files and layers, and are labelled AI-assisted`, () => {
      expect(plateFaults(tale)).toEqual([]);
    });
    it(`SP-5: ${f} every beat names its own page and an existing scene`, () => {
      expect(pageFaults(tale)).toEqual([]);
    });
  }

  it("PL-9 mutation guard: the check really fails on the round-4 fault (alt placeholder, layers [])", () => {
    const t = load("data/tales/auta-dodo.json");
    t.scenes.lair!.alt = "Plate not yet made.";
    t.scenes.lair!.layers = [];
    const faults = plateFaults(t);
    expect(faults.some((x) => x.includes("lair: placeholder"))).toBe(true);
    expect(faults.some((x) => x.includes("lair-creature.avif ships"))).toBe(true);
  });

  it("SP-5 mutation guard: a beat with a tale-range page label is a fault", () => {
    const t = load("data/tales/auta-dodo.json");
    t.beats[0]!.sourcePage = "HA pp. 151-152 · EN pp. 408-410";
    expect(pageFaults(t).some((x) => x.includes("whole tale range"))).toBe(true);
  });
});

// PL-3 / PL-5 on the real cutout files: whole figure inside the canvas with margin, zero green-screen pixels.
export function cutoutStats(rgba: Uint8Array, w: number, h: number) {
  let minX = w, minY = h, maxX = -1, maxY = -1, green = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = rgba[i + 3]!;
      if (a <= 16) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (a > 128 && rgba[i + 1]! > 150 && rgba[i]! < 100 && rgba[i + 2]! < 100) green++;
    }
  }
  return { minX, minY, maxX, maxY, green };
}
export function cutoutFaults(s: ReturnType<typeof cutoutStats>, w: number, h: number): string[] {
  const out: string[] = [];
  const mx = Math.round(w * 0.02), my = Math.round(h * 0.02);
  if (s.maxX < 0) return ["cutout is empty"];
  if (s.minX < mx || s.minY < my || s.maxX > w - 1 - mx || s.maxY > h - 1 - my) out.push(`figure touches the canvas edge (bbox ${s.minX},${s.minY} to ${s.maxX},${s.maxY} in ${w}x${h})`);
  if (s.green > 0) out.push(`${s.green} green-fringe pixels`);
  return out;
}

describe("lessons: cutouts (PL-3, PL-5)", () => {
  const cutouts = taleFiles.flatMap((f) => {
    const t = load(f);
    return Object.values(t.scenes).flatMap((s) => (s.layers ?? []).map((l) => ({ tale: t.id, scene: s, layer: l })));
  });

  it("there is at least one cutout to check", () => expect(cutouts.length).toBeGreaterThan(0));

  for (const c of cutouts) {
    it(`${c.tale}/${c.layer.id ?? c.layer.src}: canvas equals the plate, figure inside it with margin, 0 green pixels`, async () => {
      const { data, info } = await sharp(pub(c.layer.src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      expect({ w: info.width, h: info.height }).toEqual(c.scene.artSize);
      const stats = cutoutStats(new Uint8Array(data), info.width, info.height);
      expect(cutoutFaults(stats, info.width, info.height)).toEqual([]);
    });
  }

  it("mutation guard: a cropped figure and a green fringe are both faults", () => {
    const w = 100, h = 100;
    const px = new Uint8Array(w * h * 4);
    const put = (x: number, y: number, r: number, g: number, b: number) => { const i = (y * w + x) * 4; px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255; };
    for (let y = 20; y < 100; y++) for (let x = 30; x < 60; x++) put(x, y, 40, 30, 20); // runs off the bottom
    put(40, 40, 0, 255, 0);
    const faults = cutoutFaults(cutoutStats(px, w, h), w, h);
    expect(faults.some((x) => x.includes("touches the canvas edge"))).toBe(true);
    expect(faults.some((x) => x.includes("green-fringe"))).toBe(true);
  });
});
