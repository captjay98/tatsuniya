// Review R-6 of marketing-site 5.1 to 5.4 (MKT-R13, `homeJsGzipBytes`): the home page must not load the hero, the trailer or the
// waitlist form's schema (zod) up front. Reads the BUILT home page (dist/client/index.html), so run `npm run build` first; a missing
// build fails loudly and is never a skip (TE-5, TE-7).
// Only the chunks named by the home HTML (script and modulepreload tags) count as its initial JS. A chunk reached by a dynamic
// import() is fetched after hydration and is not in that list.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = path.resolve(__dirname, "../..");
const DIST = path.join(ROOT, "dist/client");

function initialChunks(): string[] {
  const file = path.join(DIST, "index.html");
  if (!fs.existsSync(file)) throw new Error("dist/client/index.html is missing: run `npm run build` first");
  const html = fs.readFileSync(file, "utf8");
  const hrefs = [...html.matchAll(/(?:href|src)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]!);
  return [...new Set(hrefs)];
}
const body = (href: string) => fs.readFileSync(path.join(DIST, href), "utf8");

describe("the home page's initial JS (R-6)", () => {
  const chunks = initialChunks();

  it("the build lists at least the entry chunk", () => {
    expect(chunks.length).toBeGreaterThan(0);
  });

  it("does not include the lamp hero code (it is lazy)", () => {
    expect(chunks.filter((c) => body(c).includes("setPointerCapture"))).toEqual([]);
  });

  it("does not include the trailer or hero sound code (it is lazy)", () => {
    expect(chunks.filter((c) => body(c).includes("AudioContext"))).toEqual([]);
  });

  it("does not include the schema library behind the waitlist form (it is lazy)", () => {
    expect(chunks.filter((c) => body(c).includes("invalid_type"))).toEqual([]);
  });

  it("reports the size so a reader of the test output can see the total", () => {
    const total = chunks.reduce((n, c) => n + zlib.gzipSync(fs.readFileSync(path.join(DIST, c)), { level: 9 }).length, 0);
    console.log(`home initial JS: ${chunks.length} chunks, ${total} bytes gzipped`);
    expect(total).toBeGreaterThan(0);
  });
});
