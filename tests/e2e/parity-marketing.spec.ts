// MKT 8.3 (MKT-R15.6, MKT-R15.1; MKT-P36, MKT-P33). Visual parity of the marketing site with mocks/theater: the hero, the header and the
// buttons, at 360x800, 390x844 and 1440x900. A difference passes only when it is a recorded decision (EXCEPTIONS, each citing its ruling).
// Written red first: with EXCEPTIONS empty every measured difference fails.
import { test } from "@playwright/test";
import { VPS, openMock, runParity, writeReport, assertNone, d41, type Exception, type Probe } from "./parity-helpers";

const SPEC = "parity-marketing";
const D41 = "docs/decisions.md D41 (Blood & Ash palette, sharp chipped-corner CTAs instead of pill chrome, 25 Nov 2026)";
const HOME_HEAD = "docs/spec-issues.md 'Home without a header bar' (27 Nov 2026) and the 28 Nov 2026 night head on every marketing page (PageHead.tsx); MKT-R15.6 header parity accepted by the owner";

// Mock element -> app element. The mock has no marketing hero: its nearest equivalents are the brand h1 (name), #stage-viewport (the plate)
// and #sub-boko (the first line). Buttons: the mock's .primary-btn and .ghost-btn (packet dialog) against .mkt-button and .mkt-ghost.
const HOME: Probe[] = [
  { key: "page.body", mock: "body", app: "body", box: false, type: true },
  { key: "header.bar", mock: ".site-head", app: "header.mkt-night" },
  { key: "header.judge-pill", mock: "#btn-judge-tour", app: ".mkt-eyes-summary" },
  { key: "hero.name", mock: ".brand h1", app: ".mkt-hero-copy h1" },
  { key: "hero.plate", mock: "#stage-viewport", app: ".mkt-hero-plate" },
  { key: "hero.line", mock: "#sub-boko", app: ".mkt-hero-copy p" },
  { key: "button.primary", mock: ".primary-btn", app: ".mkt-button", box: false },
  { key: "button.ghost", mock: ".ghost-btn", app: ".mkt-ghost", box: false },
];
const PRICING: Probe[] = [
  { key: "pricing.body", mock: "body", app: "body", box: false, type: true },
  { key: "pricing.header.bar", mock: ".site-head", app: "header.mkt-night" },
  { key: "pricing.button.primary", mock: ".primary-btn", app: "#waitlist-night-edition .pub-button", box: false },
];

const EXCEPTIONS: Exception[] = [
  ...d41(D41),
  { key: "button.primary", prop: "borderTopStyle", app: "solid", ruling: `${D41}: the chipped-corner CTA draws its corners with a transparent border and gradients (marketing.css .mkt-button)` },
  { key: "hero.plate", prop: "borderTopStyle", app: "solid", ruling: `${D41}: rough-inked hairline frame on the plate` },
  { key: "header.*", prop: "*", ruling: HOME_HEAD },
  { key: "pricing.header.*", prop: "*", ruling: HOME_HEAD },
];

for (const vp of VPS) {
  for (const [name, url, probes] of [["home", "/", HOME], ["pricing", "/pricing", PRICING]] as const) {
    test(`marketing ${name} matches the mock or records why at ${vp.name}`, async ({ page, browser }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);
      const mock = await openMock(browser, vp);
      const res = await runParity({ spec: SPEC, name, vp, mock, app: page, probes: [...probes], exceptions: EXCEPTIONS });
      await mock.close();
      assertNone(res.unexplained);
    });
  }
}

test.afterAll(() => writeReport(SPEC, "MKT 8.3 visual parity: marketing against mocks/theater"));
