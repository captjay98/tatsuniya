// @vitest-environment jsdom
// READ 5.2 / 5.3 / 6.4 review fixes: the density control on a phone, the interfaces section 4 events (density, show-text,
// level), one beat numbering, a clean dispose, a pause that keeps the spoken words, a blocked localStorage, a way to
// restore the line from immersive and a stated reason when a density control cannot change anything.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const root = () => document.documentElement;
const tokens = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>("#sub-boko .word-token")];
const revealed = (el: HTMLElement) => tokens(el).filter((t) => t.dataset.revealed === "true").length;

async function mount(settings: Record<string, unknown> = {}, tale = demoTale()) {
  const el = host();
  const h = mountStage(el, tale, { skipGate: true, frightMode: "night", ...settings });
  await h.ready;
  return { el, h };
}

describe("READ-R11.2 the phone's Text density menu item works", () => {
  it("#act-density cycles reading, listening, immersive and shows the current one", async () => {
    const { el, h } = await mount({ density: "reading" });
    const item = el.querySelector("#act-density") as HTMLElement;
    item.click();
    expect(root().dataset.density).toBe("listening");
    expect(el.querySelector("#act-density-state")!.textContent).toBe("(Listening)");
    item.click();
    expect(root().dataset.density).toBe("immersive");
    item.click();
    expect(root().dataset.density).toBe("reading");
    h.destroy();
  });
});

describe("interfaces section 4 events", () => {
  it("emits density, show-text and level", async () => {
    const { el, h } = await mount({}, Object.assign(demoTale(), {}));
    const seen: unknown[] = [];
    for (const t of ["density", "show-text", "level"] as const) h.on(t, (e: unknown) => seen.push(e));
    h.setSettings({ density: "immersive" });
    (el.querySelector("#btn-show-text") as HTMLElement).click();
    (el.querySelector('[data-set-fright="fulldark"]') as HTMLElement).click();
    h.setSettings({ frightMode: "gentle" });
    expect(seen).toEqual([
      { type: "density", density: "immersive" },
      { type: "show-text", beat: 1 },
      { type: "level", from: "night", to: "fulldark", why: "reader" },
      { type: "density", density: "reading" }, // Gentle keeps plain reading, so the density follows the level
      { type: "level", from: "fulldark", to: "gentle", why: "reader" },
    ]);
    h.destroy();
  });

  it("Reduced Motion forcing Gentle is reported as an intensity change", async () => {
    const { h } = await mount({ frightMode: "fulldark" });
    const seen: unknown[] = [];
    h.on("level", (e: unknown) => seen.push(e));
    h.setSettings({ reducedMotion: true });
    expect(seen).toEqual([{ type: "level", from: "fulldark", to: "gentle", why: "intensity" }]);
    h.destroy();
  });

  it("the word event and save-word use the same one-based beat number", async () => {
    const { el, h } = await mount({ density: "reading" });
    h.goTo(1);
    const words: { beat: number }[] = [];
    const saved: { word: { beat: number } }[] = [];
    h.on("word", (e: { beat: number }) => words.push(e));
    h.on("save-word", (e: { word: { beat: number } }) => saved.push(e));
    (el.querySelector("#sub-boko .word-token.has-note") as HTMLElement).click();
    (el.querySelector("#btn-save-word") as HTMLElement).click();
    expect(words).toHaveLength(1);
    expect(saved).toHaveLength(1);
    expect(words[0]!.beat).toBe(2);
    expect(saved[0]!.word.beat).toBe(2);
    h.destroy();
  });
});

describe("dispose leaves the page as it found it", () => {
  it("removes the data attributes and the lamp properties from <html>", async () => {
    const { h } = await mount({ frightMode: "fulldark" });
    expect(root().dataset.fright).toBe("fulldark");
    h.destroy();
    for (const k of ["fright", "density", "reducedMotion"]) expect(root().dataset[k]).toBeUndefined();
    for (const p of ["--lx", "--ly", "--lamp-x", "--lamp-y", "--px", "--py", "--voice-glow", "--threat-creep", "--dawn"]) expect(root().style.getPropertyValue(p)).toBe("");
  });
});

describe("pausing keeps the words already spoken", () => {
  it("a settings or density change while paused mid-beat does not hide revealed words", async () => {
    const { el, h } = await mount({ density: "listening" });
    await h.play();
    await vi.advanceTimersByTimeAsync(1800);
    h.pause();
    const n = revealed(el);
    expect(n).toBeGreaterThan(0);
    h.setSettings({ speed: 1.15 });
    expect(revealed(el)).toBe(n);
    h.setSettings({ density: "listening" });
    expect(revealed(el)).toBe(n);
    h.destroy();
  });
});

describe("immersive density can be restored without hunting for the button", () => {
  it("a tap on the line, or focusing a hidden word, restores it", async () => {
    let { el, h } = await mount({ density: "immersive" });
    expect(revealed(el)).toBe(0);
    (el.querySelector("#sub-boko") as HTMLElement).click();
    expect(tokens(el).every((t) => t.dataset.revealed === "true")).toBe(true);
    h.destroy();
    ({ el, h } = await mount({ density: "immersive" }));
    tokens(el)[0]!.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    expect(tokens(el).every((t) => t.dataset.revealed === "true")).toBe(true);
    h.destroy();
  });
});

describe("a density control that cannot change anything says why", () => {
  it("Gentle keeps plain reading and the reason is in text", async () => {
    const { el, h } = await mount({ frightMode: "gentle" });
    (el.querySelector('[data-set-density="immersive"]') as HTMLElement).click();
    expect(root().dataset.density).toBe("reading");
    const r = el.querySelector("#density-reason") as HTMLElement;
    expect(r.hidden).toBe(false);
    expect(r.textContent).toMatch(/Gentle keeps plain reading/);
    h.destroy();
  });

  it("Reduced Motion names itself as the reason", async () => {
    const { el, h } = await mount({ reducedMotion: true });
    (el.querySelector("#act-density") as HTMLElement).click();
    expect((el.querySelector("#density-reason") as HTMLElement).textContent).toMatch(/Reduced Motion keeps plain reading/);
    h.destroy();
  });
});

describe("blocked or corrupt localStorage never stops the reader", () => {
  it("getItem throwing: the reader still mounts and a second mount works", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const { el, h } = await mount();
    expect(el.querySelector("#sub-boko .word-token")).not.toBeNull();
    h.destroy();
    const again = await mount();
    expect(again.el.querySelector("#sub-boko .word-token")).not.toBeNull();
    again.h.destroy();
  });

  it("corrupt saved words and bookmarks are ignored", async () => {
    localStorage.setItem("tatsuniya_motion_words", "{not json");
    localStorage.setItem("tatsuniya_motion_bookmarks", "[[[");
    const { el, h } = await mount();
    expect(el.querySelector("#saved-count-badge")!.textContent).toBe("(0)");
    h.destroy();
  });
});
