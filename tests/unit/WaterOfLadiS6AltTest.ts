import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const tale = JSON.parse(fs.readFileSync(path.join(root, "public/data/tales/water-of-ladi.json"), "utf8"));

describe("water-of-ladi s6 plate (re-rendered 3 Dec)", () => {
  it("alt text names the thatched hut and the clay lamp that the plate shows", () => {
    expect(tale.scenes.s6.alt).toContain("the wall of a thatched hut beside a small clay lamp");
  });
  it("alt text still describes the lion with its face hidden", () => {
    expect(tale.scenes.s6.alt).toContain("its face hidden by its mane");
  });
});
