// D41 (docs/decisions.md): the "Blood & Ash" palette and the sharp-edged chrome.
// The six contract tokens keep their names; only values change. Text keeps WCAG AA on the new surfaces.
// Edges: pill chrome (999px, 22px and other large radii) is replaced by --edge; only dots, eyes and rings stay round.
import { describe, expect, it } from "vitest";
import fs from "node:fs";

const read = (p: string) => fs.readFileSync(p, "utf8");
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = strip(read("src/styles/tokens.css"));
const val = (name: string): string => {
  const m = tokens.match(new RegExp(`${name}\\s*:\\s*([^;]+);`));
  if (!m) throw new Error(`${name} is not declared in tokens.css`);
  return m[1]!.trim();
};

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };

describe("D41 palette", () => {
  it("uses the owner's six values", () => {
    expect(val("--soot")).toBe("#030304");
    expect(val("--soot-2")).toBe("#0a0909");
    expect(val("--bone")).toBe("#e2dcd2");
    expect(val("--bone-dim")).toBe("#8a8177");
    expect(val("--blood")).toBe("#a61e17");
    expect(val("--tallow")).toBe("#c87d32");
    expect(val("--lamp")).toBe("#c87d32");
    expect(val("--ink-line")).toBe("rgba(166, 30, 23, 0.42)");
  });

  it("keeps the six contract tokens declared", () => {
    for (const t of ["--soot", "--lamp", "--lx", "--ly", "--creep", "--dawn"]) expect(tokens).toMatch(new RegExp(`${t}\\s*:`));
  });

  it("text stays at WCAG AA (4.5:1) on both surfaces", () => {
    for (const bg of [val("--soot"), val("--soot-2")]) {
      for (const fg of ["--bone", "--bone-dim", "--lamp", "--lamp-hot", "--ochre", "--blood-text"]) {
        expect(ratio(val(fg), bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("the browser theme colour is the void", () => {
    expect(read("src/routes/__root.tsx")).toContain('content: "#030304"');
    const m = JSON.parse(read("public/manifest.webmanifest"));
    expect(m.theme_color).toBe("#030304");
    expect(m.background_color).toBe("#030304");
  });

  it("the reader's ambient floor keeps moody chiaroscuro art visible outside the lamp (0.30 to 0.55)", () => {
    const cfg = JSON.parse(read("config/reader.json"));
    expect(cfg.ambientFloor).toBeGreaterThanOrEqual(0.3);
    expect(cfg.ambientFloor).toBeLessThanOrEqual(0.55);
    expect(read("src/stage/reader-phone.css")).toMatch(/--ambient-floor:\s*0\.[345]\d?\b/);
  });
});

// --- edges -------------------------------------------------------------------------------------------------------
const SHEETS = ["src/styles/marketing.css", "src/styles/public-pages.css", "src/styles/shelf.css", "src/styles/settings.css", "src/stage/reader.css", "src/stage/reader-phone.css"];
const ROUND_BY_DESIGN = /dot|eye|ring|circle|stone-dot|hotspot|swatch|knob|spinner|ember|pop-close|icon-close/;
const radiusPx = (v: string): number => (v.includes("%") ? 9999 : parseFloat(v.replace("px", "")) || 0);

function rules(css: string) {
  const out: { sel: string; body: string }[] = [];
  for (const m of strip(css).matchAll(/([^{}@][^{}]*)\{([^{}]*)\}/g)) out.push({ sel: m[1]!.trim(), body: m[2]! });
  return out;
}

describe("D41 sharp edges", () => {
  it("--edge is a small radius and --mkt-radius no longer rounds the marketing chrome", () => {
    expect(radiusPx(val("--edge"))).toBeLessThanOrEqual(4);
    expect(radiusPx(strip(read("src/styles/marketing.css")).match(/--mkt-radius:\s*([^;]+);/)![1]!)).toBeLessThanOrEqual(4);
  });

  for (const file of SHEETS) {
    it(`${file}: every large radius is either a dot or restated with var(--edge) in the D41 block`, () => {
      const css = read(file);
      const all = rules(css);
      const block = css.split("/* D41 edges")[1] ? "/* D41 edges" + css.split("/* D41 edges")[1] : "";
      const overridden = new Set<string>();
      for (const r of rules(block)) if (/border-radius:\s*(var\(--edge\)|[0-4]px)\s*;/.test(r.body)) for (const s of r.sel.split(",")) overridden.add(s.trim().replace(/^html\s+/, ""));
      const missing: string[] = [];
      for (const r of all) {
        const m = r.body.match(/border-radius:\s*([^;]+);/);
        if (!m || m[1]!.includes("var(")) continue;
        const px = Math.max(...m[1]!.trim().split(/\s+/).map(radiusPx));
        if (px < 10) continue;
        for (const s of r.sel.split(",").map((x) => x.trim())) {
          if (ROUND_BY_DESIGN.test(s)) continue;
          if (!overridden.has(s)) missing.push(`${s} { ${m[1]} }`);
        }
      }
      expect(missing).toEqual([]);
    });
  }
});
