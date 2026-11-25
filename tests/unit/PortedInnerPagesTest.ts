// PACK 5.1 (PACK-R6.1, PACK-R6.4; PACK-P14, PACK-P13). The overflow menu, source sheet, packet dialog, share dialog and report
// sheet are ported from mocks/theater/: every id, data attribute and token they use there exists in the app's stage markup and CSS.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const mockHtml = read("mocks/theater/index.html");
const mockCss = read("mocks/theater/motion-theater.css");
const stageHtml = read("src/stage/stage.html");
const appCss = ["src/stage/reader.css", "src/stage/reader-phone.css", "src/styles/tokens.css"].map(read).join("\n");

const block = (html: string, open: RegExp, close: string): string => {
  const m = open.exec(html);
  if (!m) return "";
  const end = html.indexOf(close, m.index);
  return html.slice(m.index, end + close.length);
};
const PAGES: Record<string, { open: RegExp; close: string }> = {
  "overflow menu": { open: /<[a-z]+[^>]*id="more-popover"/, close: "</ul>" },
  "source sheet": { open: /<dialog id="source-dialog"/, close: "</dialog>" },
  "share dialog": { open: /<dialog id="share-dialog"/, close: "</dialog>" },
  "packet and wordbook dialog": { open: /<dialog id="packet-dialog"/, close: "</dialog>" },
  "report sheet": { open: /<dialog id="report-dialog"/, close: "</dialog>" },
};
const idsOf = (s: string) => [...s.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] as string);
const classesOf = (s: string) => new Set([...s.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => (m[1] as string).split(/\s+/)));

describe("PACK-P14 the mock blocks are read", () => {
  for (const [name, p] of Object.entries(PAGES)) {
    it(`${name} is found in the mock and the app`, () => {
      expect(block(mockHtml, p.open, p.close).length, "mock").toBeGreaterThan(100);
      expect(block(stageHtml, p.open, p.close).length, "app").toBeGreaterThan(100);
    });
  }
});

describe("PACK-P14 every mock id exists in the app's page", () => {
  for (const [name, p] of Object.entries(PAGES)) {
    const ids = idsOf(block(mockHtml, p.open, p.close));
    it(`${name}: ${ids.length} ids`, () => {
      expect(ids.length).toBeGreaterThan(0);
      const app = idsOf(stageHtml);
      for (const id of ids) expect(app, `#${id}`).toContain(id);
    });
    it(`${name}: every mock class is used by the app block and styled`, () => {
      const appClasses = classesOf(block(stageHtml, p.open, p.close));
      for (const c of classesOf(block(mockHtml, p.open, p.close))) {
        expect(appClasses.has(c), `.${c} in app markup`).toBe(true);
        // Parity with the mock: a class the mock's CSS styles is styled in the app too (marker classes the mock never styles stay markers).
        if (mockCss.includes(`.${c}`)) expect(appCss, `.${c} styled`).toContain(`.${c}`);
      }
    });
  }
  it("the data-close-dialog hooks of the mock exist", () => {
    for (const m of mockHtml.matchAll(/data-close-dialog="([^"]+)"/g)) expect(stageHtml).toContain(`data-close-dialog="${m[1]}"`);
  });
});

describe("PACK-P14 tokens", () => {
  const root1 = /:root\s*\{([^}]*)\}/.exec(mockCss)?.[1] ?? "";
  const declared = [...root1.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1] as string);
  it("every token the mock declares on :root is declared in the app", () => {
    expect(declared.length).toBeGreaterThan(5);
    for (const t of declared) expect(appCss, t).toMatch(new RegExp(`${t}\\s*:`));
  });
  it("the six contract tokens are declared", () => {
    for (const t of ["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"]) expect(appCss, t).toMatch(new RegExp(`${t}\\s*:`));
  });
});
