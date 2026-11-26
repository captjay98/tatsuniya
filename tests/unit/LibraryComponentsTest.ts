// @vitest-environment jsdom
// LIB 5.1 review SF-1 to SF-4. The settings sheet and the pack controls, rendered (not only their models).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const store = vi.hoisted(() => ({ settings: {} as Record<string, unknown> }));
vi.mock("../../src/lib/storage", () => ({
  browserStorage: () => ({
    get: async () => ({ ok: true, value: store.settings }),
    update: async (_n: string, fn: (c: Record<string, unknown>) => Record<string, unknown>) => { store.settings = fn(store.settings); return { ok: true, value: store.settings }; },
  }),
}));
const packs = vi.hoisted(() => ({
  result: "ready" as string,
  after: { kind: "not-downloaded" } as { kind: string },
  clipBytes: 0,
  calls: [] as Array<{ includeClips?: boolean } | undefined>,
}));
vi.mock("../../src/lib/packs", async (orig) => ({
  ...(await orig<typeof import("../../src/lib/packs")>()),
  download: vi.fn(async (_s: string, _p?: unknown, _sig?: unknown, opts?: { includeClips?: boolean }) => { packs.calls.push(opts); return packs.result; }),
  clipBytesOf: vi.fn(async () => packs.clipBytes),
  remove: vi.fn(async () => true),
  state: vi.fn(async () => packs.after),
}));

import { SettingsSheet } from "../../src/lib/ui/SettingsSheet";
import { PackControls } from "../../src/lib/ui/PackControls";

let host: HTMLDivElement;
let root: Root;
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 0)); });
const mount = async (el: ReturnType<typeof createElement>) => { await act(async () => { root.render(el); }); await flush(); };
const setOsReduced = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes("reduce"), media: q, addEventListener: () => undefined, removeEventListener: () => undefined })) as unknown as typeof window.matchMedia;
};

