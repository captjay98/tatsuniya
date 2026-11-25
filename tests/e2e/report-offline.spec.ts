// PACK 4.3 (PACK-R5.3, PACK-R5.7, PACK-P12). The report sheet at 360x800, online and offline: no horizontal scroll,
// every control at least 44 px, the status line lives in an aria-live region that is never `hidden`, and a report made
// offline is kept on the device and sent when the connection returns. The server function is answered by a route.
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";
import { ANSWERS, mockWaitlist } from "./waitlist-mock";

async function openReport(page: Page) {
  await page.locator("#btn-more").click();
  await page.locator("#act-report").click();
  await expect(page.locator("#report-dialog")).toBeVisible();
}

async function fill(page: Page, note: string) {
  await page.locator("#report-kind").selectOption("spelling");
  await page.locator("#report-notes").fill(note);
}

const stored = (page: Page) =>
  page.evaluate(async () => {
    const raw = localStorage.getItem("tatsuniya.reports.v2");
    if (raw) return JSON.parse(raw) as unknown[];
    // IndexedDB is the first backend: read the one key.
    return await new Promise<unknown[]>((resolve) => {
      const open = indexedDB.open("tatsuniya");
      open.onerror = () => resolve([]);
      open.onsuccess = () => {
        const db = open.result;
        if (!db.objectStoreNames.contains("kv")) return resolve([]);
        const q = db.transaction("kv").objectStore("kv").get("tatsuniya.reports.v2");
        q.onsuccess = () => resolve(typeof q.result === "string" ? JSON.parse(q.result) : (q.result ?? []));
        q.onerror = () => resolve([]);
      };
    });
  });

test("360x800: the sheet fits, every control is 44 px, the status is a live region", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await mockWaitlist(page, ANSWERS.ok);
  await openReader(page);
  await openReport(page);
  await page.waitForTimeout(500); // the sheet's open transition has finished: sizes are measured at rest
  const dlg = await page.locator("#report-dialog").boundingBox();
  expect(dlg && dlg.x >= 0 && dlg.x + dlg.width <= 360, JSON.stringify(dlg)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(await page.locator("#report-form").evaluate((f) => f.scrollWidth <= f.clientWidth + 1)).toBe(true);
  for (const sel of ["#report-kind", "#report-notes", "#report-form button[type=submit]", "#report-dialog .icon-close"]) {
    const b = await page.locator(sel).boundingBox();
    expect(b && b.width >= 44 && b.height >= 44, `${sel} ${JSON.stringify(b)}`).toBe(true);
  }
  // UI-12: the live region is present and not hidden before anything is announced.
  const live = page.locator("#report-status");
  await expect(live).toHaveAttribute("aria-live", "polite");
  expect(await live.evaluate((e) => !e.hasAttribute("hidden"))).toBe(true);
  expect(problems).toEqual([]);
});

test("online: a report is sent once and the status says Sent", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  let posts = 0;
  await page.route("**/_serverFn/**", async (route) => {
    posts++;
    const a = ANSWERS.ok;
    await route.fulfill({ status: a.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: a.body });
  });
  await openReader(page);
  await openReport(page);
  await fill(page, "the third word looks misspelt");
  await page.locator("#report-form button[type=submit]").click();
  await expect(page.locator("#report-status")).toHaveText("Sent, thank you");
  expect(posts).toBe(1);
  expect(await stored(page)).toEqual([]);
  expect(problems).toEqual([]);
});

test("offline: the report is kept on the device, the status says so, and it is sent when the connection returns", async ({ page, context, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  let posts = 0;
  await page.route("**/_serverFn/**", async (route) => {
    posts++;
    const a = ANSWERS.ok;
    await route.fulfill({ status: a.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: a.body });
  });
  await openReader(page);
  await openReport(page);
  await context.setOffline(true);
  await fill(page, "offline note");
  await page.locator("#report-form button[type=submit]").click();
  await expect(page.locator("#report-status")).toContainText("Saved on this device");
  expect(posts).toBe(0);
  const kept = (await stored(page)) as { tale: string; beat: number; type: string; note: string }[];
  expect(kept.length).toBe(1);
  expect(kept[0]).toMatchObject({ tale: "auta-dodo", type: "spelling", note: "offline note" });
  await context.setOffline(false);
  await expect(page.locator("#report-status")).toHaveText("Sent, thank you", { timeout: 10_000 });
  expect(posts).toBe(1);
  expect(await stored(page)).toEqual([]);
  expect(problems.filter((p) => !p.includes("ERR_INTERNET_DISCONNECTED"))).toEqual([]);
});

test("an empty note is refused with a message and nothing is sent", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let posts = 0;
  await page.route("**/_serverFn/**", (route) => { posts++; return route.abort(); });
  await openReader(page);
  await openReport(page);
  await page.locator("#report-notes").evaluate((e) => e.removeAttribute("required"));
  await page.locator("#report-form button[type=submit]").click();
  await expect(page.locator("#report-status")).toContainText("Please check");
  expect(posts).toBe(0);
});
