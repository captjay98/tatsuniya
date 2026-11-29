// MKT 3.1 (MKT-R10.2, MKT-R10.3, MKT-R15.1, MKT-R15.2; MKT-P22, MKT-P33). The shared marketing shell.
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import { MarketingLayout, NAV_LINKS, FOOTER_LINKS } from "../../src/lib/marketing/MarketingLayout";
import { PublicShell } from "../../src/lib/public/PublicShell";
import { LABELS } from "../../src/content/marketing/labels";

const html = renderToStaticMarkup(createElement(MarketingLayout, { current: "pricing" }, createElement("h1", null, "A page")));
const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);

describe("MarketingLayout header and skip link (MKT-R15.1)", () => {
  it("opens with a skip link to the main landmark, and main has that id", () => {
    expect(html.indexOf("<a")).toBe(html.indexOf('<a class="mkt-skip"'));
    expect(html).toMatch(/<a class="mkt-skip" href="#main">Skip to content<\/a>/);
    expect(html).toMatch(/<main id="main"/);
  });

  it("has the call, the eyes, and exactly the five pages plus home in the sheet: no mark, no bar, no button", () => {
    expect(NAV_LINKS.map((l) => l.label)).toEqual(["Tales", "How it's made", "Pricing", "FAQ", "Sources"]);
    const head = html.split("<header")[1]!.split("</header>")[0]!;
    expect(head).toContain('class="mkt-night mkt-night-page"');
    expect(head).toContain("Ga ta nan.");
    const nav = head.split("<nav")[1]!.split("</nav>")[0]!;
    expect((nav.match(/<a /g) ?? []).length).toBe(6);
    expect(nav).toMatch(/<a href="\/">Tatsuniya<\/a>/);
    expect(html).not.toContain("mkt-brand");
    expect(html).not.toContain("mkt-head");
    expect(html).not.toContain("Read free");
  });

  it("links a route only once its file exists, and shows an unbuilt one as text (no dead link for the crawler)", () => {
    const file = (href: string) => (href === "/shelf" ? "src/routes/shelf/index.tsx" : `src/routes${href}/index.tsx`);
    for (const l of [...NAV_LINKS, ...FOOTER_LINKS]) {
      expect(l.built, `${l.href} built flag`).toBe(existsSync(file(l.href)));
      if (l.built) expect(html).toContain(`href="${l.href}"`);
      else { expect(html).not.toContain(`href="${l.href}"`); expect(html).toContain(`data-soon="${l.href}"`); }
    }
  });

  it("marks the current page and nothing else", () => {
    expect([...html.matchAll(/aria-current="page"/g)].length).toBe(1);
    expect(html).toMatch(/href="\/pricing" aria-current="page"/);
  });
});

describe("MarketingLayout footer (MKT-R10.2, R10.3)", () => {
  const footer = html.split("<footer")[1]!.split("</footer>")[0]!;
  it("links Sources and Press, states the licence and the honest labels", () => {
    expect(footer).toContain('href="/sources"');
    expect(footer).toMatch(/Press/);
    expect(footer).toMatch(/MIT/);
    expect(footer).toMatch(/public domain/);
    expect(footer).toContain("AI-assisted art");
    expect(footer).toContain("Modern Boko draft");
    expect(LABELS).toContain("AI-assisted art");
    expect(LABELS).toContain("Modern Boko draft");
  });
  it("never links /judges anywhere in the shell (MKT-P22)", () => {
    expect(hrefs.filter((h) => h?.startsWith("/judges"))).toEqual([]);
  });
  it("has no footer form unless a send function is given", () => {
    expect(html).not.toContain("<form");
  });
});

describe("the public pages sit in the same shell (MKT-R10.3)", () => {
  for (const page of ["judges", "sources", "pricing"] as const) {
    it(`${page}: same skip link, header, main and footer`, () => {
      const out = renderToStaticMarkup(createElement(PublicShell, { page, title: "T", lede: "L", children: createElement("p", null, "x") }));
      expect(out).toContain('class="mkt-skip"');
      expect(out).toContain('class="mkt-night mkt-night-page"');
      expect(out).toMatch(/<main id="main"/);
      expect(out).toContain('class="mkt-foot"');
      expect([...out.matchAll(/href="(\/judges[^"]*)"/g)]).toEqual([]);
      expect((out.match(/<h1/g) ?? []).length).toBe(1);
    });
  }
});
