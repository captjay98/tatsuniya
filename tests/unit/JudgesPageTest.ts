// JUDGE 2.1 (unit part). Requirements JUDGE-R1.1 to R1.7. Properties JUDGE-P1, JUDGE-P4.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { JudgesPage } from "../../src/lib/judges/JudgesPage";
import { stepHref, TOUR_FLAG_KEY, markTourSeen } from "../../src/lib/judges/tour-flag";
import { TOUR_STEPS, TOUR_END } from "../../src/lib/tour";
import { landingFor } from "../../src/lib/shelf-data";

const facts = {
  generatedFrom: "filesystem" as const,
  counts: { specs: 10, hooks: 22, agents: 16, skills: 21, steering: 20, workflows: 8 },
  gate: { ranAt: null, results: [{ command: "node scripts/verify-tales.mjs", exit: null }, { command: "node scripts/kiro-ready.mjs", exit: 0 }] },
};
const html = (f: unknown = facts) => renderToStaticMarkup(createElement(JudgesPage, { facts: f as never }));
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("the page and drawer", () => {
  it("has the mock's ids and four steps as links of the tour data, each with a 44 px class", () => {
    const h = html();
    for (const id of ["btn-judge-tour", "judge-drawer", "close-judge-tour"]) expect(h).toContain(`id="${id}"`);
    expect(h).toContain('aria-expanded="true"');
    expect(h).toContain('aria-controls="judge-drawer"');
    const hrefs = [...h.matchAll(/class="judge-jump"[^>]*href="([^"]+)"|href="([^"]+)"[^>]*class="judge-jump"/g)].map((m) => (m[1] ?? m[2])!.replace(/&amp;/g, "&"));
    expect(hrefs).toEqual(TOUR_STEPS.map(stepHref));
  });

  it("step links go to the auta-dodo reader with the step id and the beat", () => {
    expect(stepHref(TOUR_STEPS[0]!)).toBe("/tales/auta-dodo/read?tour=gate&beat=1");
    expect(stepHref(TOUR_STEPS[3]!)).toBe("/tales/auta-dodo/read?tour=full-dark&beat=8");
  });

  it("ends with the shelf link, the honest sentence and the three free tales", () => {
    const h = html();
    expect(h).toContain(`href="${TOUR_END.href}"`);
    const t = text(h);
    expect(t).toContain("Seven tales, with more to come");
    for (const f of TOUR_END.freeTales) expect(t).toContain(f.title);
    expect(t).not.toMatch(/\b(?:ten|10)\s+(?:folk[-\s])?(?:tales|stories)\b/i);
  });

  it("SF-2: a free tale with no reader is marked Coming, and only a readable one links to its reader", () => {
    const h = html();
    for (const f of TOUR_END.freeTales) {
      const l = landingFor(f.id)!;
      const item = h.split(`data-free-tale="${f.id}"`)[1]!.split("</li>")[0]!;
      if (l.readHref) expect(item).toContain(`href="${l.readHref}"`);
      else {
        expect(item).toContain("Coming");
        expect(item).not.toContain("href=");
      }
    }
    expect(text(h)).not.toMatch(/download/i);
  });

  it("is noindex-ready: carries no analytics script and no external link", () => {
    const h = html();
    expect(h).not.toContain("<script");
    for (const m of h.matchAll(/(?:href|src)="(https?:[^"]+)"/g)) expect(m[1]).toBe("never");
  });
});

describe("the facts summary (JUDGE-R1.3, R1.4)", () => {
  it("prints each count from the facts and 'not run' for a command with no exit", () => {
    const t = text(html());
    for (const [k, v] of Object.entries(facts.counts)) expect(t).toContain(`${v} ${k}`);
    expect(t).toMatch(/node scripts\/verify-tales\.mjs[^.]*not run/);
    expect(t).toMatch(/node scripts\/kiro-ready\.mjs[^.]*exit 0/);
  });

  it("with no recorded run says the gate was not run", () => {
    expect(text(html())).toMatch(/Gate: not run/);
  });

  it("shows no number when the facts are unavailable", () => {
    const t = text(html(null));
    expect(t).toContain("facts unavailable");
    expect(t).not.toMatch(/\b\d+ (?:specs|hooks|agents|skills|steering|workflows)\b/);
  });

  it("shows no number for malformed facts", () => {
    expect(text(html({ counts: { specs: "x" } }))).toContain("facts unavailable");
  });
});

describe("only a local flag is stored (JUDGE-P4)", () => {
  it("markTourSeen writes one key, tatsuniya.tour.v2, with { seen: true }", () => {
    const store = new Map<string, string>();
    markTourSeen({ setItem: (k, v) => void store.set(k, v) });
    expect([...store.keys()]).toEqual([TOUR_FLAG_KEY]);
    expect(TOUR_FLAG_KEY).toBe("tatsuniya.tour.v2");
    expect(JSON.parse(store.get(TOUR_FLAG_KEY)!)).toEqual({ seen: true });
  });
  it("a blocked store never throws", () => {
    expect(() => markTourSeen({ setItem: () => { throw new Error("blocked"); } })).not.toThrow();
  });
});
