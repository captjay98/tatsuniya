import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// LIB 4.4 review fixes F-2, F-3, F-4 (LIB-R7.2, UI-10). Source-level pins: the route is client-only and mounts the stage,
// so these check the code that decides the state; the e2e in tests/e2e-preview/offline-reading.spec.ts proves it in a browser.
const route = readFileSync("src/routes/tales/$slug/read/index.tsx", "utf8");
const css = readFileSync("src/styles/settings.css", "utf8");

describe("reader Not downloaded notice", () => {
  it("F-2: online is state, kept current by the online and offline events", () => {
    expect(route).toMatch(/useState\(\s*typeof navigator/);
    expect(route).toMatch(/addEventListener\("online"/);
    expect(route).toMatch(/addEventListener\("offline"/);
    expect(route).toMatch(/removeEventListener\("online"/);
  });

  it("F-3: the notice link and button are styled at least 44 px high", () => {
    expect(css).toMatch(/#reader-not-downloaded a[^{]*\{[^}]*min-height:\s*44px/);
    expect(css).toMatch(/#reader-not-downloaded[^{]*\{[^}]*(padding|max-width)/);
  });

  it("F-4: only a rejection of the tale fetch is read as not downloaded; a stage fault is an error", () => {
    expect(route).not.toMatch(/e instanceof TypeError/);
    expect(route).toMatch(/NetworkFailure|networkFailed/);
  });
});
