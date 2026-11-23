// FRIGHT 1.7. Requirements FRIGHT-R11.3, R11.4. Spy on navigator.vibrate.
import { describe, expect, it, vi } from "vitest";
import cfg from "../../config/fright.json";
import { vibrationFor, vibrationSwitchVisible, createHaptics } from "../../src/stage/haptics.js";

const ev = { beat: 5, kind: "haptic", score: 4 };
const ctx = { event: ev, mode: "fulldark", switchOn: true, reducedMotion: false, used: 0, replay: false, canVibrate: true, budget: cfg.ceilings };

describe("HapticsSwitch", () => {
  it("vibrationFor is pure: it decides, it never calls navigator.vibrate", () => {
    const spy = vi.fn(() => true);
    vi.stubGlobal("navigator", { vibrate: spy });
    expect(vibrationFor(ctx, cfg)).not.toBeNull();
    expect(spy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    expect(vibrationSwitchVisible({ vibrate: spy })).toBe(true);
  });
  it("the switch is hidden when navigator.vibrate is missing", () => {
    expect(vibrationSwitchVisible({})).toBe(false);
  });
  it("createHaptics calls vibrate once for a peak and counts it against the tale budget", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, cfg.ceilings);
    h.setSwitch(true);
    expect(h.fire(ev, "fulldark", false)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(h.fire({ ...ev, beat: 8 }, "fulldark", false)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(h.fire({ ...ev, beat: 9 }, "fulldark", false)).toBe(false);
    expect(spy).toHaveBeenCalledTimes(2);
  });
  it("a replay of a beat that already vibrated does not vibrate again", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, cfg.ceilings);
    h.setSwitch(true);
    h.fire(ev, "fulldark", false);
    expect(h.fire(ev, "fulldark", false)).toBe(false);
    expect(spy).toHaveBeenCalledTimes(1);
  });
  it("does nothing with the switch off (default), under reduced motion, or without navigator.vibrate", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, cfg.ceilings);
    expect(h.fire(ev, "fulldark", false)).toBe(false);
    h.setSwitch(true);
    expect(h.fire({ ...ev, beat: 6 }, "fulldark", true)).toBe(false);
    expect(spy).not.toHaveBeenCalled();
    const none = createHaptics({}, cfg, cfg.ceilings);
    none.setSwitch(true);
    expect(none.fire(ev, "fulldark", false)).toBe(false);
  });
  it("reset starts a new read-through", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, cfg.ceilings);
    h.setSwitch(true);
    h.fire(ev, "fulldark", false);
    h.reset();
    expect(h.fire(ev, "fulldark", false)).toBe(true);
  });
});
