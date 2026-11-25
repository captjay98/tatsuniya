// MKT 6.8 (MKT-R9.2, MKT-R9.3; MKT-P20). The contest is named on /press and nowhere else: the Costume Contest statement quotes
// the rules, the Bonus material (blog outline, #KiroweenHackathon26 post) is downloadable there, and no route claims a prize,
// a placing or a number of credits. Scanned twice: the source tree and the prerendered pages in dist/client.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import fs from "node:fs";
import path from "node:path";
import { PressPage } from "../../src/lib/marketing/PressPage";
import { CONTEST_QUOTE } from "../../src/content/marketing/press";

const CONTEST = /Costume Contest|KiroweenHackathon26/;
const CLAIM = /\b(prize|prizes|winner|won|winning|placed|placing|finalist|first place|runner[- ]up|ranked)\b|\d[\d,.]*\s*(?:kiro\s+)?credits?\b|\bcredits?\s*[:=]?\s*\d/i;
const PRESS_FILES = new Set(["src/lib/marketing/PressPage.tsx", "src/content/marketing/press.ts", "src/routes/press/index.tsx"]);

const html = renderToStaticMarkup(createElement(PressPage));
const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");

function walk(dir: string, ext: RegExp): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, ext));
    else if (ext.test(e.name)) out.push(p);
  }
  return out;
}

describe("the press page frames the entry", () => {
  it("says Tatsuniya is entered in the Kiroween 2026 Costume Contest and quotes the rules", () => {
    expect(CONTEST_QUOTE).toBe("a haunting user interface that's polished and unforgettable");
    expect(text).toMatch(/entered in the Kiroween 2026 Costume Contest/);
    expect(text).toContain(`"${CONTEST_QUOTE}"`);
  });

  it("links the two Bonus downloads, and the post's first words are the hashtag", () => {
    expect(html).toContain('href="/press/blog-outline.txt"');
    expect(html).toContain('href="/press/social-post.txt"');
    const post = fs.readFileSync("public/press/social-post.txt", "utf8");
    expect(post.startsWith("#KiroweenHackathon26")).toBe(true);
  });

  it("claims no prize, placing or number of credits, on the page or in the downloads", () => {
    expect(text).not.toMatch(CLAIM);
    for (const f of ["public/press/blog-outline.txt", "public/press/social-post.txt"]) expect(fs.readFileSync(f, "utf8"), f).not.toMatch(CLAIM);
  });
});

describe("no other route names the contest", () => {
  it("in the source: only the press files carry the words", () => {
    const hits = [...walk("src", /\.(tsx?|jsx?|json|css|html)$/), ...walk("public", /\.(html|json|webmanifest|txt|xml)$/)]
      .map((f) => f.split(path.sep).join("/"))
      .filter((f) => !PRESS_FILES.has(f) && !f.startsWith("public/press/"))
      .filter((f) => CONTEST.test(fs.readFileSync(f, "utf8")));
    expect(hits).toEqual([]);
  });

  it("in the prerendered pages: only dist/client/press carries the words", () => {
    const dist = process.env.TATSU_DIST_SNAPSHOT ?? "dist/client";
    expect(fs.existsSync(path.join(dist, "index.html")), "dist/client is missing: run `npm run build` first (TE-5: never skipped silently)").toBe(true);
    const pages = walk(dist, /\.html$/).map((f) => path.relative(dist, f).split(path.sep).join("/"));
    expect(pages.length).toBeGreaterThan(5);
    const hits = pages.filter((p) => !p.startsWith("press/") && CONTEST.test(fs.readFileSync(path.join(dist, p), "utf8")));
    expect(hits).toEqual([]);
    for (const p of pages) expect(fs.readFileSync(path.join(dist, p), "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " "), p).not.toMatch(CLAIM);
  });
});
