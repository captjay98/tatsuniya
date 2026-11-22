// READ 2.1. Property READ-P1 (tokens are declared once). Requirement READ-R1.1.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(__dirname, "../..");
const contract = JSON.parse(fs.readFileSync(path.join(root, "contract/stage-contract.json"), "utf8")) as { tokens: string[] };
const FILES = ["src/styles/tokens.css", "mocks/theater/motion-theater.css"];

const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

// Returns the selector of every rule block whose body declares `token:` (a declaration, not a var() use).
function declaringSelectors(css: string, token: string): string[] {
  const out: string[] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  const decl = new RegExp(`(^|[;\\s])${token.replace(/[-]/g, "\\-")}\\s*:`);
  for (const m of css.matchAll(re)) if (decl.test(m[2] ?? "")) out.push((m[1] ?? "").trim());
  return out;
}

describe("READ-P1 the six tokens are declared once, on :root", () => {
  it("the contract lists the six tokens", () => {
    expect(contract.tokens).toEqual(["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"]);
  });

  for (const file of FILES) {
    describe(file, () => {
      const css = strip(fs.readFileSync(path.join(root, file), "utf8"));
      for (const token of contract.tokens) {
        it(`${token} has exactly one declaration, inside :root`, () => {
          expect(declaringSelectors(css, token)).toEqual([":root"]);
        });
      }
    });
  }
});
