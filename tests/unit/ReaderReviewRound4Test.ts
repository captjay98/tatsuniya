// @vitest-environment jsdom
// Review round 4 for reader-engine 7.5 (and carried 5.2 to 6.5): the draft label survives the phone line (BL1), the More
// sheet works without the Popover API (BL2), the mode chip opens Settings (SF1), dispose and init clear layout flags (SF3),
// an in-app Reduced Motion choice survives the OS turning it off (SF4), the OS guard alone holds (N5).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  for (const k of ["sheetOpen", "enOpen", "stones", "provOpen", "noPopover"]) delete document.documentElement.dataset[k];
});

const $ = (el: HTMLElement, id: string) => el.querySelector(`#${id}`) as HTMLElement;
const tap = (n: HTMLElement) => { n.dispatchEvent(new Event("pointerdown", { bubbles: true })); n.click(); };
const html = () => document.documentElement;

describe("R4-BL1 the draft label is its own, never-truncated badge", () => {
  it("#draft-badge says Modern Boko draft and the kicker does not carry it", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const badge = $(el, "draft-badge");
    expect(badge).toBeTruthy();
    expect(badge.hidden).toBe(false);
    expect(badge.textContent).toMatch(/Modern Boko draft/);
    expect($(el, "story-kicker").textContent).not.toMatch(/Modern Boko draft/);
    h.destroy();
  });
  it("tapping the provenance toggle sets data-prov-open and aria-expanded", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const k = $(el, "prov-toggle");
    expect(k.tagName).toBe("BUTTON");
    expect(html().dataset.provOpen).not.toBe("true");
    tap(k);
    expect(html().dataset.provOpen).toBe("true");
    expect(k.getAttribute("aria-expanded")).toBe("true");
    tap(k);
    expect(html().dataset.provOpen).not.toBe("true");
    h.destroy();
  });
});

describe("R4-BL2 the More sheet works without the Popover API", () => {
  it("opens on #btn-more, closes on a second tap and on Escape, and marks <html>", async () => {
    const proto = HTMLElement.prototype as unknown as { showPopover?: unknown; hidePopover?: unknown };
    delete proto.showPopover;
    delete proto.hidePopover;
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(html().dataset.noPopover).toBe("true");
    const sheet = $(el, "more-popover");
    tap($(el, "btn-more"));
    expect(sheet.classList.contains(":popover-open")).toBe(true);
    expect(html().dataset.sheetOpen).toBe("true");
    tap($(el, "btn-more"));
    expect(sheet.classList.contains(":popover-open")).toBe(false);
    tap($(el, "btn-more"));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(sheet.classList.contains(":popover-open")).toBe(false);
    tap($(el, "btn-more"));
    tap($(el, "act-settings"));
    expect(sheet.classList.contains(":popover-open")).toBe(false);
    expect(($(el, "settings-dialog") as HTMLDialogElement).hasAttribute("open")).toBe(true);
    h.destroy();
  });
});

describe("R4-SF1 the mode chip is a 44 px control that opens Settings", () => {
  it("is a button and opens the settings dialog", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const chip = $(el, "mode-chip");
    expect(chip.tagName).toBe("BUTTON");
    tap(chip);
    expect(($(el, "settings-dialog") as HTMLDialogElement).hasAttribute("open")).toBe(true);
    h.destroy();
  });
});

describe("R4-SF3 layout flags do not outlive the reader", () => {
  it("dispose clears them", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    html().dataset.sheetOpen = "true";
    html().dataset.enOpen = "true";
    html().dataset.provOpen = "true";
    html().dataset.stones = "true";
    h.destroy();
    for (const k of ["sheetOpen", "enOpen", "provOpen", "stones"]) expect(html().dataset[k], k).toBeUndefined();
  });
  it("a stale flag is cleared on the next mount", async () => {
    html().dataset.sheetOpen = "true";
    html().dataset.provOpen = "true";
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    expect(html().dataset.sheetOpen).not.toBe("true");
    expect(html().dataset.provOpen).not.toBe("true");
    h.destroy();
  });
});

function fakeMq(initial: boolean) {
  let cb: ((e: unknown) => void) | undefined;
  const mq = { matches: initial, media: "", addEventListener: (_: string, f: (e: unknown) => void) => { cb = f; }, removeEventListener() {}, addListener() {}, removeListener() {} };
  window.matchMedia = (() => mq) as unknown as typeof window.matchMedia;
  return { mq, fire: (m: boolean) => { mq.matches = m; cb?.({ matches: m }); } };
}

describe("R4-SF4 an in-app Reduced Motion choice survives the OS turning it off", () => {
  it("keeps reduced motion when the OS setting goes away", async () => {
    const os = fakeMq(false);
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    tap(el.querySelector('[data-set-motion="reduce"]') as HTMLElement);
    expect(html().dataset.reducedMotion).toBe("true");
    os.fire(true);
    os.fire(false);
    expect(html().dataset.reducedMotion).toBe("true");
    h.destroy();
  });
  it("without an in-app choice, the OS turning it off restores motion", async () => {
    const os = fakeMq(true);
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    os.fire(false);
    expect(html().dataset.reducedMotion).toBe("false");
    h.destroy();
  });
});

describe("R4-N5 the OS guard alone holds when the button is forced on", () => {
  it("a click on a re-enabled 2.5D Theater button still leaves reduced motion on", async () => {
    fakeMq(true);
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    const full = el.querySelector('[data-set-motion="full"]') as HTMLButtonElement;
    full.disabled = false;
    full.removeAttribute("aria-disabled");
    tap(full);
    expect(html().dataset.reducedMotion).toBe("true");
    h.destroy();
  });
});
