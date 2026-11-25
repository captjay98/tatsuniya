import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// auta-dodo r5 N6: the phone caption caps (N4) must not hide Hausa lines with no cue.
const phone = readFileSync("src/stage/reader-phone.css", "utf8");
const phoneBlock = phone.slice(phone.indexOf("@media (max-width: 480px)"));

describe("reader review round 5", () => {
  it("N6: the phone Hausa block scrolls and shows a scroll cue when it overflows", () => {
    const rule = phoneBlock.match(/\n  \.sub-boko-wrap\s*\{([^}]*)\}/);
    expect(rule, "phone .sub-boko-wrap rule").toBeTruthy();
    expect(rule![1]).toMatch(/background-attachment:\s*local,\s*local,\s*scroll,\s*scroll/);
    expect(rule![1]).toMatch(/linear-gradient/);
  });
});
