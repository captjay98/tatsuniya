// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// Lessons learned, machine-checkable rules on the stage markup and engine (docs/lessons.md, "enforced by").
// UI-1 nothing but the stage layers inside #stage-viewport; UI-3 plate label inside the viewport, visible, 12 px;
// UI-5 Back to shelf link exists, hidden until the last beat; SP-5 engine page labels come from beat.sourcePage.
const html = readFileSync("src/stage/stage.html", "utf8");
const engine = readFileSync("src/stage/engine.js", "utf8");
const css = readFileSync("src/stage/reader-phone.css", "utf8");

// Ids allowed inside the viewport: the contract's stage layers plus the AI label. Anything else is an overlay.
const ALLOWED_IN_VIEWPORT = ["parallax-rig", "plane-bg", "stage-art", "stage-art-next", "plane-mid", "dodo-threat-plane", "hotspot-plane", "shadow-canvas", "plane-fg", "fitila-veil", "stage-cue", "plate-label",
  // Present today and tapped by the e2e suite (so not covered by a stacking fault): the inline SVG art, the lamp, the drag hint and the headphones prompt.
  // The list is a pin: a new id inside the viewport needs a conscious edit here (UI-1).
  "svg-courtyard-mid", "lamp-warmth", "svg-door-glow", "spider-silk-silhouette", "drag-hint", "btn-light-lamp", "headphones-prompt", "headphones-title", "btn-headphones-on", "btn-headphones-skip"];

export function viewportFaults(markup: string): string[] {
  const doc = new DOMParser().parseFromString(markup, "text/html");
  const vp = doc.getElementById("stage-viewport");
  if (!vp) return ["#stage-viewport missing"];
  const out: string[] = [];
  for (const el of vp.querySelectorAll("[id]")) if (!ALLOWED_IN_VIEWPORT.includes(el.id)) out.push(`#${el.id} sits inside #stage-viewport (UI-1)`);
  for (const el of vp.querySelectorAll("dialog, [role=dialog], [role=alert], [role=status], .content-notice, .notice, .toast")) out.push(`${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} overlay inside #stage-viewport (UI-1)`);
  const label = vp.querySelector("#plate-label");
  if (!label || label.textContent?.trim() !== "AI-assisted art" || label.hasAttribute("hidden")) out.push("plate label missing, reworded or hidden (UI-3)");
  const back = doc.getElementById("btn-back-shelf");
  if (!back || back.tagName !== "A" || back.getAttribute("href") !== "/shelf" || !back.hasAttribute("hidden") || !/Back to shelf/.test(back.textContent ?? "")) out.push("Back to shelf link missing or wrong (UI-5)");
  return out;
}

describe("lessons: stage markup", () => {
  it("UI-1 / UI-3 / UI-5: the real stage.html is clean", () => {
    expect(viewportFaults(html)).toEqual([]);
  });

  it("UI-1 mutation guard: a notice put inside the viewport is a fault", () => {
    const bad = html.replace('<div id="stage-viewport" class="stage-viewport">', '<div id="stage-viewport" class="stage-viewport"><div id="content-notice" class="content-notice"></div>');
    expect(bad).not.toBe(html);
    expect(viewportFaults(bad).some((x) => x.includes("UI-1"))).toBe(true);
  });

  it("UI-3 / UI-5 mutation guards: removing the label or the link is a fault", () => {
    expect(viewportFaults(html.replace(">AI-assisted art<", "><")).some((x) => x.includes("UI-3"))).toBe(true);
    expect(viewportFaults(html.replace('id="btn-back-shelf"', 'id="btn-other"')).some((x) => x.includes("UI-5"))).toBe(true);
  });

  it("UI-3: the plate label is 12 px or larger in the stylesheet", () => {
    const m = css.match(/\.plate-label\s*{[^}]*font-size:\s*(\d+)px/);
    expect(m).not.toBeNull();
    expect(Number(m![1])).toBeGreaterThanOrEqual(12);
  });

  it("UI-1: the engine never appends a node into the stage viewport", () => {
    expect(engine).not.toMatch(/stageViewport\s*\.\s*(append|appendChild|prepend|insertBefore|insertAdjacentElement|insertAdjacentHTML)\b/);
  });
});

describe("lessons: page labels (SP-5)", () => {
  it("the engine builds page labels from the beat, never from the tale-wide page range", () => {
    expect(engine).not.toMatch(/tale\??\.source\??\.pages/);
    expect(engine).toMatch(/\$\{beat\.sourcePage\}/);
  });

  it("mutation guard: the pattern would catch a tale-range label", () => {
    expect("els.storyKicker.append(state.tale.source.pages)").toMatch(/tale\??\.source\??\.pages/);
  });
});
