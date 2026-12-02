// PACK 5.4 (PACK-R6.5; PACK-P14). Visual parity of the inner pages the reader hosts (class packet and wordbook, report a mistake, share card,
// source sheet) with the same dialogs in mocks/theater, at 360x800, 390x844 and 1440x900. The mock has no mock of /sources, the waitlist
// forms, 404 or offline, so those are listed as "no mock" in the report and are not compared here.
// Written red first: with EXCEPTIONS empty every measured difference fails.
import { test, type Page } from "@playwright/test";
import { VPS, openMock, runParity, writeReport, assertNone, d41, type Exception, type Probe } from "./parity-helpers";
import { openReader, useDemoFixture } from "./reader-helpers";

const SPEC = "parity-inner";
const D41 = "docs/decisions.md D41 (Blood & Ash palette, sharp chipped-corner CTAs instead of pill chrome, 25 Nov 2026)";

const sheet = (id: string, k: string): Probe[] => [
  { key: `${k}.sheet`, mock: `#${id}`, app: `#${id}` },
  { key: `${k}.head`, mock: `#${id} .sheet-head`, app: `#${id} .sheet-head` },
  { key: `${k}.title`, mock: `#${id} .sheet-head h2`, app: `#${id} .sheet-head h2` },
  { key: `${k}.close`, mock: `#${id} .icon-close`, app: `#${id} .icon-close` },
];

const DIALOGS = [
  { name: "packet", open: "#act-packet", id: "packet-dialog", probes: [
    ...sheet("packet-dialog", "packet"),
    { key: "packet.primary", mock: "#btn-download-md", app: "#btn-download-md" },
    { key: "packet.ghost", mock: "#btn-download-anki", app: "#btn-download-anki" },
    { key: "packet.h3", mock: "#packet-dialog h3", app: "#packet-dialog h3" },
    { key: "packet.caption", mock: "#packet-dialog .packet-table caption", app: "#packet-dialog .packet-table caption" },
    { key: "packet.th", mock: "#packet-dialog .packet-table th", app: "#packet-dialog .packet-table th" },
    { key: "packet.td", mock: "#packet-dialog .packet-table td", app: "#packet-dialog .packet-table td" },
  ] satisfies Probe[] },
  { name: "report", open: "#act-report", id: "report-dialog", probes: [
    ...sheet("report-dialog", "report"),
    { key: "report.label", mock: "#report-dialog label", app: "#report-dialog label" },
    { key: "report.select", mock: "#report-kind", app: "#report-kind" },
    { key: "report.notes", mock: "#report-notes", app: "#report-notes" },
    { key: "report.submit", mock: "#report-form .primary-btn", app: "#report-form .primary-btn" },
  ] satisfies Probe[] },
  { name: "share", open: "#act-share", id: "share-dialog", probes: [
    ...sheet("share-dialog", "share"),
    { key: "share.primary", mock: "#btn-download-card", app: "#btn-download-card" },
  ] satisfies Probe[] },
  { name: "source", open: "#btn-source", id: "source-dialog", probes: [
    ...sheet("source-dialog", "source"),
    { key: "source.title", mock: "#source-title", app: "#source-title" },
  ] satisfies Probe[] },
];

const TAP = "AGENTS.md rule 'controls at least 44x44 px' and lesson UI-10 (a 41.8 px mock control is built at 44 px in the app)";
const EXCEPTIONS: Exception[] = [
  ...d41(D41),
  ...["close", "primary", "ghost", "submit", "select"].map((k): Exception => ({ key: `*.${k}`, prop: "box.height", appIn: ["44px", "43.9px"], ruling: TAP })),
  { key: "*.close", prop: "box.width", appIn: ["44px", "43.9px"], ruling: TAP },
  { key: "*.title", prop: "fontFamily", appIn: ['"Cormorant Garamond", Georgia, serif'], ruling: "docs/decisions.md D41 (B): high-contrast Cormorant Garamond display paired with Gentium Plus body" },
];

async function openDialog(page: Page, opener: string, id: string) {
  if (opener !== "#btn-source") await page.locator("#btn-more").click();
  await page.locator(opener).click();
  await page.locator(`#${id}[open]`).waitFor({ state: "visible", timeout: 10_000 });
  await page.waitForFunction((i) => getComputedStyle(document.getElementById(i)!).opacity === "1", id, { timeout: 5_000 }).catch(() => undefined); // the sheet fades in over 240 ms
  await page.evaluate(() => document.fonts.ready);
}

for (const vp of VPS) {
  for (const dlg of DIALOGS) {
    test(`inner page ${dlg.name} matches the mock or records why at ${vp.name}`, async ({ page, browser }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await useDemoFixture(page);
      await openReader(page);
      await openDialog(page, dlg.open, dlg.id);
      const mock = await openMock(browser, vp, (m) => openDialog(m, dlg.open, dlg.id));
      const res = await runParity({ spec: SPEC, name: dlg.name, vp, mock, app: page, probes: dlg.probes, exceptions: EXCEPTIONS });
      await mock.close();
      assertNone(res.unexplained);
    });
  }
}

test.afterAll(() => writeReport(SPEC, "PACK 5.4 visual parity: reader inner pages against mocks/theater"));