beforeEach(() => {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  store.settings = {};
  setOsReduced(false);
  HTMLDialogElement.prototype.showModal ??= function () { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function () { this.removeAttribute("open"); };
});
afterEach(() => { act(() => root.unmount()); host.remove(); });

const btn = (sel: string) => host.querySelector<HTMLButtonElement>(sel);

describe("SettingsSheet rendered", () => {
  it("SF-1: with the phone asking for reduced motion, 2.5D Theater is not pressed and the darker levels are disabled", async () => {
    setOsReduced(true);
    await mount(createElement(SettingsSheet, {}));
    expect(btn('[data-set-motion="full"]')?.getAttribute("aria-pressed")).toBe("false");
    expect(btn('[data-set-motion="reduce"]')?.getAttribute("aria-pressed")).toBe("true");
    expect(btn('[data-set-fright="fulldark"]')?.disabled).toBe(true);
    expect(btn('[data-set-fright="nightmare"]')?.disabled).toBe(true);
  });
  it("SF-2: a gentle tale disables Night, Full Dark and Nightmare and says why in text", async () => {
    await mount(createElement(SettingsSheet, { taleLevel: "gentle" }));
    for (const id of ["night", "fulldark", "nightmare"]) expect(btn(`[data-set-fright="${id}"]`)?.disabled).toBe(true);
    expect(btn('[data-set-fright="gentle"]')?.disabled).toBe(false);
    expect(host.textContent).toMatch(/own level is Gentle/);
  });
  it("a full-dark tale leaves Full Dark enabled and Nightmare disabled", async () => {
    await mount(createElement(SettingsSheet, { taleLevel: "full-dark" }));
    expect(btn('[data-set-fright="fulldark"]')?.disabled).toBe(false);
    expect(btn('[data-set-fright="nightmare"]')?.disabled).toBe(true);
  });
  it("tapping Reduced Motion writes the store (reducedMotion true, Gentle)", async () => {
    await mount(createElement(SettingsSheet, {}));
    await act(async () => { btn('[data-set-motion="reduce"]')?.click(); });
    await flush();
    expect(store.settings).toMatchObject({ reducedMotion: true, frightMode: "gentle" });
  });
});

describe("PackControls rendered", () => {
  it("SF-3: a failed download shows a Retry action and says so", async () => {
    packs.result = "retry";
    packs.after = { kind: "not-downloaded" };
    await mount(createElement(PackControls, { slug: "auta-dodo" }));
    await act(async () => { btn('[data-pack-action="download"]')?.click(); });
    await flush();
    expect(host.querySelector("[data-pack-state]")?.getAttribute("data-pack-state")).toBe("retry");
    expect(btn('[data-pack-action="download"]')?.textContent).toBe("Retry download");
  });
  it("SF-3: no space shows its note", async () => {
    packs.result = "no-space";
    packs.after = { kind: "not-downloaded" };
    await mount(createElement(PackControls, { slug: "auta-dodo" }));
    await act(async () => { btn('[data-pack-action="download"]')?.click(); });
    await flush();
    expect(host.querySelector("[data-pack-state]")?.getAttribute("data-pack-state")).toBe("no-space");
    expect(host.textContent).toMatch(/Free some space/);
  });
  describe("LIB 4.5 data saving question (LIB-R8.4)", () => {
    const setSaveData = (on: boolean | undefined) => {
      Object.defineProperty(navigator, "connection", { value: on === undefined ? undefined : { saveData: on }, configurable: true });
    };
    beforeEach(() => { packs.calls = []; packs.clipBytes = 2_000_000; packs.result = "ready"; packs.after = { kind: "ready" }; });
    afterEach(() => setSaveData(undefined));
    const click = async (sel: string) => { await act(async () => { btn(sel)?.click(); }); await flush(); };

    it("with data saving on, Download asks first and starts nothing", async () => {
      setSaveData(true);
      await mount(createElement(PackControls, { slug: "auta-dodo" }));
      await click('[data-pack-action="download"]');
      expect(packs.calls.length).toBe(0);
      expect(host.textContent).toMatch(/Download the moving pictures too\? They use more data\./);
      for (const sel of ['[data-pack-clips="yes"]', '[data-pack-clips="no"]']) {
        const b = btn(sel);
        expect(b, sel).not.toBeNull();
        expect(b?.tagName).toBe("BUTTON");
        expect(b?.disabled).toBe(false);
      }
      expect(btn('[data-pack-clips="yes"]')?.textContent).toBe("Yes");
      expect(btn('[data-pack-clips="no"]')?.textContent).toBe("Text and plates only");
    });
    it("Text and plates only downloads without clips and the pack reads partial", async () => {
      setSaveData(true);
      packs.result = "partial";
      packs.after = { kind: "partial" };
      await mount(createElement(PackControls, { slug: "auta-dodo" }));
      await click('[data-pack-action="download"]');
      await click('[data-pack-clips="no"]');
      expect(packs.calls).toEqual([{ includeClips: false }]);
      expect(host.querySelector("[data-pack-state]")?.getAttribute("data-pack-state")).toBe("partial");
      expect(btn('[data-pack-clips="no"]')).toBeNull();
    });
    it("Yes downloads with the clips", async () => {
      setSaveData(true);
      await mount(createElement(PackControls, { slug: "auta-dodo" }));
      await click('[data-pack-action="download"]');
      await click('[data-pack-clips="yes"]');
      expect(packs.calls).toEqual([{ includeClips: true }]);
    });
    it("with data saving off there is no question", async () => {
      setSaveData(false);
      await mount(createElement(PackControls, { slug: "auta-dodo" }));
      await click('[data-pack-action="download"]');
      expect(host.textContent).not.toMatch(/moving pictures/);
      expect(packs.calls.length).toBe(1);
    });
    it("with data saving on but no clips in the pack there is no question", async () => {
      setSaveData(true);
      packs.clipBytes = 0;
      await mount(createElement(PackControls, { slug: "auta-dodo" }));
      await click('[data-pack-action="download"]');
      expect(host.textContent).not.toMatch(/moving pictures/);
      expect(packs.calls.length).toBe(1);
    });
  });
  it("a successful download shows Ready offline and Remove", async () => {
    packs.result = "ready";
    packs.after = { kind: "ready" };
    await mount(createElement(PackControls, { slug: "auta-dodo" }));
    await act(async () => { btn('[data-pack-action="download"]')?.click(); });
    await flush();
    expect(host.textContent).toMatch(/Ready offline/);
    expect(btn('[data-pack-action="remove"]')).not.toBeNull();
  });
});
