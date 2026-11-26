// d41-reader-r1 F8: the vibration switch is not offered as enabled at Gentle or under Reduced Motion.
import { test, expect } from "@playwright/test";
import { watch, openReader, setFright } from "./reader-helpers";

test("vibration switch is disabled at Gentle and enabled again at Night", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  const chk = page.locator("#chk-vibration");
  await expect(page.locator("#lbl-vibration")).toBeAttached();
  await setFright(page, "gentle");
  await expect(chk).toBeDisabled();
  await setFright(page, "night");
  await expect(chk).toBeEnabled();
  expect(problems).toEqual([]);
});

test("vibration switch is disabled under Reduced Motion", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  await expect(page.locator("#chk-vibration")).toBeDisabled();
  expect(problems).toEqual([]);
});
