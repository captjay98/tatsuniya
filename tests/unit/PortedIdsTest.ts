// LIB 5.1. Property LIB-P24 (ported, not regenerated). Requirement LIB-R9.1.
// Every id, data attribute and token the shelf, the tale landing page, the settings sheet and the pack controls take from
// mocks/theater/ exists in the BUILT pages (dist/client). Run `npm run build` first; a missing build fails loudly.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");
const mockHtml = read("mocks/theater/index.html");
const mockCss = read("mocks/theater/motion-theater.css");

// The settings dialog block of the mock: the source of the ids and attributes that must be ported.
const settingsBlock = /<dialog id="settings-dialog"[\s\S]*?<\/dialog>/.exec(mockHtml)?.[0] ?? "";
const mockIds = [...settingsBlock.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1] as string);
const mockSetAttrs = [...settingsBlock.matchAll(/\b(data-set-(?:fright|motion|speed))="([^"]+)"/g)].map((m) => `${m[1]}="${m[2]}"`);
// The button that opens the sheet in the mock.
const OPENER = "btn-settings";

const builtPage = (p: string): string => {
  const f = path.join(root, "dist/client", p, "index.html");
  if (!fs.existsSync(f)) throw new Error(`built page missing: ${f} (run npm run build)`);
  return fs.readFileSync(f, "utf8");
};

const PAGES = ["shelf", "tales/auta-dodo", "tales/gizo-greedy-birds"] as const;

describe("LIB-P24 the mock settings block is read", () => {
  it("finds the ids and attributes to port", () => {
    expect(mockIds).toEqual(expect.arrayContaining(["settings-dialog", "settings-title", "btn-loop-toggle", "chk-en", "chk-exam", "chk-sound"]));
    expect(mockSetAttrs).toEqual(expect.arrayContaining(['data-set-fright="gentle"', 'data-set-fright="night"', 'data-set-motion="reduce"', 'data-set-speed="1.15"']));
  });
});

describe("LIB-P24 built pages carry every ported id", () => {
  for (const page of PAGES) {
    describe(page, () => {
      const html = builtPage(page);
      for (const id of [...mockIds, OPENER]) it(`has id="${id}"`, () => expect(html).toContain(`id="${id}"`));
      for (const a of mockSetAttrs) it(`has ${a}`, () => expect(html).toContain(a));
      it("has the added Nightmare option (D15)", () => expect(html).toContain('data-set-fright="nightmare"'));
    });
  }

  it("pack controls sit on exactly the cards that have a Read link, and never on a Coming card", () => {
    const html = builtPage("shelf");
    const cards = html.split('<li class="shelf-card').slice(1);
    expect(cards.length).toBe(10);
    for (const c of cards) {
      const hasRead = c.includes('class="shelf-read"');
      expect(c.includes("data-pack-controls"), c.slice(0, 80)).toBe(hasRead);
      if (c.startsWith(" is-coming")) expect(hasRead).toBe(false);
    }
    expect(html).toContain('data-pack-controls="auta-dodo"');
  });

  it("the tale landing page carries pack controls where a reader exists", () => {
    expect(builtPage("tales/auta-dodo")).toContain('data-pack-controls="auta-dodo"');
    expect(builtPage("tales/gizo-greedy-birds")).not.toContain("data-pack-controls");
  });
});

describe("LIB-P24 tokens", () => {
  const rootBlock = /:root\s*\{([^}]*)\}/.exec(mockCss)?.[1] ?? "";
  const mockTokens = new Set([...rootBlock.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1] as string));
  const used = (file: string) => new Set([...read(file).matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1] as string));
  const builtCss = (): string => {
    const dir = path.join(root, "dist/client/assets");
    return fs.readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
  };

  for (const file of ["src/styles/shelf.css", "src/styles/settings.css"]) {
    it(`${file} uses only tokens that mocks/theater/motion-theater.css declares on :root`, () => {
      const u = used(file);
      expect(u.size).toBeGreaterThan(0);
      for (const t of u) expect(mockTokens.has(t), t).toBe(true);
    });
    it(`${file} tokens are declared in the built CSS`, () => {
      const css = builtCss();
      for (const t of used(file)) expect(css, t).toMatch(new RegExp(`${t}\\s*:`));
    });
  }
});
