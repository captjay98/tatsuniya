import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");

// Every art path a shelf or home card names must exist on disk (the two rejected *-horror plates were moved out).
function artPaths(src: string): string[] {
  return [...src.matchAll(/["'`]\/?(art\/[a-z0-9-]+\/[a-z0-9-]+\.(?:avif|webp))["'`]/g)].map((m) => m[1]!);
}

describe("Frame One art (rulings 5 and 6, reviewer 27 Nov)", () => {
  for (const file of ["src/routes/shelf/index.tsx", "src/lib/marketing/HomeSections.tsx"]) {
    it(`${file} names only plates that exist`, () => {
      const missing = artPaths(read(file)).filter((p) => !fs.existsSync(path.join(root, "public", p)));
      expect(missing).toEqual([]);
    });
    it(`${file} does not use the rejected hearth or death plates`, () => {
      expect(read(file)).not.toMatch(/hearth-horror|death-horror/);
    });
  }

  // The home rail names each plate by short id (slug -> plate), so a path regex finds nothing there; read the map itself.
  describe("the home doorway map", () => {
    it("names exactly the seven launch tales, and each plate exists as AVIF and WebP", async () => {
      const { DOORWAY_PLATES } = await import("../../src/lib/marketing/HomeSections");
      expect(Object.keys(DOORWAY_PLATES).sort()).toEqual(["auta-dodo", "baby-witch-town", "cheated-death", "dodo-magic-door", "gizo-greedy-birds", "lion-leopard", "water-of-ladi"]);
      for (const [slug, plate] of Object.entries(DOORWAY_PLATES)) {
        expect(plate, slug).not.toMatch(/hearth-horror|death-horror/);
        for (const ext of ["avif", "webp"]) expect(fs.existsSync(path.join(root, "public/art", slug, `${plate}.${ext}`)), `${slug}/${plate}.${ext}`).toBe(true);
      }
    });
    it("leads auta-dodo with the town plate", async () => {
      const { DOORWAY_PLATES } = await import("../../src/lib/marketing/HomeSections");
      expect(DOORWAY_PLATES["auta-dodo"]).toBe("town");
    });
  });

  it("the shelf leads the auta-dodo card with the town plate", () => {
    expect(read("src/routes/shelf/index.tsx")).toMatch(/"auta-dodo":\s*\{\s*avif:\s*"\/art\/auta-dodo\/town\.avif"/);
  });

  for (const p of ["dodo-magic-door/door-horror", "auta-dodo/compound", "baby-witch-town/s5", "water-of-ladi/s3"]) {
    for (const ext of ["avif", "webp"]) {
      it(`${p}.${ext} is under 150,000 B`, () => {
        expect(fs.statSync(path.join(root, "public/art", `${p}.${ext}`)).size).toBeLessThan(150000);
      });
    }
  }

  it("the rejected plates are not in public/", () => {
    for (const p of ["baby-witch-town/hearth-horror", "cheated-death/death-horror"])
      for (const ext of ["avif", "webp"]) expect(fs.existsSync(path.join(root, "public/art", `${p}.${ext}`))).toBe(false);
  });
});
