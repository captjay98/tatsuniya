// MKT 6.1 (MKT-R4.3, MKT-R4.4, MKT-R7.1; MKT-P8, MKT-P15). One tiers module feeds the home page and /pricing, so the two cannot disagree.
// The home sections after the hero come in the order of MKT-R2.7: trailer, how it works, the tales, the tiers, the closing action.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { TIERS, NOTHING_CHARGED, freeTierSlugs } from "../../src/content/marketing/tiers";
import { HowItWorks, HomeTales, HomeTiers, HomeClosing } from "../../src/lib/marketing/HomeSections";
import { PricingPage } from "../../src/lib/pricing/PricingPage";
import { FREE_TIER } from "../../scripts/lib/catalogue.mjs";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const send = async () => ({ ok: true as const });
const pricing = text(renderToStaticMarkup(createElement(PricingPage, { send })));
const tiersHtml = renderToStaticMarkup(createElement(HomeTiers));

describe("MKT-P8: the three tiers", () => {
  it("are Free, Night Edition (a waitlist) and Course Licence (an inquiry), in that order", () => {
    expect(TIERS.map((t) => t.id)).toEqual(["free", "night-edition", "course-licence"]);
    expect(TIERS.map((t) => t.name)).toEqual(["Free", "Night Edition", "Course Licence"]);
    expect(TIERS[1]!.kind).toBe("waitlist");
    expect(TIERS[2]!.kind).toBe("inquiry");
  });

  it("the free tier is the catalogue's free tales, and no tier states a price", () => {
    expect(freeTierSlugs()).toEqual([...FREE_TIER]);
    for (const t of TIERS) expect(`${t.name} ${t.includes}`).not.toMatch(/[$£€₦]|\d|per (month|year)|\bprice of\b/i);
  });

  it("/pricing prints every tier's sentence from the same module", () => {
    for (const t of TIERS) expect(pricing).toContain(t.includes);
    expect(pricing).toContain(NOTHING_CHARGED);
  });

  it("the home tiers section prints the same sentences, 'Nothing is charged.', and links each tier to /pricing", () => {
    const t = text(tiersHtml);
    for (const tier of TIERS) {
      expect(t).toContain(tier.name);
      expect(t).toContain(tier.includes);
    }
    expect(t).toContain(NOTHING_CHARGED);
    expect(NOTHING_CHARGED).toBe("Nothing is charged.");
    const hrefs = [...tiersHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.filter((h) => h!.startsWith("/pricing")).length).toBeGreaterThanOrEqual(2);
    expect(tiersHtml).not.toMatch(/<form|<input/);
  });
});

describe("MKT-P15: the sections", () => {
  const how = renderToStaticMarkup(createElement(HowItWorks));
  const tales = renderToStaticMarkup(createElement(HomeTales));
  const closing = renderToStaticMarkup(createElement(HomeClosing));

  it("how it works has four steps, each with a labelled picture", () => {
    expect((how.match(/<li[ >]/g) ?? []).length).toBe(4);
    expect((how.match(/<figure /g) ?? []).length).toBe(4);
    expect(checkHtml(how)).toEqual([]);
    expect(how).toContain("AI-assisted art");
    expect(how).toContain("Public domain scan");
  });

  it("the tales section has ten cards, seven launch and three Coming, and says 'seven tales, with more to come'", () => {
    expect((tales.match(/data-tale-card="/g) ?? []).length).toBe(10);
    expect((tales.match(/data-launch="locked"/g) ?? []).length).toBe(7);
    expect((tales.match(/data-launch="stretch"/g) ?? []).length).toBe(3);
    expect(text(tales)).toMatch(/Seven tales, with more to come/);
    expect(text(tales)).not.toMatch(/\bten tales\b/i);
    expect(checkHtml(tales)).toEqual([]);
  });

  it("every step picture exists on disk, and the step-four scan is the page beat one cites", async () => {
    const fs = await import("node:fs");
    const { HOME } = await import("../../src/content/marketing/home");
    for (const s of HOME.how.steps) {
      expect(fs.existsSync(`public/${s.media.webp}`), s.media.webp).toBe(true);
      if (s.media.avif) expect(fs.existsSync(`public/${s.media.avif}`), s.media.avif).toBe(true);
    }
    const tale = JSON.parse(fs.readFileSync("public/data/tales/auta-dodo.json", "utf8"));
    const scan = HOME.how.steps[3]!.media.webp;
    expect(tale.beats[0].sourcePage).toContain(scan.match(/-p(\d+)\.webp$/)![1]!);
    // each plate alt is the tale's own alt text, word for word (PL-9)
    for (const s of HOME.how.steps.filter((x) => x.media.kind === "plate")) {
      const id = s.media.webp.match(/auta-dodo\/([a-z]+)\.webp$/)![1]!;
      // Review S-3 (PL-6, PL-9): lair.webp is the base plate (since 3 Dec 2026 it shows a night-ogre; the lamp-revealed shape is a separate
      // cutout the reader adds), so the home alt is the scene alt without the cutout sentence. Every other plate keeps the scene alt word for word.
      if (id === "lair") expect(tale.scenes[id].alt.startsWith(s.media.alt)).toBe(true);
      else expect(s.media.alt).toBe(tale.scenes[id].alt);
    }
  });

  it("the closing action is the filled button to the shelf, worded apart from the hero's 'Read a tale free'", () => {
    expect(closing).toMatch(/<a class="mkt-button" href="\/shelf">Start reading<\/a>/);
    expect(closing).not.toContain("Read a tale free");
  });

  it("every section has an h2 and an id the page can link to", () => {
    for (const [html, id] of [[how, "how-it-works"], [tales, "tales"], [tiersHtml, "tiers"], [closing, "closing"]] as const) {
      expect(html).toContain(`id="${id}"`);
      expect(html).toMatch(/<h2[ >]/);
      expect(html).not.toMatch(/<h1[ >]/);
    }
  });
});
