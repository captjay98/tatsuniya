// @vitest-environment jsdom
// Review round 5 for reader-engine 7.5: the fallback sheet closes on an outside tap (SF-B), Settings shows the real motion
// state when the OS lock lifts (SF-C), the mode chip's name carries the level (SF-E), the draft badge fails closed (SF-F),
// the provenance panel stacks the credit line under it (BL-A), settings applied from the host keep the in-app choice (N-3).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
  for (const k of ["sheetOpen", "enOpen", "stones", "provOpen", "noPopover"]) delete document.documentElement.dataset[k];
  document.documentElement.style.removeProperty("--prov-h");
});

const $ = (el: HTMLElement, id: string) => el.querySelector(`#${id}`) as HTMLElement;
const tap = (n: HTMLElement) => { n.dispatchEvent(new Event("pointerdown", { bubbles: true })); n.click(); };
const html = () => document.documentElement;

describe("R5-SF-B the no-Popover sheet closes on a tap outside it", () => {
  it("a pointerdown outside the open sheet closes it; one inside does not", async () => {
    const proto = HTMLElement.prototype as unknown as { showPopover?: unknown; hidePopover?: unknown };
    delete proto.showPopover;
    delete proto.hidePopover;
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const sheet = $(el, "more-popover");
    tap($(el, "btn-more"));
    expect(sheet.classList.contains(":popover-open")).toBe(true);
    sheet.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(sheet.classList.contains(":popover-open")).toBe(true);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(sheet.classList.contains(":popover-open")).toBe(false);
    expect(html().dataset.sheetOpen).toBe("false");
    h.destroy();
  });
});

describe("R5-SF-C Settings shows the real motion state", () => {
  it("after the OS lock lifts, the button for the effective state is the active one", async () => {
    let osReduced = true;
    const listeners: Array<() => void> = [];
    window.matchMedia = ((q: string) => ({
      get matches() { return q.includes("reduce") ? osReduced : false; },
      media: q, addEventListener: (_: string, f: () => void) => listeners.push(f), removeEventListener() {},
      addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const full = el.querySelector('[data-set-motion="full"]') as HTMLElement;
    const reduce = el.querySelector('[data-set-motion="reduce"]') as HTMLElement;
    expect(reduce.classList.contains("is-active")).toBe(true);
    // the OS lifts its setting with no in-app choice: motion is effectively on, and the buttons say so
    osReduced = false;
    listeners.forEach((f) => f());
    expect(html().dataset.reducedMotion).toBe("false");
    expect(full.classList.contains("is-active")).toBe(true);
    expect(reduce.classList.contains("is-active")).toBe(false);
    // the person picks Reduce in the app: it is active and the root says so
    tap(reduce);
    expect(reduce.classList.contains("is-active")).toBe(true);
    expect(full.classList.contains("is-active")).toBe(false);
    expect(html().dataset.reducedMotion).toBe("true");
    h.destroy();
  });
});

describe("R5-SF-E the mode chip's accessible name carries the visible level", () => {
  it("aria-label contains the text on the chip", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const chip = $(el, "mode-chip");
    const label = chip.getAttribute("aria-label") || "";
    expect(label.toLowerCase()).toContain((chip.textContent || "").trim().toLowerCase());
    h.destroy();
  });
});

describe("R5-SF-F the draft badge fails closed", () => {
  const withReview = (review: unknown) => {
    const t = demoTale() as Record<string, unknown>;
    return { ...t, review };
  };
  it("refuses to mount a tale with no review block, so the label can never be skipped", () => {
    const t = demoTale() as Record<string, unknown>;
    delete t.review;
    expect(() => mountStage(host(), t as never, { skipGate: true })).toThrow(/InvalidTale/);
  });
  it("shows when needsNativeReview is false but no reviewer is named", async () => {
    const el = host();
    const h = mountStage(el, withReview({ needsNativeReview: false }) as never, { skipGate: true });
    await h.ready;
    expect($(el, "draft-badge").hidden).toBe(false);
    h.destroy();
  });
  it("hides only with needsNativeReview false, a reviewer and a date", async () => {
    const el = host();
    const h = mountStage(el, withReview({ needsNativeReview: false, by: "Test Reviewer", date: "2026-01-01" }) as never, { skipGate: true });
    await h.ready;
    expect($(el, "draft-badge").hidden).toBe(true);
    h.destroy();
  });
});

describe("R5-BL-A the credit line is placed under the open provenance line", () => {
  it("opening the provenance sets --prov-h so the credit line sits below it; closing clears it", async () => {
    const el = host();
    const h = mountStage(el, demoTale(), { skipGate: true });
    await h.ready;
    const k = $(el, "prov-toggle");
    tap(k);
    expect(html().style.getPropertyValue("--prov-h")).toMatch(/px$/);
    tap(k);
    expect(html().style.getPropertyValue("--prov-h")).toBe("");
    h.destroy();
  });
});
