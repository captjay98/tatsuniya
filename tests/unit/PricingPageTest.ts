// JUDGE 2.4. Requirements JUDGE-R3.1 to R3.6. Properties JUDGE-P8, JUDGE-P10 (static part), JUDGE-P13 (state messages).
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { PricingPage } from "../../src/lib/pricing/PricingPage";
import { WaitlistForm } from "../../src/lib/pricing/WaitlistForm";
import { FORM_MESSAGES } from "../../src/lib/pricing/waitlist-form";
import { SHELF_ENTRIES, landingFor } from "../../src/lib/shelf-data";
import { FREE_TIER } from "../../scripts/lib/catalogue.mjs";

const send = async () => ({ ok: true as const });
const html = renderToStaticMarkup(createElement(PricingPage, { send }));
const text = html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ");

describe("tiers come from the catalogue (JUDGE-P8)", () => {
  it("the free list equals the free entries of the catalogue, in build order, and names the three free tales", () => {
    const free = SHELF_ENTRIES.filter((e) => e.free).map((e) => e.slug);
    expect(free).toEqual([...FREE_TIER]);
    const listed = [...html.matchAll(/data-free-tale="([^"]+)"/g)].map((m) => m[1]);
    expect(listed).toEqual(free);
    for (const e of SHELF_ENTRIES.filter((e) => e.free)) expect(text).toContain(e.title.en);
  });

  it("SF-2: a free tale with no reader is shown as Coming, a readable one links to its reader, and nothing offers a download", () => {
    for (const e of SHELF_ENTRIES.filter((e) => e.free)) {
      const l = landingFor(e.slug)!;
      const item = html.split(`data-free-tale="${e.slug}"`)[1]!.split("</li>")[0]!;
      if (l.readHref) expect(item).toContain(`href="${l.readHref}"`);
      else {
        expect(item).toContain("Coming");
        expect(item).not.toContain("href=");
      }
    }
    expect(text).not.toMatch(/download/i);
  });

  it("presents the Night Edition as a seven-tale waitlist and the Course Licence as an inquiry", () => {
    expect(text).toMatch(/Night Edition/);
    expect(text).toMatch(/Course Licence/);
    expect(text).toMatch(/Seven tales, with more to come/);
    expect(text).toMatch(/seven-tale/);
    expect(html).toContain('id="waitlist-night-edition"');
    expect(html).toContain('id="waitlist-course-licence"');
    expect(html.match(/<form\b/g)).toHaveLength(2);
  });

  it("the course form requires an institution; the night form has none", () => {
    const night = html.split('id="waitlist-night-edition"')[1]!.split("</form>")[0]!;
    const course = html.split('id="waitlist-course-licence"')[1]!.split("</form>")[0]!;
    expect(night).not.toContain('name="institution"');
    expect(course).toContain('name="institution"');
    expect(course).toMatch(/name="institution"[^>]*required|required[^>]*name="institution"/);
  });

  it("never says ten tales or any other count of tales", () => {
    expect(text).not.toMatch(/\b(?:three|four|five|six|eight|nine|ten|\d+)\s+(?:launch\s+)?(?:folk[-\s])?(?:tales|stories)\b/i);
  });
});

describe("one page, said once (owner, 28 Nov 2026)", () => {
  const count = (s: string) => text.split(s).length - 1;
  it("says nothing is charged exactly once, and the no-JavaScript sentence exactly once", () => {
    expect(count("Nothing is charged")).toBe(1);
    expect(count("Sending a form needs JavaScript and a connection.")).toBe(1);
    expect(text).not.toMatch(/no checkout, no payment and no price on this page/);
    expect(text).not.toMatch(/Tell us you are interested and we will write/);
  });
  it("leads with the Night Edition, then the free tales, then the Course Licence", () => {
    const at = (id: string) => html.indexOf(`id="${id}"`);
    expect(at("night")).toBeGreaterThan(-1);
    expect(at("night")).toBeLessThan(at("free"));
    expect(at("free")).toBeLessThan(at("course"));
  });
});

describe("no commitment, no third party (JUDGE-P10)", () => {
  it("says nothing is charged and shows no price", () => {
    expect(text).toMatch(/Nothing is charged/);
    expect(text).not.toMatch(/[$£€₦]\s?\d|\b\d+(?:[.,]\d+)?\s?(?:USD|NGN|GBP|EUR|dollars?|naira)\b|\bper (?:month|year)\b/i);
  });
  it("has no payment, checkout or script element and no link off the origin", () => {
    expect(html).not.toContain("<script");
    expect(html).not.toMatch(/stripe|paypal|paystack|flutterwave|braintree|square\.com/i);
    for (const m of html.matchAll(/(?:href|src|action)="(https?:[^"]+)"/g)) expect(m[1]).toBe("never");
  });
});

describe("form states (JUDGE-P13, JUDGE-P11)", () => {
  const states = ["success", "invalid", "rate-limited", "offline", "error", "sending"] as const;
  const render = (kind: (typeof states)[number], extra: object = {}) =>
    renderToStaticMarkup(createElement(WaitlistForm, { tier: "night-edition", send, initial: { values: { email: "typed@example.com", institution: "" }, state: { kind, ...extra } as never } }));

  it("each state shows its own message, in a live region", () => {
    const seen = new Set<string>();
    for (const k of states) {
      const h = render(k, k === "invalid" ? { fields: { email: "Enter a valid email address" } } : {});
      expect(h).toContain('aria-live="polite"');
      const msg = FORM_MESSAGES[k === "invalid" ? "invalid" : k];
      expect(h).toContain(msg);
      seen.add(msg);
    }
    expect(seen.size).toBe(states.length);
  });

  it("the rate-limited message is 'Try again later' and offline says the form needs a connection", () => {
    expect(FORM_MESSAGES["rate-limited"]).toBe("Try again later");
    expect(FORM_MESSAGES.offline).toMatch(/needs a connection/);
  });

  it("keeps the typed value on every failure", () => {
    for (const k of ["invalid", "rate-limited", "offline", "error"] as const) expect(render(k, k === "invalid" ? { fields: { email: "Enter a valid email address" } } : {})).toContain('value="typed@example.com"');
  });

  it("invalid marks the field with aria-invalid and a message that is not colour alone", () => {
    const h = render("invalid", { fields: { email: "Enter a valid email address" } });
    expect(h).toContain('aria-invalid="true"');
    expect(h).toContain("Enter a valid email address");
  });

  it("sending disables the button and says so", () => {
    const h = render("sending");
    expect(h).toMatch(/<button[^>]*disabled/);
  });
});
