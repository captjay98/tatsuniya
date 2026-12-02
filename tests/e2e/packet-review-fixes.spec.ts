// Round-2 review of class-packet 4.3, 5.1, 5.2: B-1 (the share card is drawn by share-card.ts), S-3 (one Send is one report),
// S-4 (the source sheet's failed-scan state is real), S-6 (packet headers follow the tale's collection).
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { openReader } from "./reader-helpers";
import { ANSWERS } from "./waitlist-mock";

async function openFromMore(page: Page, act: string, dlg: string) {
  // Source is on the phone bar since the 27 Nov owner ruling; the rest open from More.
  if (act === "act-source") await page.locator("#btn-source").click();
  else {
    await page.locator("#btn-more").click();
    await page.locator(`#${act}`).click();
  }
  await expect(page.locator(`#${dlg}`)).toBeVisible();
}

test("B-1: the downloaded card is a 1080x1350 PNG that says Modern Boko draft and uses the beat's own page", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await page.evaluate(() => {
    const w = window as unknown as { __drawn: string[] };
    w.__drawn = [];
    const orig = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (t: string, ...a: [number, number]) { w.__drawn.push(String(t)); return orig.call(this, t, ...a); };
  });
  await openFromMore(page, "act-share", "share-dialog");
  await expect(page.locator("#share-status")).toContainText("Card ready");
  const dl = page.waitForEvent("download");
  await page.locator("#btn-download-card").click();
  const d = await dl;
  expect(d.suggestedFilename()).toMatch(/^tatsuniya-auta-dodo-\d+\.png$/);
  const buf = readFileSync((await d.path())!);
  expect(buf.subarray(1, 4).toString()).toBe("PNG");
  expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([1080, 1350]);
  const drawn = (await page.evaluate(() => (window as unknown as { __drawn: string[] }).__drawn)).join("\n");
  expect(drawn).toContain("Modern Boko draft");
  expect(drawn).not.toContain("1914 Hausa:");
});

test("S-3: tapping Send twice, and Send again after a 429, makes one report", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  let posts = 0;
  await page.route("**/_serverFn/**", async (route) => {
    posts++;
    await new Promise((r) => setTimeout(r, 300));
    await route.fulfill({ status: ANSWERS.rateLimited.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: ANSWERS.rateLimited.body });
  });
  await openReader(page);
  await openFromMore(page, "act-report", "report-dialog");
  await page.locator("#report-notes").fill("a note");
  const send = page.locator("#report-form button[type=submit]");
  await send.dblclick();
  await expect(page.locator("#report-status")).toHaveText("Try again later");
  await expect(send).toBeEnabled();
  await expect(send).not.toHaveAttribute("aria-busy", "true");
  await send.click();
  await expect(page.locator("#report-status")).toHaveText("Try again later");
  expect(posts).toBe(1);
  const n = await page.evaluate(async () => {
    const raw = localStorage.getItem("tatsuniya.reports.v2");
    if (raw) return (JSON.parse(raw) as unknown[]).length;
    return await new Promise<number>((resolve) => {
      const open = indexedDB.open("tatsuniya");
      open.onerror = () => resolve(-1);
      open.onsuccess = () => {
        const q = open.result.transaction("kv").objectStore("kv").get("tatsuniya.reports.v2");
        q.onsuccess = () => resolve(typeof q.result === "string" ? (JSON.parse(q.result) as unknown[]).length : ((q.result as unknown[] | undefined)?.length ?? 0));
        q.onerror = () => resolve(-1);
      };
    });
  });
  expect(n).toBe(1);
});

test("S-3b: Send is disabled and aria-busy while the answer is awaited", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/_serverFn/**", async (route) => {
    await new Promise((r) => setTimeout(r, 800));
    await route.fulfill({ status: ANSWERS.ok.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: ANSWERS.ok.body });
  });
  await openReader(page);
  await openFromMore(page, "act-report", "report-dialog");
  await page.locator("#report-notes").fill("a note");
  const send = page.locator("#report-form button[type=submit]");
  await send.click();
  await expect(send).toHaveAttribute("aria-busy", "true");
  await expect(send).toBeDisabled();
  await expect(page.locator("#report-status")).toHaveText("Sent, thank you", { timeout: 10_000 });
  await expect(send).toBeEnabled();
});

test("S-4: a scan that fails to load shows a real failed-scan state, not only the static caption", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/scans/**", (r) => r.abort());
  await openReader(page);
  await openFromMore(page, "act-source", "source-dialog");
  await expect(page.locator("#source-dialog [data-scan-state='failed']").first()).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("#source-dialog a[href*='archive.org']").first()).toBeVisible();
});

test("S-6: the packet table heads follow the tale's collection", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const t = await res.json();
    t.source.collection = "rattray-1913";
    await route.fulfill({ response: res, json: t });
  });
  await openReader(page);
  await openFromMore(page, "act-packet", "packet-dialog");
  const heads = await page.locator(".packet-table thead th").allTextContents();
  expect(heads).toEqual(["Beat", "1913 Printed Hausa (Romanised)", "Modern Kano Boko (Draft)", "1913 English"]);
  await expect(page.locator("#packet-dialog h3").nth(1)).not.toContainText("1914");
});
