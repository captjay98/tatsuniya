import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// auta-dodo reader review round 4: F1 (cutouts wired, PL-9), F2 (notice overlaps text on phones), F3 (artFocus per beat, PL-6),
// F6 (Show text button shown while the text is on screen).
const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
const phone = readFileSync("src/stage/reader-phone.css", "utf8");

describe("reader review round 4", () => {
  it("F1: no scene keeps the placeholder alt text, and lair and dawn carry their creature cutout layer", () => {
    for (const s of Object.values<any>(tale.scenes)) expect(s.alt).not.toMatch(/Plate not yet made/);
    const lair = tale.scenes.lair.layers.find((l: any) => l.role === "mid-threat");
    const dawn = tale.scenes.dawn.layers.find((l: any) => l.role === "mid-threat");
    expect(lair?.src).toBe("art/auta-dodo/lair-creature.avif");
    expect(dawn?.src).toBe("art/auta-dodo/dawn-creature.avif");
    for (const id of ["town", "compound", "court"]) expect(tale.scenes[id].layers.some((l: any) => l.src)).toBe(false);
  });

  it("N2: the legacy ember-eyed threat plane is not drawn once the tale ships its own creature cutouts", async () => {
    const { hasThreatCutout } = await import("../../src/stage/layers.js");
    expect(hasThreatCutout(tale)).toBe(true);
    expect(hasThreatCutout({ scenes: { a: { layers: [{ role: "mid", src: "x.avif" }] } } })).toBe(false);
    expect(hasThreatCutout({ scenes: {} })).toBe(false);
    expect(hasThreatCutout(undefined)).toBe(false);
    const engine = readFileSync("src/stage/engine.js", "utf8");
    expect(engine).toMatch(/dataset\.cutout\s*=\s*String\(hasThreatCutout\(state\.tale\)\)/);
    const css = readFileSync("src/stage/reader.css", "utf8");
    expect(css).toMatch(/\.dodo-threat-plane\[data-cutout="true"\] \.dodo-eye[^{]*\{[^}]*display:\s*none/);
  });

  it("N1: the creature cutout is dimmed, and in Night and darker it shows only inside the lamp", () => {
    const css = readFileSync("src/stage/reader.css", "utf8");
    const base = css.match(/\.layer-img\[data-layer="mid-threat"\]\s*\{([^}]*)\}/);
    expect(base, "base rule").toBeTruthy();
    expect(base![1]).toMatch(/filter:[^;]*brightness\(0?\.[3-6]/);
    const dark = css.match(/html\[data-fright="night"\] \.layer-img\[data-layer="mid-threat"\][^{]*\{([^}]*)\}/);
    expect(dark, "night rule").toBeTruthy();
    expect(dark![1]).toMatch(/mask-image:\s*radial-gradient\(circle at var\(--lamp-x\) var\(--lamp-y\)/);
  });

  it("N5: the lamp mask is for the lair cutout only; the dead Dodo in the lit dawn plate is never masked away", () => {
    const css = readFileSync("src/stage/reader.css", "utf8");
    const layers = readFileSync("src/stage/layers.js", "utf8");
    expect(layers).toMatch(/dataset\.layerId\s*=\s*l\.id/);
    const dark = css.match(/html\[data-fright="night"\] \.layer-img\[data-layer="mid-threat"\]([^{]*)\{/);
    expect(dark, "night rule").toBeTruthy();
    expect(css).toMatch(/\.layer-img\[data-layer="mid-threat"\]\[data-layer-id="dodo-lair"\]/);
    expect(css).not.toMatch(/html\[data-fright="(night|fulldark|nightmare)"\] \.layer-img\[data-layer="mid-threat"\]\s*[,{]/);
    expect(tale.scenes.dawn.layers.find((l: any) => l.role === "mid-threat").id).toBe("dodo-dawn");
    expect(tale.scenes.lair.layers.find((l: any) => l.role === "mid-threat").id).toBe("dodo-lair");
  });

  it("N4: in Listening and Immersive the phone caption stack leaves the plate at least half the screen, tools stay on one row", () => {
    expect(phone).toMatch(/html\[data-density="listening"\] \.caption-stack[^{]*\{[^}]*max-height:\s*calc\(50dvh - 2[3-9]\d+px\)/);
    expect(phone).toMatch(/html\[data-stones="true"\]\[data-density="listening"\] \.caption-stack[^{]*\{[^}]*max-height:\s*calc\(50dvh - 2[8-9]\d+px\)/);
    expect(phone).toMatch(/\.caption-tools\s*\{[^}]*flex-wrap:\s*nowrap/);
  });

  it("N3: the dawn cutout is a dark warm figure, not teal", async () => {
    const { execFileSync } = await import("node:child_process");
    const out = execFileSync("magick", ["public/art/auta-dodo/dawn-creature.webp", "-alpha", "on", "-background", "none", "-channel", "A", "-threshold", "50%", "+channel", "-format", "%[fx:mean.r*255] %[fx:mean.b*255]", "info:"], { encoding: "utf8" }).trim().split(" ").map(Number);
    const [r, b] = out as [number, number];
    expect(r).toBeGreaterThanOrEqual(b); // warm, not blue-teal
    expect(r).toBeLessThan(60);
  });

  it("R4-4: Seven Stones stays on its beat at Gentle, with no timer, and Skip to story is always there", () => {
    const engine = readFileSync("src/stage/engine.js", "utf8");
    const fn = engine.slice(engine.indexOf("function renderStones"), engine.indexOf("function renderBeat"));
    expect(fn).toMatch(/state\.beatIdx === interactiveBeat\(state\.tale\)/);
    expect(fn).not.toMatch(/gentle|fright|reducedMotion/); // no level hides it
    expect(fn).toMatch(/btnSkipStones\.hidden = false/);
    for (const f of ["stones-bar.js", "stones.js"]) expect(readFileSync(`src/stage/${f}`, "utf8")).not.toMatch(/setTimeout|setInterval|requestAnimationFrame/);
    expect(tale.fright.interactive).toBe("seven-stones");
    expect(tale.beats[7].interactive).toBe("seven-stones"); // beat 8
    expect(readFileSync("src/stage/stage.html", "utf8")).toMatch(/id="btn-skip-stones" class="stone-skip-btn"/);
    expect(readFileSync("src/stage/reader-phone.css", "utf8") + readFileSync("src/stage/reader.css", "utf8")).toMatch(/stone-skip-btn[^{]*\{[^}]*(min-height|min-block-size):\s*44px/);
  });

  it("F2: on phones the content notice is in the flow of the HUD, so it reserves its own height", () => {
    const m = phone.match(/@media \(max-width: 899px\) \{\s*\.content-notice \{([^}]*)\}/);
    expect(m, "phone rule for .content-notice").toBeTruthy();
    expect(m![1]).toMatch(/position:\s*static/);
    expect(m![1]).not.toMatch(/bottom:/);
  });

  it("F3: beats name their figures with a per-beat artFocus, not the centre", () => {
    const focus = (n: number) => tale.beats[n - 1].artFocus as [number, number];
    // compound: boy at x .39, Old Woman at x .79
    // beat 2 names both the boy and the Old Woman: framed between them
    expect(focus(2)[0]).toBeGreaterThan(0.5);
    expect(focus(2)[0]).toBeLessThan(0.65);
    expect(focus(3)[0]).toBeGreaterThan(0.6);
    // beat 16 ends on the boy with the tail
    expect(focus(16)[0]).toBeLessThan(0.45);
    // dawn: women at x .21, town wall at x .85
    expect(focus(9)[0]).toBeLessThan(0.35);
    expect(focus(10)[0]).toBeGreaterThan(0.7);
    // court: King at x .74 (beats 13, 14), boy with the tail at x .31 (beat 15 is the hand-over, both in view)
    expect(focus(13)[0]).toBeGreaterThan(0.6);
    expect(focus(14)[0]).toBeGreaterThan(0.6);
    expect(Math.abs(focus(15)[0] - 0.52)).toBeLessThan(0.1);
  });
});
