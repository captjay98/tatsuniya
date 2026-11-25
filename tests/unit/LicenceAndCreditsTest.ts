// TATSU 3.1 (TATSU-R1.6, TATSU-R2.5, TATSU-R6.5): LICENSE is MIT, the Sources view names the public-domain texts,
// and README.md names the collectors.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { SourcesPage } from "../../src/lib/sources/SourcesPage";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const sources = renderToStaticMarkup(createElement(SourcesPage)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("licence and credits (TATSU 3.1)", () => {
  it("LICENSE is the MIT licence with a named holder and year", () => {
    const l = read("LICENSE");
    expect(l.split("\n")[0]?.trim()).toBe("MIT License");
    expect(l).toMatch(/^Copyright \(c\) \d{4} \S+/m);
    expect(l).toContain("Permission is hereby granted, free of charge");
    expect(l).toContain('THE SOFTWARE IS PROVIDED "AS IS"');
  });

  it("the Sources view says the source texts and scans are public domain and the repository is MIT", () => {
    expect(sources).toMatch(/source texts and their scans are in the public domain/);
    expect(sources).toContain("1913 and 1914");
    expect(sources).toContain("MIT licence");
  });

  it("the Sources view names the three books", () => {
    for (const title of ["Hausa Folk-Lore, Customs, Proverbs, Etc.", "Hausa Superstitions and Customs", "Hausa Folk-Tales"]) expect(sources).toContain(title);
  });

  it("README.md names both collectors, the teller and the licence", () => {
    const r = read("README.md");
    expect(r).toContain("R. S. Rattray");
    expect(r).toContain("A. J. N. Tremearne");
    expect(r).toContain("Malam Shaihu");
    expect(r).toMatch(/MIT/);
    expect(r).toMatch(/public-domain/);
  });
});
