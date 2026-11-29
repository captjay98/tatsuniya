// Home without a header bar (owner ruling 27 Nov 2026, docs/spec-issues.md "Home without a header bar"). The home page opens on two
// ember eyes and the storyteller's call alone; the eyes open the five page links, and two more pairs wait in the dark (owner, 27 Nov:
// the tale list and the sentence were dropped, the hero was congested). Other routes keep
// the shared bar. The browser half (layout, motion, the eyes menu) is tests/e2e/home-night-head.spec.ts.
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MarketingLayout, NAV_LINKS } from "../../src/lib/marketing/MarketingLayout";
import { NightHead } from "../../src/lib/marketing/NightHead";
import { NIGHT } from "../../src/content/marketing/night";
import { HERO } from "../../src/content/marketing/hero";
import { GATE_CALL } from "../../src/stage/gate.js";
import { checkHtml, normaliseHausa, RITUAL_LINES } from "../../src/content/marketing/lib/label-guard";

const text = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const hrefsOf = (html: string) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]!);

describe("the home night head", () => {
  const head = renderToStaticMarkup(createElement(NightHead));

  it("MarketingLayout given a head renders it instead of the shared bar, and keeps the skip link, main and footer", () => {
    const out = renderToStaticMarkup(createElement(MarketingLayout, { head: createElement(NightHead) }, createElement("h1", null, "T")));
    expect(out).not.toContain('class="mkt-head"');
    expect(out).not.toContain('class="mkt-brand"');
    expect(out).not.toMatch(/>Read free</);
    expect(out).toContain('class="mkt-skip"');
    expect(out).toMatch(/<header class="mkt-night"/);
    expect(out).toMatch(/<main id="main"/);
    expect(out).toContain('class="mkt-foot"');
    expect(out.indexOf('class="mkt-skip"')).toBeLessThan(out.indexOf('class="mkt-night"'));
  });

  it("without a head the other routes get the same night head, with a home link first (28 Nov 2026: the old bar is gone)", () => {
    const out = renderToStaticMarkup(createElement(MarketingLayout, null, createElement("h1", null, "T")));
    expect(out).toContain('class="mkt-night mkt-night-page"');
    expect(out).toContain('<a href="/">Tatsuniya</a>');
    expect(out).not.toContain("mkt-head");
    expect(out).not.toContain("mkt-brand");
  });

  it("the call opens the reader's own call, is the ritual line the label guard allows, and is marked as Hausa", () => {
    expect(GATE_CALL.toLowerCase().startsWith(normaliseHausa(NIGHT.call))).toBe(true);
    expect(RITUAL_LINES).toContain(normaliseHausa(NIGHT.call));
    expect(head).toContain(`<span class="mkt-night-call" lang="ha">${NIGHT.call}</span>`);
    expect(checkHtml(head)).toEqual([]);
  });

  it("the head is the call alone: no sentence, no tale count, no free link, no word-by-word spans (owner, 27 Nov)", () => {
    expect(Object.keys(NIGHT)).not.toContain("sentence");
    expect(Object.keys(NIGHT)).not.toContain("free");
    expect(head).not.toMatch(/class="mkt-w[" ]/);
    expect(head).not.toContain("mkt-night-free");
    expect(text(head)).not.toMatch(/Night has come|waiting in the dark|Read one free/);
    expect(head).toMatch(/<p class="mkt-night-say"><span class="mkt-night-call" lang="ha">Ga ta nan\.<\/span><\/p>/);
  });

  it("the eyes are a details menu (no script needed) named Pages, holding exactly the five page links and never /judges", () => {
    expect(head).toMatch(/<details class="mkt-eyes"><summary class="mkt-eyes-summary">/);
    const summary = head.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)![1]!;
    // The cue word (Pages while shut; marketing.css draws Close while open) is visible but aria-hidden: the name stays "Pages" for assistive tech.
    expect(summary.match(/<span class="mkt-eyes-cue" aria-hidden="true">([^<]*)<\/span>/g)).toHaveLength(1);
    expect(summary).toContain(`aria-hidden="true">${NIGHT.eyesCue}</span>`);
    expect(text(summary.replace(/<span class="mkt-eyes-cue" aria-hidden="true">[^<]*<\/span>/g, ""))).toBe(NIGHT.eyesLabel);
    expect(summary).toMatch(/class="mkt-eyes-pair" aria-hidden="true"/);
    expect(head).toMatch(/<nav aria-label="Pages" class="mkt-eyes-sheet">/);
    expect(hrefsOf(head)).toEqual(NAV_LINKS.map((l) => l.href));
    expect(hrefsOf(head).filter((h) => h.startsWith("/judges"))).toEqual([]);
  });

  it("two more pairs wait in the dark: decorative, hidden from assistive tech, no links, no buttons, armed by CSS alone", () => {
    expect(head).toMatch(/<div class="mkt-watchers is-wait" aria-hidden="true">/);
    const layer = head.match(/<div class="mkt-watchers[^"]*" aria-hidden="true">([\s\S]*?)<\/div>/)![1]!;
    expect([...layer.matchAll(/class="mkt-watch" data-w="(\d)"/g)].map((m) => m[1])).toEqual(["1", "2"]);
    expect(layer).not.toMatch(/<(a|button|input)\b/);
    expect((layer.match(/class="mkt-eye"/g) ?? []).length).toBe(4);
  });

  it("the hero's notes are short: 'Night level.' then 'Content notes:' then the six notes, and the lamp, Calm and Sound share one row", () => {
    expect(HERO.levelNote).toBe("Night level.");
    expect(HERO.notesLead).toBe("Content notes:");
    const hero = readFileSync("src/lib/marketing/LampHero.tsx", "utf8");
    const tools = hero.match(/<div className="mkt-hero-tools">([\s\S]*?)\n\s*<\/div>/)![1]!;
    for (const k of ["HERO.light", "HERO.calm", "HERO.soundOn"]) expect(tools, k).toContain(k);
    const actions = hero.match(/<div className="mkt-hero-actions">([\s\S]*?)<\/div>/)![1]!;
    expect(actions).not.toContain("HERO.sound");
    expect(actions).toContain("HERO.primary");
  });

  it("the home route passes the night head, and the hero carries no tale list (owner, 27 Nov: it crowded the hero)", () => {
    const route = readFileSync("src/routes/index.tsx", "utf8");
    expect(route).toMatch(/<MarketingLayout send=\{send\} head=\{<NightHead \/>\}>/);
    expect(route).not.toMatch(/NightTales/);
    expect(Object.keys(NIGHT)).not.toContain("talesHeading");
    expect(renderToStaticMarkup(createElement(NightHead))).not.toContain("mkt-night-tales");
  });

  it("the first chunk stays small: the pointer, dodge and wait code is a separate module loaded on the first live input", () => {
    const head = readFileSync("src/lib/marketing/NightHead.tsx", "utf8");
    expect(head).toMatch(/import\("\.\/night-watch"\)/);
    expect(head).not.toMatch(/^import .* from "\.\/night-watch"/m);
  });
});
