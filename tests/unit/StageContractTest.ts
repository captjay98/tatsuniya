// READ 2.2. Property READ-P2. Requirements READ-R1.2, READ-R1.3, READ-R1.4.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../..");
const contract = JSON.parse(fs.readFileSync(path.join(root, "contract/stage-contract.json"), "utf8")) as {
  ids: string[];
  amendments: { id: number; approvedBy?: string; addedIds?: string[]; retiredIds?: string[]; restoredIds?: string[] }[];
};
const markup = fs.readFileSync(path.join(root, "src/stage/stage.html"), "utf8");
const domIds = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

// Ids that exist in the contract list but are created by the engine at run time, not by the static markup.
const RUNTIME: string[] = [];

describe("READ-P2 the contract ids exist in the reader DOM", () => {
  it("every contract id is in src/stage/stage.html (restored ids included)", () => {
    const missing = contract.ids.filter((id) => !domIds.has(id) && !RUNTIME.includes(id));
    expect(missing).toEqual([]);
  });

  it("the restored and kept ids are present (amendment 2)", () => {
    for (const id of ["sub-boko", "sub-boko-wrap", "src-colonial-line", "src-modern-line", "src-corpus-note", "note-pop-diff", "src-ajami-box", "src-ajami-img"]) {
      expect(domIds.has(id), id).toBe(true);
    }
  });

  it("the Option B ids are absent", () => {
    expect(domIds.has("chk-ajami")).toBe(false);
    expect(domIds.has("sub-ajami-wrap")).toBe(false);
    expect(contract.ids).not.toContain("chk-ajami");
    expect(contract.ids).not.toContain("sub-ajami-wrap");
  });

  it("threshold-gate and player-bar are in the contract and in the DOM, with a recorded owner approval", () => {
    for (const id of ["threshold-gate", "player-bar"]) {
      expect(contract.ids, id).toContain(id);
      expect(domIds.has(id), id).toBe(true);
    }
    const amendment = contract.amendments.find((a) => (a.addedIds ?? []).includes("threshold-gate"));
    expect(amendment?.approvedBy).toMatch(/D31/);
    expect(amendment?.addedIds).toEqual(expect.arrayContaining(["threshold-gate", "player-bar"]));
  });

  it("the contract ids are sorted, unique and still contain the 102 locked ids", () => {
    expect(new Set(contract.ids).size).toBe(contract.ids.length);
    expect([...contract.ids].sort()).toEqual(contract.ids);
    expect(contract.ids.length).toBeGreaterThanOrEqual(102);
  });

  it("the ported stage css (reader.css and reader-phone.css) re-declares none of the six tokens (they live once, in src/styles/tokens.css)", () => {
    for (const file of ["src/stage/reader.css", "src/stage/reader-phone.css"]) {
      const css = fs.readFileSync(path.join(root, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      for (const t of ["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"]) {
        expect(new RegExp(`(^|[;{\\s])${t.replace(/-/g, "\\-")}\\s*:`).test(css), `${file} ${t}`).toBe(false);
      }
    }
  });
});
