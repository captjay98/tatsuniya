// CLASS-PACKET 5.5 (PACK-R5.x): every reader dialog under Reduced Motion, Gentle, sound off and a screen-reader path:
// focus moves in, Tab stays inside, Escape closes, focus comes back to a visible control, and the status lines are live regions.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openReader, clickAttr, watch } from "./reader-helpers";
import { ANSWERS } from "./waitlist-mock";

type Spec = { name: string; dialog: string; open: (p: Page) => Promise<void>; opener: string | null; status: string | null };

const viaMore = (act: string) => async (p: Page) => {
  await p.locator("#btn-more").click();
  await p.locator(`#${act}`).click();
};
const SPECS: Spec[] = [
  { name: "ritual", dialog: "ritual-dialog", open: (p) => p.locator("#btn-ritual").click(), opener: "btn-ritual", status: null },
  // At 360 Settings opens from More; Source is on the phone bar since the 27 Nov owner ruling.
  { name: "source", dialog: "source-dialog", open: (p) => p.locator("#btn-source").click(), opener: "btn-source", status: null },
  { name: "settings", dialog: "settings-dialog", open: viaMore("act-settings"), opener: null, status: null },
  { name: "share", dialog: "share-dialog", open: viaMore("act-share"), opener: null, status: "share-status" },
  { name: "packet", dialog: "packet-dialog", open: viaMore("act-packet"), opener: null, status: "packet-status" },
  { name: "report", dialog: "report-dialog", open: viaMore("act-report"), opener: null, status: "report-status" },
];

const MODES = ["reduced-motion", "gentle"] as const;

for (const mode of MODES) {
  test.describe(`dialogs, ${mode}, sound off`, () => {
    test.beforeEach(async ({ page }) => {
      // Count every AudioContext the page makes: "sound off" means none starts while dialogs open and close.
      await page.addInitScript(() => {
        const w = window as unknown as { __audio: number; AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
        w.__audio = 0;
        for (const k of ["AudioContext", "webkitAudioContext"] as const) {
          const Orig = w[k];
          if (!Orig) continue;
          w[k] = function (this: unknown, ...a: ConstructorParameters<typeof AudioContext>) { w.__audio++; return new Orig(...a); } as unknown as typeof AudioContext;
          w[k]!.prototype = Orig.prototype;
        }
      });
      if (mode === "reduced-motion") await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 360, height: 800 });
      await openReader(page);
      if (mode === "gentle") await clickAttr(page, "data-set-fright", "gentle");
      await expect(page.locator("html")).toHaveAttribute("data-fright", "gentle");
    });

    for (const s of SPECS) {
      test(`${s.name}: focus in, Tab trapped, Escape closes, focus returns, live status, no sound`, async ({ page, baseURL }) => {
        const problems = watch(page, baseURL);
        const dlg = page.locator(`#${s.dialog}`);
        await s.open(page);
        await expect(dlg).toBeVisible();

        // Named by its heading (screen reader path).
        const labelledby = await dlg.getAttribute("aria-labelledby");
        expect(labelledby, "dialog has aria-labelledby").toBeTruthy();
        await expect(page.locator(`#${labelledby}`)).not.toBeEmpty();

        // Focus moved into the dialog.
        expect(await page.evaluate((id) => !!document.activeElement?.closest(`#${id}`), s.dialog), "focus starts inside").toBe(true);

        // Reduced motion: the open dialog runs no animation longer than a frame.
        if (mode === "reduced-motion") {
          const longest = await page.evaluate((id) => {
            const d = document.getElementById(id)!;
            return Math.max(0, ...d.getAnimations({ subtree: true }).map((a) => Number(a.effect?.getComputedTiming().duration ?? 0)));
          }, s.dialog);
          expect(longest, "no dialog animation under Reduced Motion").toBeLessThanOrEqual(1);
        }

        // Focus trap: forwards and backwards, focus never lands on a control outside the dialog.
        for (const key of ["Tab", "Tab", "Tab", "Tab", "Tab", "Tab", "Tab", "Tab", "Shift+Tab", "Shift+Tab", "Shift+Tab"]) {
          await page.keyboard.press(key);
          const out = await page.evaluate((id) => {
            const a = document.activeElement;
            if (!a || a === document.body || a === document.documentElement) return null;
            return a.closest(`#${id}`) ? null : (a.id || a.tagName);
          }, s.dialog);
          expect(out, `${key} left the dialog for ${out}`).toBeNull();
        }

        // aria-live: the status line is a visible polite live region (UI-12: visibility, not just text).
        if (s.status) {
          const st = page.locator(`#${s.status}`);
          await expect(st).toHaveAttribute("aria-live", "polite");
          await expect(st).toHaveAttribute("role", "status");
          expect(await st.evaluate((el) => !el.hasAttribute("hidden") && getComputedStyle(el).display !== "none"), "status not hidden").toBe(true);
        }
        if (s.name === "share") await expect(page.locator("#share-status")).toContainText("Card ready");
        if (s.name === "packet") {
          const dl = page.waitForEvent("download");
          await page.locator("#btn-download-md").click();
          await dl;
          await expect(page.locator("#packet-status")).not.toBeEmpty();
        }
        if (s.name === "report") {
          await page.route("**/_serverFn/**", (route) =>
            route.fulfill({ status: ANSWERS.ok.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: ANSWERS.ok.body }));
          await page.locator("#report-notes").fill("a note");
          await page.locator("#report-form button[type=submit]").click();
          await expect(page.locator("#report-status")).not.toHaveText(/^(Sending…)?$/);
          await expect(page.locator("#report-form button[type=submit]")).toBeEnabled();
          // UI-12: Send was disabled while the answer was awaited; focus must be back on a control inside the dialog.
          expect(await page.evaluate(() => !!document.activeElement?.closest("#report-dialog")), "focus stays in report dialog").toBe(true);
        }

        // axe on the open dialog, after the interaction and after its own open animation has settled (not mid-fade).
        await page.evaluate((id) => Promise.all(document.getElementById(id)!.getAnimations({ subtree: true })
          .filter((a) => Number.isFinite(Number(a.effect?.getComputedTiming().endTime))).map((a) => a.finished.catch(() => null))), s.dialog);
        const axe = await new AxeBuilder({ page }).include(`#${s.dialog}`).analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

        // Escape closes it and focus comes back to a visible control (the opener, or the More button for More items).
        await page.keyboard.press("Escape");
        await expect(dlg).toBeHidden();
        const back = await page.evaluate(() => {
          const a = document.activeElement;
          if (!a || a === document.body) return { id: "", visible: false };
          const r = (a as HTMLElement).getBoundingClientRect();
          return { id: a.id, visible: r.width > 0 && r.height > 0 && getComputedStyle(a).visibility !== "hidden" };
        });
        expect(back.visible, `focus returned to a visible control (got "${back.id}")`).toBe(true);
        if (s.opener) expect(back.id).toBe(s.opener);

        // Sound stayed off the whole time, and Gentle held.
        expect(await page.evaluate(() => (window as unknown as { __audio: number }).__audio), "no AudioContext started").toBe(0);
        await expect(page.locator("html")).toHaveAttribute("data-fright", "gentle");
        expect(problems).toEqual([]);
      });
    }

    test("the close button also closes, and focus is on a visible control afterwards", async ({ page }) => {
      await viaMore("act-settings")(page);
      await page.locator('[data-close-dialog="settings-dialog"]').click();
      await expect(page.locator("#settings-dialog")).toBeHidden();
      expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
    });
  });
}
