// LIB 3.2: page-side registration. Production only, never throws.
import { describe, expect, it } from "vitest";
import { registerServiceWorker } from "../../src/lib/sw-register";

describe("registerServiceWorker", () => {
  it("registers /sw.js at scope / in production", async () => {
    const calls: unknown[][] = [];
    const nav = { serviceWorker: { register: async (...a: unknown[]) => { calls.push(a); return {}; } } };
    expect(await registerServiceWorker(nav as never, true)).toBe(true);
    expect(calls).toEqual([["/sw.js", { scope: "/" }]]);
  });
  it("does nothing in development or without service worker support", async () => {
    const nav = { serviceWorker: { register: async () => { throw new Error("must not run"); } } };
    expect(await registerServiceWorker(nav as never, false)).toBe(false);
    expect(await registerServiceWorker({}, true)).toBe(false);
    expect(await registerServiceWorker(undefined, true)).toBe(false);
  });
  it("swallows a failed registration", async () => {
    const nav = { serviceWorker: { register: async () => { throw new Error("blocked"); } } };
    expect(await registerServiceWorker(nav as never, true)).toBe(false);
  });
});
