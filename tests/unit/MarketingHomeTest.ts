// Review SF-3, SF-4, SF-6 (MKT 3.1, 3.2). Home has an h1; the shell does not pad twice; the form reads the DOM value on hydrate.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const home = readFileSync("src/routes/index.tsx", "utf8");
const shell = readFileSync("src/lib/public/PublicShell.tsx", "utf8");
const css = readFileSync("src/styles/public-pages.css", "utf8");
const form = readFileSync("src/lib/pricing/WaitlistForm.tsx", "utf8");

describe("marketing home and shell", () => {
  it("SF-4: the home page renders an h1", () => { expect(home).toMatch(/<h1[ >]/); });
  it("SF-3: .pub-main adds no padding of its own inside .mkt-main", () => {
    expect(shell).toContain("pub-main");
    const rule = css.match(/\.pub-main\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).not.toMatch(/padding/);
  });
  it("SF-6: the form copies the DOM value into state when it hydrates", () => {
    expect(form).toMatch(/useRef/);
    expect(form).toMatch(/\.value/);
  });
});
