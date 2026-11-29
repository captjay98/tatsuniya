// MKT 3.2 (MKT-R7.2, MKT-R7.3; MKT-P18). The compact waitlist form: one component, one schema, one server function.
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { prerender } from "react-dom/static";
import { WaitlistForm } from "../../src/lib/pricing/WaitlistForm";
import { MarketingLayout } from "../../src/lib/marketing/MarketingLayout";
import { buildWaitlistInput } from "../../src/lib/pricing/waitlist-form";

const send = async () => ({ ok: true as const });
const compact = renderToStaticMarkup(createElement(WaitlistForm, { tier: "night-edition", send, compact: true }));
const full = renderToStaticMarkup(createElement(WaitlistForm, { tier: "night-edition", send }));
const text = (h: string) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("compact mode", () => {
  it("is email only, POST, with its own id so it can sit on a page that also has the full form", () => {
    expect(compact).toContain('id="waitlist-compact"');
    expect(compact).toContain('method="post"');
    expect([...compact.matchAll(/<input /g)].length).toBe(1);
    expect(compact).toContain('name="email"');
    expect(compact).not.toContain("institution");
    expect(full).toContain('id="waitlist-night-edition"');
  });

  it("states what is collected (the stored row: email, the tier, the date; review N-c), that nothing is charged and that no price is set (MKT-R7.3)", () => {
    const t = text(compact);
    expect(t).toMatch(/We keep your email and the date\./);
    expect(t).not.toMatch(/We keep your email and nothing else/);
    expect(t).not.toMatch(/the edition you asked about/); // 29 Nov owner: say it short
    expect(t).toContain("Nothing is charged");
    expect(t).toContain("no price is set yet");
  });

  it("keeps the label, the disabled-until-hydrated submit and the status region of the full form", () => {
    expect(compact).toMatch(/<label for="waitlist-compact-email">Email<\/label>/);
    expect(compact).toMatch(/<button type="submit"[^>]*disabled/);
    expect(compact).toContain('role="status"');
  });

  it("builds the same input as the full form: the same schema and send function shape", () => {
    expect(buildWaitlistInput("night-edition", { email: " a@b.org " })).toEqual({ email: "a@b.org", tier: "night-edition" });
  });
});

describe("mounted in the layout footer", () => {
  // The layout loads the form lazily (review R-6), so this uses React's `prerender`, which waits for Suspense like the server does.
  // renderToStaticMarkup would print only the fallback. Same assertions as before.
  const full = async (el: ReturnType<typeof createElement>) => {
    const { prelude } = await prerender(el);
    return await new Response(prelude).text();
  };
  it("the footer holds the compact form when the page passes send, and not otherwise", async () => {
    const withForm = await full(createElement(MarketingLayout, { send }, createElement("p", null, "x")));
    const footer = withForm.split("<footer")[1]!.split("</footer>")[0]!;
    expect(footer).toContain('id="waitlist-compact"');
    expect(await full(createElement(MarketingLayout, null, createElement("p", null, "x")))).not.toContain("waitlist-compact");
  });
});
