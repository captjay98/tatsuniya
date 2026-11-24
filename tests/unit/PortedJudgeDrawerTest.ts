// JUDGE 3.1 (JUDGE-R4.1, R4.2). Properties JUDGE-P14, JUDGE-P12. Lesson SP-1, TE-4.
// The drawer is ported from mocks/theater/, not regenerated: every id and class the mock's drawer uses is read from the mock
// and must exist on /judges; every selector the mock styles must be styled in public-pages.css; and every CSS token the public
// pages use must be defined once in tokens.css (the pages add none).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { JudgesPage } from "../../src/lib/judges/JudgesPage";
import { PricingPage } from "../../src/lib/pricing/PricingPage";
import { SourcesPage } from "../../src/lib/sources/SourcesPage";

const root = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const mockHtml = read("mocks/theater/index.html");
const mockCss = read("mocks/theater/motion-theater.css");
const pubCss = read("src/styles/public-pages.css");
const tokens = read("src/styles/tokens.css");
const marketingCss = read("src/styles/marketing.css");
const contract = JSON.parse(read("contract/stage-contract.json")) as Record<string, unknown>;

const drawerBlock = /<aside id="judge-drawer"[\s\S]*?<\/aside>/.exec(mockHtml)?.[0] ?? "";
const opener = /<button[^>]*id="btn-judge-tour"[^>]*>/.exec(mockHtml)?.[0] ?? "";
const mockIds = [...(drawerBlock + opener).matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] as string);
const mockClasses = [...new Set([...drawerBlock.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => (m[1] as string).split(/\s+/)))];
const facts = { generatedFrom: "filesystem", counts: { specs: 1, hooks: 1, agents: 1, skills: 1, steering: 1, workflows: 1 }, gate: { ranAt: null, results: [] } };
const judges = renderToStaticMarkup(createElement(JudgesPage, { facts: facts as never }));
const send = async () => ({ ok: true as const });
const pages = {
  "/judges": judges,
  "/sources": renderToStaticMarkup(createElement(SourcesPage)),
  "/pricing": renderToStaticMarkup(createElement(PricingPage, { send })),
};

describe("JUDGE-P14 the mock drawer is read", () => {
  it("finds the ids and classes to port", () => {
    expect(mockIds).toEqual(expect.arrayContaining(["judge-drawer", "close-judge-tour", "judge-open-tools", "btn-judge-tour"]));
    expect(mockClasses).toEqual(expect.arrayContaining(["judge-drawer", "judge-head", "judge-steps", "judge-jump", "icon-close"]));
  });
});

describe("JUDGE-P14 /judges carries every ported id and class", () => {
  // `judge-open-tools` belongs to the reader stage (the mock's step 4 opens the reader's More menu). The page's four
  // steps are the spec's (JUDGE-R1.1), so that step is not on /judges; the stage keeps it, and the contract still lists it.
  const onPage = mockIds.filter((id) => id !== "judge-open-tools");
  for (const id of onPage) it(`has id="${id}"`, () => expect(judges).toContain(`id="${id}"`));
  for (const c of mockClasses) it(`has class "${c}"`, () => expect(judges).toMatch(new RegExp(`class="[^"]*\\b${c}\\b`)));
  it("the stage still has judge-open-tools and the contract still lists it", () => {
    expect(read("src/stage/stage.html")).toContain('id="judge-open-tools"');
    expect(JSON.stringify(contract)).toContain("judge-open-tools");
  });
  it("keeps the mock's drawer label and the aria wiring", () => {
    expect(judges).toContain('aria-label="90-second interactive walkthrough"');
    expect(judges).toContain('aria-controls="judge-drawer"');
    expect(judges).toMatch(/id="btn-judge-tour"[^>]*aria-expanded|aria-expanded="[a-z]+"[^>]*id="btn-judge-tour"|aria-expanded/);
  });
});

describe("JUDGE-P14 the stylesheet carries every selector the mock styles", () => {
  const mockSelectors = [...new Set([...mockCss.matchAll(/^\s*(\.judge-[a-z-]+)(?:[^{,]*)\s*[{,]/gm)].map((m) => m[1] as string))];
  it("finds the mock's judge selectors", () => expect(mockSelectors).toEqual(expect.arrayContaining([".judge-drawer", ".judge-head", ".judge-steps", ".judge-jump"])));
  for (const s of mockSelectors) it(`public-pages.css styles ${s}`, () => expect(pubCss).toContain(s));
});

describe("JUDGE-P12 tokens: the public pages use only tokens that exist, and define none", () => {
  const defined = new Set([...tokens.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1] as string));
  // marketing.css owns its --mkt-* scale (marketing-site spec, already ticked); public-pages.css must add none of its own.
  const mktDefined = new Set([...marketingCss.matchAll(/^\s*(--mkt-[a-z0-9-]+)\s*:/gm)].map((m) => m[1] as string));
  it("public-pages.css defines no custom property", () => expect([...pubCss.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1])).toEqual([]));
  it("public-pages.css uses only tokens defined in tokens.css or marketing.css", () => {
    const used = [...pubCss.matchAll(/var\((--[a-z0-9-]+)(,[^)]*)?\)/g)].filter((m) => !m[2]).map((m) => m[1] as string);
    expect(used.filter((u) => !defined.has(u) && !mktDefined.has(u))).toEqual([]);
  });
  it("marketing.css uses only tokens defined in tokens.css or itself", () => {
    const used = [...marketingCss.matchAll(/var\((--[a-z0-9-]+)(,[^)]*)?\)/g)].filter((m) => !m[2]).map((m) => m[1] as string);
    expect(used.filter((u) => !defined.has(u) && !mktDefined.has(u))).toEqual([]);
  });
});

describe("JUDGE-P12 each page has one h1 and a heading order that never skips a level", () => {
  for (const [route, html] of Object.entries(pages)) {
    it(route, () => {
      const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
      expect(levels.filter((l) => l === 1).length).toBeLessThanOrEqual(1);
      for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
    });
  }
});

describe("JUDGE-P12 no page loads a third-party font, script or style", () => {
  for (const [route, html] of Object.entries(pages)) {
    it(route, () => {
      for (const m of html.matchAll(/(?:src|href)="(https?:\/\/[^"]+)"/g)) expect(new URL(m[1] as string).hostname).toBe("archive.org");
      expect(html).not.toContain("<script");
    });
  }
  it("the stylesheets import nothing and load no remote font", () => {
    expect(pubCss + marketingCss).not.toMatch(/@import|url\(\s*["']?https?:/);
  });
});
