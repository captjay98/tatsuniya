// @vitest-environment jsdom
// READ 7.3 (READ-R16.1): the ambient floor is configurable. The engine copies config/reader.json `ambientFloor` to the
// `--ambient-floor` CSS variable on mount and removes it on destroy. The rendered floor is proved in
// tests/e2e/dark-plate-legibility.spec.ts; this proves the configured value, not the CSS default, is the one used.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../config/reader.json", async (orig) => {
  const real = (await orig()) as { default: Record<string, unknown> };
  return { default: { ...real.default, ambientFloor: 0.3 } };
});

import { mountStage } from "../../src/stage/stage.js";
import { demoTale, host, installBrowserStubs } from "./stage-harness";

beforeEach(() => { vi.useFakeTimers(); installBrowserStubs(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

const floor = () => document.documentElement.style.getPropertyValue("--ambient-floor");

describe("the ambient floor", () => {
  it("is set from config/reader.json on mount and removed on destroy", async () => {
    const h = mountStage(host(), demoTale(), { skipGate: true, frightMode: "fulldark" });
    await h.ready;
    expect(floor()).toBe("0.3");
    h.destroy();
    expect(floor()).toBe("");
  });
});
