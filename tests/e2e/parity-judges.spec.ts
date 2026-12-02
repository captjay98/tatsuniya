// JUDGE 3.4 (JUDGE-R4.5, JUDGE-R4.6; JUDGE-P14). Visual parity of #judge-drawer and the tour steps with mocks/theater at 360x800, 390x844
// and 1440x900, plus the honesty check: the polished pages (/judges, /sources, /pricing) show only counts a file supports and only labels
// from the closed list (src/content/marketing/labels.ts).
// Written red first: with EXCEPTIONS empty every measured difference fails.
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LABELS } from "../../src/content/marketing/labels";
import { VPS, openMock, runParity, writeReport, assertNone, d41, type Exception, type Probe } from "./parity-helpers";

const SPEC = "parity-judges";
const here = path.dirname(fileURLToPath(import.meta.url));
const D41 = "docs/decisions.md D41 (Blood & Ash palette, sharp chipped-corner CTAs instead of pill chrome, 25 Nov 2026)";
const SI27 = "docs/spec-issues.md TATSU-SI-27 and D9: the spec's four tour steps replace the mock's four (the labels, links and element type differ by design)";
const TAP = "AGENTS.md rule 'controls at least 44x44 px' and lesson UI-10";

const PROBES: Probe[] = [
  { key: "drawer.opener", mock: "#btn-judge-tour", app: "#btn-judge-tour" },
  { key: "drawer.sheet", mock: "#judge-drawer", app: "#judge-drawer" },
  { key: "drawer.head", mock: "#judge-drawer .judge-head", app: "#judge-drawer .judge-head" },
  { key: "drawer.title", mock: "#judge-drawer .judge-head h2", app: "#judge-drawer .judge-head h2" },
  { key: "drawer.close", mock: "#close-judge-tour", app: "#close-judge-tour" },
  { key: "drawer.steps", mock: "#judge-drawer .judge-steps", app: "#judge-drawer .judge-steps" },
  { key: "step.first", mock: "#judge-drawer .judge-jump", app: "#judge-drawer .judge-jump" },
  { key: "step.last", mock: "#judge-drawer li:last-child .judge-jump", app: "#judge-drawer li:last-child .judge-jump" },
];

const EXCEPTIONS: Exception[] = [
  ...d41(D41),
  { key: "drawer.close", prop: "box.height", appIn: ["44px", "43.9px"], ruling: TAP },
  { key: "step.*", prop: "box.height", ruling: `${SI27}; the mock's step is a long sentence, the app's a short label, so the height follows the text` },
];

const openApp = async (page: Page) => {
  await page.goto("/judges");
  await expect(page.locator("#judge-drawer")).toBeVisible();
  await page.waitForFunction(() => Object.keys(document.querySelector("#btn-judge-tour") ?? {}).some((k) => k.startsWith("__react")), null, { timeout: 20_000 }).catch(() => undefined);
  await page.evaluate(() => document.fonts.ready);
};
const openTour = async (p: Page) => {
  // the mock hides #btn-judge-tour behind the header at phone widths in the reader; drive it with the opener's own click handler
  await p.evaluate(() => document.querySelector<HTMLElement>("#btn-judge-tour")?.click());
  await p.locator("#judge-drawer").waitFor({ state: "visible", timeout: 10_000 });
};

for (const vp of VPS) {
  test(`#judge-drawer and the tour steps match the mock or record why at ${vp.name}`, async ({ page, browser }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openApp(page);
    const mock = await openMock(browser, vp, openTour);
    const res = await runParity({ spec: SPEC, name: "drawer", vp, mock, app: page, probes: PROBES, exceptions: EXCEPTIONS });
    await mock.close();
    assertNone(res.unexplained);
  });
}

// ---- JUDGE-R4.6: only supported counts and the closed label list ----
const facts = JSON.parse(fs.readFileSync(path.resolve(here, "../../src/lib/judges/judge-facts.json"), "utf8")) as { counts: Record<string, number>; gate: { ranAt: string | null; results: { command: string; exit: number | null }[] } };

const claimedCounts = (text: string) => Object.fromEntries([...text.replace(/\s+/g, " ").matchAll(/\b(\d+)\s+(specs|hooks|agents|skills|steering|workflows)\b/g)].map((m) => [m[2], Number(m[1])]));
const unlisted = (labels: string[]) => labels.filter((l) => !LABELS.includes(l));

test("the two honesty guards are not vacuous: a wrong count and an unlisted label are caught", () => {
  expect(claimedCounts("11 specs 22 hooks 16 agents 21 skills 21 steering 8 workflows")).not.toEqual(facts.counts);
  expect(claimedCounts("10 specs 22 hooks 16 agents 21 skills 21 steering 8 workflows")).toEqual(facts.counts);
  expect(unlisted(["AI-assisted art", "Fully reviewed"])).toEqual(["Fully reviewed"]);
});

test("/judges shows only the counts judge-facts.json supports and says 'not run' where the gate has no result", async ({ page }) => {
  await page.goto("/judges");
  const text = await page.locator("[data-facts]").innerText();
  expect(claimedCounts(text)).toEqual(facts.counts);
  for (const r of facts.gate.results) {
    const line = page.locator(".pub-gate li", { hasText: r.command });
    await expect(line).toContainText(r.exit === null ? "not run" : String(r.exit));
  }
});

for (const route of ["/judges", "/sources", "/pricing"]) {
  test(`${route} carries only labels from the closed list`, async ({ page }) => {
    await page.goto(route);
    const labels = await page.locator("[data-mkt-label]").evaluateAll((els) => els.map((e) => e.getAttribute("data-mkt-label") ?? ""));
    expect(unlisted(labels)).toEqual([]);
    const badges = await page.locator("[data-status-badge], [data-audio-badge]").allInnerTexts();
    expect(unlisted(badges.map((b) => b.trim()))).toEqual([]);
    const body = await page.locator("main").innerText();
    // a status the product has no record for must not appear: "reviewed" and "proofread" need a named human record (AGENTS.md)
    expect(body.match(/\b(proofread|human[- ]reviewed|reviewed by)\b/gi) ?? []).toEqual([]);
  });
}

test.afterAll(() => writeReport(SPEC, "JUDGE 3.4 visual parity: #judge-drawer and tour steps against mocks/theater"));
