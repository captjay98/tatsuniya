// Shared jsdom harness for the stage tests: browser APIs jsdom lacks, stubbed so the ported engine can run.
// Counts what the engine starts (listeners on window and document, timers, frames, audio) so tests can check cleanup.
import fs from "node:fs";
import path from "node:path";
import { vi } from "vitest";

export const demoTale = () => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/demo/auta-dodo.json"), "utf8"));

export type Counters = { audioContexts: number; mediaPlays: number; listeners: Map<string, number>; intervals: Set<unknown>; frames: Set<number> };

export function installBrowserStubs(): Counters {
  const c: Counters = { audioContexts: 0, mediaPlays: 0, listeners: new Map(), intervals: new Set(), frames: new Set() };
  const ctx2d = new Proxy({}, { get: (_t, k) => (k === "createRadialGradient" || k === "createLinearGradient" ? () => ({ addColorStop() {} }) : k === "measureText" ? () => ({ width: 10 }) : () => {}), set: () => true });
  // @ts-expect-error jsdom has no canvas: a no-op 2D context
  HTMLCanvasElement.prototype.getContext = () => ctx2d;
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia;
  class FakeAudioContext {
    state = "suspended";
    currentTime = 0;
    destination = {};
    constructor() { c.audioContexts++; }
    resume() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
    createGain() { return { gain: { value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} }, connect() {}, disconnect() {} }; }
  }
  // @ts-expect-error test double
  window.AudioContext = FakeAudioContext;
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => { c.mediaPlays++; return Promise.resolve(); });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const proto = HTMLElement.prototype as unknown as { showPopover?: () => void; hidePopover?: () => void };
  if (!proto.showPopover) {
    proto.showPopover = function (this: HTMLElement) { this.dataset.popoverOpen = "true"; };
    proto.hidePopover = function (this: HTMLElement) { delete this.dataset.popoverOpen; };
  }
  const dproto = HTMLDialogElement.prototype as unknown as { showModal: () => void; close: () => void };
  dproto.showModal = function (this: HTMLDialogElement) { this.setAttribute("open", ""); };
  dproto.close = function (this: HTMLDialogElement) { this.removeAttribute("open"); };

  for (const target of [window, document] as EventTarget[]) {
    const add = target.addEventListener.bind(target);
    const remove = target.removeEventListener.bind(target);
    const name = target === window ? "window" : "document";
    vi.spyOn(target, "addEventListener").mockImplementation((t: string, fn: EventListenerOrEventListenerObject | null, o?: unknown) => {
      c.listeners.set(`${name}:${t}`, (c.listeners.get(`${name}:${t}`) ?? 0) + 1);
      add(t, fn, o as AddEventListenerOptions);
    });
    vi.spyOn(target, "removeEventListener").mockImplementation((t: string, fn: EventListenerOrEventListenerObject | null, o?: unknown) => {
      c.listeners.set(`${name}:${t}`, (c.listeners.get(`${name}:${t}`) ?? 0) - 1);
      remove(t, fn, o as EventListenerOptions);
    });
  }
  const si = window.setInterval.bind(window);
  const ci = window.clearInterval.bind(window);
  vi.spyOn(window, "setInterval").mockImplementation(((fn: () => void, ms?: number) => { const id = si(fn, ms); c.intervals.add(id); return id; }) as typeof window.setInterval);
  vi.spyOn(window, "clearInterval").mockImplementation(((id?: number) => { c.intervals.delete(id); ci(id); }) as typeof window.clearInterval);
  let next = 1;
  const pending = new Map<number, ReturnType<typeof setTimeout>>();
  window.requestAnimationFrame = (fn: FrameRequestCallback) => {
    const id = next++;
    c.frames.add(id);
    pending.set(id, setTimeout(() => { c.frames.delete(id); pending.delete(id); fn(performance.now()); }, 16));
    return id;
  };
  window.cancelAnimationFrame = (id: number) => { c.frames.delete(id); clearTimeout(pending.get(id)); pending.delete(id); };
  return c;
}

export const liveListeners = (c: Counters) => [...c.listeners.entries()].filter(([, n]) => n !== 0);

export function host(): HTMLElement {
  document.body.innerHTML = '<div id="reader-root"></div>';
  return document.getElementById("reader-root") as HTMLElement;
}
