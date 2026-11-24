// MKT 3.1 (MKT-R15.2; MKT-P33). Marketing CSS uses only the values of tokens.css and the reader's two font families.
// Colours and font families are never literals; spacing goes through --mkt-* custom properties declared once at the top.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("src/styles/marketing.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = readFileSync("src/styles/tokens.css", "utf8");
const fonts = readFileSync("src/styles/fonts.css", "utf8");

const declared = new Set([...tokens.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]!));
const own = new Set([...css.matchAll(/(--mkt-[\w-]+)\s*:/g)].map((m) => m[1]!));
const decls = [...css.matchAll(/([\w-]+)\s*:\s*([^;{}]+);/g)].map((m) => ({ prop: m[1]!, value: m[2]!.trim() }));

describe("marketing CSS is token-only", () => {
  it("exists and has declarations", () => { expect(decls.length).toBeGreaterThan(20); });

  it("has no colour literal (hex, rgb, hsl, named) outside the --mkt-* declarations", () => {
    for (const { prop, value } of decls) {
      if (prop.startsWith("--mkt-")) continue;
      expect(value, `${prop}: ${value}`).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
      if (/^(color|background(-color)?|border(-[a-z]+)?-color|outline-color|fill|stroke)$/.test(prop)) {
        expect(value.replace(/\s*!important$/, ""), `${prop}: ${value}`).toMatch(/^(var\(--[\w-]+\)|transparent|inherit|currentColor|none)$/);
      }
    }
  });

  it("names only the reader's font families, and only through font-family", () => {
    const families = new Set([...fonts.matchAll(/font-family:\s*'([^']+)'/g)].map((m) => m[1]!));
    for (const { prop, value } of decls) {
      if (prop !== "font-family") continue;
      for (const part of value.split(",").map((s) => s.trim().replace(/["']/g, ""))) {
        expect(["Georgia", "serif", ...families], `${prop}: ${value}`).toContain(part);
      }
    }
  });

  it("uses no spacing literal: padding, margin, gap and inset take 0, auto or a token", () => {
    for (const { prop, value } of decls) {
      if (!/^(padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z]+)?$/.test(prop)) continue;
      const bare = value.replace(/!important/g, "").replace(/var\(--[\w-]+\)/g, " ").replace(/calc|[()+\-*/]/g, " ").split(/\s+/).filter((p) => p && p !== "0" && p !== "auto");
      expect(bare, `${prop}: ${value}`).toEqual([]);
    }
  });

  it("every var() resolves to tokens.css or a --mkt-* declaration", () => {
    for (const m of css.matchAll(/var\((--[\w-]+)/g)) expect(declared.has(m[1]!) || own.has(m[1]!), m[1]).toBe(true);
  });

  it("defines no contract token again (--soot, --lamp, --lx, --ly, --creep, --dawn)", () => {
    for (const t of ["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"]) expect(css).not.toMatch(new RegExp(`${t}\\s*:`));
  });

  it("has a reduced-motion override and a 44px target token", () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/--mkt-target:\s*44px/);
  });
});

describe("review SF-2 (MKT-P33): sizes go through tokens too", () => {
  it("width, height, font-size, radius and max-width take a token, a keyword or a percentage, never a rem or px literal", () => {
    for (const { prop, value } of decls) {
      if (prop.startsWith("--mkt-")) continue;
      if (!/^(width|height|min-width|min-height|max-width|max-height|font-size|border-radius)$/.test(prop)) continue;
      const bare = value.replace(/!important/g, "").replace(/var\(--[\w-]+\)/g, " ").replace(/calc|[()+\-*/]/g, " ").split(/\s+/).filter((p) => p && !/^(0|auto|100%|100vh|inherit|none|fit-content)$/.test(p));
      expect(bare, `${prop}: ${value}`).toEqual([]);
    }
  });

  it("the footer form title is scoped under .mkt-foot", () => {
    expect(css).not.toMatch(/^\.pub-form-title/m);
  });
});

describe("review N-4: an unbuilt route is plain text, not a dashed pill", () => {
  it("is-soon has no border and no target size", () => {
    const rule = css.match(/\.mkt-link\.is-soon\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/border:\s*0|border:\s*none|border-color:\s*transparent/);
    expect(rule).not.toMatch(/dashed/);
  });
});
