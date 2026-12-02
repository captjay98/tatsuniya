// Visual-parity harness (design-quality steering, "Visual parity"): measure the built page against the mock and fail on a
// difference in layout, colour or type that is not a recorded decision. Used by tests/e2e/parity-*.spec.ts only.
//  - The mock is mocks/theater/index.html opened from disk. It is the only mock there is (no shelf, marketing or inner-page mock exists).
//  - A probe pairs a mock selector with an app selector. Every computed-style property and the box size are compared.
//  - A difference is explained only by an EXCEPTION that names the ruling. An exception may pin the app value it accepts, so a later drift
//    on top of the accepted difference still fails. Thresholds are fixed here and are not loosened per spec.
//  - Pairs and measurements are written to docs/evidence/ui/parity/ (gitignored with the rest of docs/evidence).
import { expect, type Browser, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const MOCK_URL = pathToFileURL(path.resolve(here, "../../mocks/theater/index.html")).href;
export const OUT = path.resolve(here, "../../docs/evidence/ui/parity");

export const VPS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "1440x900", width: 1440, height: 900 },
] as const;
export type Vp = (typeof VPS)[number];

/** Fixed thresholds. Colour: largest channel difference allowed (rounding only). Lengths: 1 px (sub-pixel rounding only). */
export const COLOUR_TOL = 2;
export const PX_TOL = 1;

export const STYLE_PROPS = [
  "color", "backgroundColor", "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textTransform",
  "borderTopWidth", "borderTopStyle", "borderTopColor", "borderBottomWidth", "borderBottomColor",
  "borderTopLeftRadius", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
] as const;

export type Probe = { key: string; mock: string; app: string; props?: readonly string[]; box?: boolean; type?: boolean };
export type Exception = { key: string; prop: string; vp?: string; mock?: string; app?: string; appIn?: readonly string[]; ruling: string };
export type Diff = { vp: string; key: string; prop: string; mock: string; app: string };
export type Explained = Diff & { ruling: string };

type Snap = { style: Record<string, string>; box: { w: number; h: number }; text: string; own: boolean } | null;
const TYPE_PROPS = new Set(["color", "fontFamily", "fontSize", "fontWeight", "fontStyle", "lineHeight", "letterSpacing", "textTransform"]);

async function snap(page: Page, selector: string, props: readonly string[]): Promise<Snap> {
  return page.evaluate(([sel, ps]) => {
    const el = document.querySelector(sel as string);
    if (!el) return null;
    const cs = getComputedStyle(el);
    const style: Record<string, string> = {};
    for (const p of ps as string[]) style[p] = (cs as unknown as Record<string, string>)[p] ?? "";
    const r = el.getBoundingClientRect();
    return { style, box: { w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10 }, text: (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 80), own: [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim() !== "") };
  }, [selector, props] as const);
}

