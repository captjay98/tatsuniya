// Shared helpers for the reader e2e specs: watch for console errors and off-origin requests, open the reader.
import { expect, type Page } from "@playwright/test";

export const VIEWPORTS = [
  { name: "360x800", width: 360, height: 800 },
  { name: "390x844", width: 390, height: 844 },
  { name: "1440x900", width: 1440, height: 900 },
];

export function watch(page: Page, baseURL: string | undefined) {
  const problems: string[] = [];
  const origin = new URL(baseURL ?? "http://localhost").origin;
  page.on("console", (m) => { if (m.type() === "error") problems.push(`console error: ${m.text()}`); });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith("data:") && !u.startsWith("blob:") && new URL(u).origin !== origin) problems.push(`off-origin request: ${u}`);
  });
  return problems;
}

/** Open the auta-dodo reader at a fixed local hour; optionally answer the gate by skipping it. */
export async function openReader(page: Page, { hour = 22, pass = true, notice = true }: { hour?: number; pass?: boolean; notice?: boolean } = {}) {
  await page.clock.setFixedTime(new Date(2026, 10, 22, hour, 0, 0));
  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await expect(page.locator("#threshold-gate")).toBeVisible();
  if (pass) {
    await page.locator("#gate-skip").click();
    await expect(page.locator("#threshold-gate")).toBeHidden();
    // FRIGHT-R6.3: a full-dark tale shows its content notice once after the gate. Most specs are about something else, so tap it away.
    if (notice && (await page.locator("#content-notice").isVisible())) await page.locator("#btn-content-notice-ok").click();
  }
}

// ---- helpers added for READ 4.3 to 7.5 ----

/** Click a hidden settings control by code (the settings dialog is modal; the engine reacts to the click either way). */
export async function clickAttr(page: Page, attr: string, value: string) {
  await page.evaluate(([a, v]) => document.querySelector<HTMLElement>(`[${a}="${v}"]`)?.click(), [attr, value] as const);
}
export const setFright = (page: Page, level: string) => clickAttr(page, "data-set-fright", level);
export const setDensity = (page: Page, d: string) => clickAttr(page, "data-set-density", d);

/** Bounding rects of the visible (non-empty, not clipped to nothing) elements matching a selector. */
export async function visibleRects(page: Page, selector: string) {
  return page.locator(selector).evaluateAll((els) =>
    els
      .map((e) => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        const clipped = cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)";
        return { x: r.x, y: r.y, w: r.width, h: r.height, shown: cs.display !== "none" && cs.visibility !== "hidden" && !clipped };
      })
      .filter((r) => r.shown && r.w > 1 && r.h > 1),
  );
}

/** Total height of the union of vertical intervals [y, y+h], clipped to [0, limit]. */
export function unionHeight(rects: { y: number; h: number }[], limit: number) {
  const iv = rects.map((r) => [Math.max(0, r.y), Math.min(limit, r.y + r.h)] as [number, number]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of iv) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return total;
}

export const intersects = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The chrome of the stage: everything that is not the plate. Sheets and menus are added by the caller. */
export const CHROME = [".site-head", ".hud-meta", ".caption-stack", "#player-bar", "#stones-bar:not([hidden])"];

export async function chromeRects(page: Page, extra: string[] = []) {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  for (const sel of [...CHROME, ...extra]) out.push(...(await visibleRects(page, sel)));
  return out;
}

/** Contrast ratio of two sRGB colours given as [r,g,b] 0..255. */
export function contrast(a: number[], b: number[]) {
  const lum = (c: number[]) => {
    const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

// ---- V-1 (visual review auta-dodo-reader, 24 Nov 2026) ----
// The reader now loads the compiled tale, /data/tales/auta-dodo.json (16 beats, no hotspots yet, Seven Stones on beat 8).
// Specs that test engine mechanics written against the mock's 6-beat demo (pins on beats 1-2, Seven Stones on step 4,
// a hikima beat) serve that demo file as a named test fixture. The shipped files are untouched.
export const COMPILED_TALE = "**/data/tales/auta-dodo.json";
export const DEMO_FIXTURE_PATH = "/demo/auta-dodo.json";

/** Fetch the mock demo tale in place of the compiled one (for a route handler that edits the JSON). */
export const fetchDemo = (route: import("@playwright/test").Route) =>
  route.fetch({ url: new URL(DEMO_FIXTURE_PATH, route.request().url()).href });

/** Serve the mock's 6-beat demo tale at the compiled tale's URL. Register before openReader. */
export async function useDemoFixture(page: Page) {
  await page.route(COMPILED_TALE, async (route) => route.fulfill({ response: await fetchDemo(route) }));
}
