// TATSU 4.4. Requirement TATSU-R1.3. The free tier is marked on the shelf (3 of 7, TATSU-SI-6) and no reserve tale is
// listed there or built as a route (so none can reach the sitemap, which is generated from the built routes).
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const cands = JSON.parse(fs.readFileSync(path.join(root, "corpus/candidates.json"), "utf8"));
const list: { id: string; launch: string }[] = Array.isArray(cands) ? cands : cands.candidates ?? cands.tales ?? [];
const reserve = list.filter((c) => c.launch === "reserve").map((c) => c.id);
const FREE = ["auta-dodo", "gizo-greedy-birds", "lion-leopard"];

test("candidates.json is read and has reserve entries (a missing file must not pass silently)", () => {
  expect(list.length).toBeGreaterThanOrEqual(10);
  expect(reserve.length).toBeGreaterThan(0);
});

test("the shelf marks exactly the three free tales and lists no reserve tale", async ({ page }) => {
  await page.goto("/shelf");
  await expect(page.locator("[data-tale]").first()).toBeVisible();
  await expect(page.locator("[data-free-marker]")).toHaveCount(3);
  for (const s of FREE) await expect(page.locator(`[data-tale="${s}"] [data-free-marker]`)).toHaveText("Free");
  await expect(page.locator("[data-free-count]")).toHaveText(/Free: 3 of 7 tales/);
  for (const r of reserve) {
    await expect(page.locator(`[data-tale="${r}"]`)).toHaveCount(0);
    await expect(page.locator(`a[href*="${r}"]`)).toHaveCount(0);
  }
});

test("no reserve tale has a built route or a sitemap entry", async () => {
  const dist = path.join(root, "dist/client");
  test.skip(!fs.existsSync(dist), "dist/client not built: not run");
  for (const r of reserve) expect(fs.existsSync(path.join(dist, "tales", r)), `dist/client/tales/${r}`).toBe(false);
  const sm = path.join(dist, "sitemap.xml");
  // The sitemap is written only once the owner sets the origin; when it exists, it must name no reserve tale.
  if (fs.existsSync(sm)) {
    const xml = fs.readFileSync(sm, "utf8");
    for (const r of reserve) expect(xml).not.toContain(`/tales/${r}`);
  }
});