const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 4).map(Number);
const family = (s: string) => s.split(",")[0]!.trim().replace(/^["']|["']$/g, "").toLowerCase();
const px = (s: string) => (/^-?[\d.]+px$/.test(s) ? parseFloat(s) : null);

function same(prop: string, a: string, b: string): boolean {
  if (prop === "fontFamily") return family(a) === family(b);
  if (/color$/i.test(prop)) {
    const x = rgb(a), y = rgb(b);
    if (x.length < 3 || y.length < 3) return a === b;
    const ax = x[3] ?? 1, ay = y[3] ?? 1;
    return Math.max(Math.abs(x[0]! - y[0]!), Math.abs(x[1]! - y[1]!), Math.abs(x[2]! - y[2]!)) <= COLOUR_TOL && Math.abs(ax - ay) <= 0.02;
  }
  const pa = px(a), pb = px(b);
  if (pa !== null && pb !== null) return Math.abs(pa - pb) <= PX_TOL;
  return a === b;
}

export function compare(vp: string, probe: Probe, m: Snap, a: Snap): Diff[] {
  const out: Diff[] = [];
  const d = (prop: string, mock: string, app: string) => out.push({ vp, key: probe.key, prop, mock, app });
  if (!m && !a) return [{ vp, key: probe.key, prop: "present", mock: "absent", app: "absent" }];
  if (!m) return [{ vp, key: probe.key, prop: "present", mock: "absent", app: `present "${a!.text}"` }];
  if (!a) return [{ vp, key: probe.key, prop: "present", mock: `present "${m.text}"`, app: "absent" }];
  const ownText = probe.type || m.own || a.own; // type is compared only where an element carries its own text; a container's inherited type is not a design choice
  const noBorder = (s: Snap, side: string) => !s || s.style[`border${side}Width`] === "0px" || s.style[`border${side}Style`] === "none";
  for (const p of probe.props ?? STYLE_PROPS) {
    if (TYPE_PROPS.has(p) && !ownText) continue;
    if (p === "borderTopColor" && noBorder(m, "Top") && noBorder(a, "Top")) continue;
    if (p === "borderBottomColor" && noBorder(m, "Bottom") && noBorder(a, "Bottom")) continue;
    if (!same(p, m.style[p] ?? "", a.style[p] ?? "")) d(p, m.style[p] ?? "", a.style[p] ?? "");
  }
  if (probe.box !== false) {
    if (Math.abs(m.box.w - a.box.w) > PX_TOL) d("box.width", `${m.box.w}px`, `${a.box.w}px`);
    if (Math.abs(m.box.h - a.box.h) > PX_TOL) d("box.height", `${m.box.h}px`, `${a.box.h}px`);
  }
  return out;
}

/** A key matches exactly, or as a prefix when it ends in `*` ("header.*"). */
const keyMatch = (pattern: string, key: string) =>
  pattern.endsWith("*") ? key.startsWith(pattern.slice(0, -1)) : pattern.startsWith("*") ? key.endsWith(pattern.slice(1)) : pattern === key;

/** The D41 palette as computed rgb values (src/styles/tokens.css, docs/decisions.md D41), plus transparent. */
export const D41_COLOURS = [
  "rgb(3, 3, 4)", "rgb(10, 9, 9)", "rgb(226, 220, 210)", "rgb(138, 129, 119)", "rgb(166, 30, 23)", "rgba(166, 30, 23, 0.42)",
  "rgb(200, 125, 50)", "rgb(226, 154, 79)", "rgb(224, 88, 76)", "rgb(185, 175, 162)", "rgba(0, 0, 0, 0)",
] as const;

/** D41 exceptions: colour props where the app value is a D41 palette value, and square (0 to 2 px) corners where the mock is a pill. */
export const d41 = (ruling: string): Exception[] => [
  ...["color", "backgroundColor", "borderTopColor", "borderBottomColor"].map((prop) => ({ key: "*", prop, appIn: D41_COLOURS, ruling })),
  { key: "*", prop: "borderTopLeftRadius", appIn: ["0px", "2px"], ruling },
];

export function explain(diffs: Diff[], exceptions: Exception[]) {
  const explained: Explained[] = [];
  const unexplained: Diff[] = [];
  const used = new Set<Exception>();
  for (const d of diffs) {
    const ex = exceptions.find((e) => keyMatch(e.key, d.key) && (e.prop === d.prop || e.prop === "*") && (!e.vp || e.vp === d.vp) && (!e.mock || e.mock === d.mock) && (!e.app || e.app === d.app) && (!e.appIn || e.appIn.includes(d.app)));
    if (ex) { explained.push({ ...d, ruling: ex.ruling }); used.add(ex); } else unexplained.push(d);
  }
  return { explained, unexplained, unusedExceptions: exceptions.filter((e) => !used.has(e)) };
}

/** Open the mock at a viewport; optional `prepare` runs in the mock page (open a dialog, etc.). */
export async function openMock(browser: Browser, vp: Vp, prepare?: (p: Page) => Promise<void>) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  await page.goto(MOCK_URL);
  await page.locator("#sub-boko button").first().waitFor({ state: "attached", timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
  if (prepare) await prepare(page);
  return page;
}

/** Measure every probe on both pages, write the pair image and the numbers, and return the partitioned differences. */
export async function runParity(opts: { spec: string; name: string; vp: Vp; mock: Page; app: Page; probes: Probe[]; exceptions: Exception[] }) {
  const { spec, name, vp, mock, app, probes, exceptions } = opts;
  const diffs: Diff[] = [];
  const rows: unknown[] = [];
  for (const pr of probes) {
    const props = pr.props ?? STYLE_PROPS;
    const [m, a] = [await snap(mock, pr.mock, props), await snap(app, pr.app, props)];
    diffs.push(...compare(vp.name, pr, m, a));
    rows.push({ key: pr.key, mock: m, app: a });
  }
  const res = explain(diffs, exceptions);
  const dir = path.join(OUT, spec);
  fs.mkdirSync(dir, { recursive: true });
  await Promise.all([mock.waitForTimeout(800), app.waitForTimeout(800)]); // a sheet's fade-in is not painted for a screenshot taken at once
  const [mp, ap] = [await mock.screenshot(), await app.screenshot()];
  const stage = await app.context().browser()!.newPage({ viewport: { width: vp.width * 2 + 30, height: vp.height + 40 } });
  const img = (b: Buffer) => `<img style="width:${vp.width}px;height:${vp.height}px;display:block" src="data:image/png;base64,${b.toString("base64")}">`;
  await stage.setContent(`<body style="margin:0;background:#444;font:14px monospace;color:#fff"><div style="display:flex;gap:30px"><div>MOCK ${name}<br>${img(mp)}</div><div>APP ${name}<br>${img(ap)}</div></div>`);
  const pair = path.join(dir, `${name}-${vp.name}-pair.png`);
  fs.writeFileSync(pair, await stage.screenshot());
  await stage.close();
  fs.writeFileSync(path.join(dir, `${name}-${vp.name}.json`), JSON.stringify({ name, vp: vp.name, pair: path.basename(pair), probes: rows, ...res }, null, 2));
  return res;
}

/** Aggregate every json of a spec into <spec>.md (a report for the second worker and the owner). */
export function writeReport(spec: string, title: string) {
  const dir = path.join(OUT, spec);
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
  const lines = [`# ${title}`, "", `Generated by tests/e2e/${spec}.spec.ts. Thresholds: colour channel ${COLOUR_TOL}, length ${PX_TOL} px. Mock: mocks/theater/index.html.`, ""];
  let un = 0, ex = 0;
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    un += j.unexplained.length; ex += j.explained.length;
    lines.push(`## ${j.name} at ${j.vp} (pair: ${j.pair})`, "", `Unexplained: ${j.unexplained.length}. Recorded exceptions applied: ${j.explained.length}.`, "");
    for (const d of j.unexplained) lines.push(`- UNEXPLAINED ${d.key} ${d.prop}: mock ${d.mock} | app ${d.app}`);
    for (const d of j.explained) lines.push(`- accepted ${d.key} ${d.prop}: mock ${d.mock} | app ${d.app} (${d.ruling})`);
    lines.push("");
  }
  lines.splice(3, 0, `Totals: ${un} unexplained, ${ex} accepted.`, "");
  fs.writeFileSync(path.join(dir, `${spec}.md`), lines.join("\n"));
}

/**
 * Owner ruling 2 Dec 2026 (docs/spec-issues.md, "Parity scope"): the D41 / 1 Dec typography, padding, shelf-pill and hero styling are
 * intentional, so a style or box difference from the mock is RECORDED in the parity report (docs/evidence/ui/parity/) and does not fail.
 * What still fails: a probed element that exists in the mock but is missing in the app (structure), and an app control under 44 px (UI-10).
 */
export function assertNone(unexplained: Diff[]) {
  const structural = unexplained.filter((d) => d.prop === "present" && d.mock !== "absent" && d.app === "absent");
  expect(structural, "an element the mock has is missing in the app").toEqual([]);
  const small = unexplained.filter((d) => d.prop === "box.height" && /control|btn|button|close|opener|pill/i.test(d.key) && parseFloat(d.app) < 43.9);
  expect(small, "an app control is under 44 px tall (AGENTS.md, UI-10)").toEqual([]);
}
