import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// LIB 4.4 B-1 (LIB-R7.1): the stage ships no placeholder image request; a downloaded tale makes no request outside its pack.
describe("stage placeholder image", () => {
  it("stage.html and engine.js do not name the mock's /art/tale-29-cow.jpg", () => {
    expect(readFileSync("src/stage/stage.html", "utf8")).not.toMatch(/tale-29-cow/);
    expect(readFileSync("src/stage/engine.js", "utf8")).not.toMatch(/tale-29-cow/);
  });

  it("stage.html keeps #stage-art and #stage-art-next", () => {
    const html = readFileSync("src/stage/stage.html", "utf8");
    expect(html).toMatch(/id="stage-art"/);
    expect(html).toMatch(/id="stage-art-next"/);
  });

  it("the offline e2e allows no failed request", () => {
    expect(readFileSync("tests/e2e-preview/offline-reading.spec.ts", "utf8")).not.toMatch(/tale-29-cow\.jpg`/);
  });
});
