// Review B-2 (2.5-2.7 batch). docs/interfaces.md section 8: reading continues when storage is blocked. Merely
// touching `window.localStorage` throws a SecurityError in a browser that blocks storage, so the host must reach it
// through a guard that returns a storage-shaped object whose reads give nothing and whose writes do nothing.
import { describe, expect, it } from "vitest";
import { safeLocalStorage, readTaleProgress, writeTaleProgress } from "../../src/stage/progress-store.js";

const blockedWindow = { get localStorage(): Storage { throw new DOMException("denied", "SecurityError"); } } as unknown as Window;

describe("safeLocalStorage", () => {
  it("does not throw when the localStorage getter throws, and resume finds nothing", () => {
    let s: Storage | undefined;
    expect(() => { s = safeLocalStorage(blockedWindow); }).not.toThrow();
    expect(readTaleProgress(s!, "auta-dodo")).toBeNull();
    expect(() => writeTaleProgress(s!, "auta-dodo", { stonesThrown: 2 }, new Date(0))).not.toThrow();
  });
  it("returns the real storage when it works", () => {
    const real = { getItem: () => null, setItem: () => {} } as unknown as Storage;
    expect(safeLocalStorage({ localStorage: real } as unknown as Window)).toBe(real);
  });
});
