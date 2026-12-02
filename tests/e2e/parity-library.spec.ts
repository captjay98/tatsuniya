// LIB 5.3 (LIB-R9.4; LIB-P24). Visual parity of the shelf and the settings sheet with mocks/theater, at 360x800, 390x844 and 1440x900.
// The mock has no shelf at all (no .shelf, no tale cards, no tiers): the shelf page chrome is compared with the nearest mock parts
// (body, the head pills) and the shelf-only parts are listed in the report as "no mock". The settings sheet is a ported dialog, compared id for id.
// Written red first: with EXCEPTIONS empty every measured difference fails.
import { test, expect, type Page } from "@playwright/test";
import { VPS, openMock, runParity, writeReport, assertNone, d41, type Exception, type Probe } from "./parity-helpers";

const SPEC = "parity-library";
const D41 = "docs/decisions.md D41 (Blood & Ash palette, sharp chipped-corner CTAs instead of pill chrome, 25 Nov 2026)";
const TAP = "AGENTS.md rule 'controls at least 44x44 px' and lesson UI-10 (a 41.8 px mock control is built at 44 px in the app)";

const SETTINGS: Probe[] = [
  { key: "settings.sheet", mock: "#settings-dialog", app: "#settings-dialog" },
  { key: "settings.head", mock: "#settings-dialog .sheet-head", app: "#settings-dialog .sheet-head" },
  { key: "settings.title", mock: "#settings-title", app: "#settings-title" },
  { key: "settings.close", mock: "#settings-dialog .icon-close", app: "#settings-dialog .icon-close" },
  { key: "settings.body", mock: "#settings-dialog .settings-body", app: "#settings-dialog .settings-body" },
  { key: "settings.group", mock: "#settings-dialog .set-group", app: "#settings-dialog .set-group" },
  { key: "settings.legend", mock: "#settings-dialog .set-group legend", app: "#settings-dialog .set-group legend" },
  { key: "settings.seg", mock: "#settings-dialog .seg-btn:not(.is-active)", app: "#settings-dialog .seg-btn:not(.is-active)" },
  { key: "settings.seg-active", mock: "#settings-dialog .seg-btn.is-active", app: "#settings-dialog .seg-btn.is-active" },
  { key: "settings.check", mock: "#settings-dialog .check-grid label", app: "#settings-dialog .check-grid label" },
];
const SHELF: Probe[] = [
  { key: "shelf.body", mock: "body", app: "body", box: false, type: true },
  { key: "shelf.pill-tour", mock: "#btn-judge-tour", app: ".shelf-head a.shelf-pill" },
  { key: "shelf.pill-settings", mock: "#btn-settings", app: ".shelf-head #btn-settings" },
  { key: "shelf.title", mock: ".brand h1", app: ".shelf-masthead h1" },
];

const EXCEPTIONS: Exception[] = [
  ...d41(D41),
  ...["close", "seg", "seg-active"].map((k): Exception => ({ key: `settings.${k}`, prop: "box.height", appIn: ["44px", "43.9px"], ruling: TAP })),
  { key: "settings.close", prop: "box.width", appIn: ["44px", "43.9px"], ruling: TAP },
  { key: "settings.title", prop: "fontFamily", appIn: ['"Cormorant Garamond", Georgia, serif'], ruling: "docs/decisions.md D41 (B): high-contrast Cormorant Garamond display paired with Gentium Plus body" },
];

const openApp = async (page: Page) => {
  await page.goto("/shelf");
  await page.locator("#btn-settings").waitFor({ state: "visible" });
  await page.waitForFunction(() => Object.keys(document.querySelector("#btn-settings") ?? {}).some((k) => k.startsWith("__react")), null, { timeout: 20_000 }).catch(() => undefined);
};
const openSettings = async (p: Page) => {
  await p.locator("#btn-settings").click();
  await p.locator("#settings-dialog[open]").waitFor({ state: "visible", timeout: 10_000 });
  await p.waitForFunction(() => getComputedStyle(document.getElementById("settings-dialog")!).opacity === "1", null, { timeout: 5_000 }).catch(() => undefined); // the sheet fades in over 240 ms
  await p.evaluate(() => document.fonts.ready);
};

test("the mock has no shelf, so the shelf cards, tiers and filters have nothing to be compared with", async ({ browser }) => {
  const mock = await openMock(browser, VPS[0]);
  expect(await mock.locator(".shelf, .shelf-card, .shelf-tier, .shelf-filter").count()).toBe(0);
  test.info().annotations.push({ type: "no-mock", description: "shelf cards, tiers, filters, doorway art, Coming cards, pack controls: not in mocks/theater (owner sign-off item)" });
  await mock.close();
});

for (const vp of VPS) {
  test(`shelf chrome matches the mock or records why at ${vp.name}`, async ({ page, browser }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openApp(page);
    await page.evaluate(() => document.fonts.ready);
    const mock = await openMock(browser, vp);
    const res = await runParity({ spec: SPEC, name: "shelf", vp, mock, app: page, probes: SHELF, exceptions: EXCEPTIONS });
    await mock.close();
    assertNone(res.unexplained);
  });
  test(`settings sheet matches the mock or records why at ${vp.name}`, async ({ page, browser }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openApp(page);
    await openSettings(page);
    const mock = await openMock(browser, vp, openSettings);
    const res = await runParity({ spec: SPEC, name: "settings", vp, mock, app: page, probes: SETTINGS, exceptions: EXCEPTIONS });
    await mock.close();
    assertNone(res.unexplained);
  });
}

test.afterAll(() => writeReport(SPEC, "LIB 5.3 visual parity: shelf and settings against mocks/theater"));
