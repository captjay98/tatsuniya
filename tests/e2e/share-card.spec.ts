// PACK 3.2. Requirements PACK-R4.1, PACK-R4.4, PACK-R4.5. Property PACK-P8.
// Runs the real module in a real browser canvas. The dialog itself ports from the mock in task 5.1; this checks the drawing,
// the PNG, the file name and the font wait.
import { test, expect } from "@playwright/test";

const TALE = {
  slug: "auta-dodo",
  title: { ha: "Auta da Dodo", en: "Auta and the Dodo" },
  source: { collectorTranslator: "A. J. N. Tremearne", year: 1913 },
  review: { status: "retelling-draft", by: null, date: null, needsNativeReview: true },
};
const BEAT = { n: 4, ha: "Ɓarawo ɗan ƙauye ya ƙi ƴa.", en: "A thief, a village boy, refused the child.", sourcePage: "EN p. 408" };

test("the share card is a 1080x1350 untainted PNG, drawn after the font loads, with the right file name", async ({ page, baseURL }) => {
  const requests: string[] = [];
  page.on("request", (r) => { if (!r.url().startsWith(baseURL ?? "")) requests.push(r.url()); });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const out = await page.evaluate(async ({ tale, beat }) => {
    const url = "/src/lib/share-card.ts"; // a variable, so tsc does not try to resolve a browser-only path
    const m = await import(/* @vite-ignore */ url);
    const log: string[] = [];
    const orig = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...a: Parameters<typeof orig>) { if (!log.includes("draw")) log.push("draw"); return orig.apply(this, a); };
    const fonts = { load: async (spec: string) => { log.push(`load:${spec}`); await document.fonts.load(spec, "ɓɗƙƴ"); return []; } };
    const preview = document.createElement("canvas");
    preview.width = 900; preview.height = 1125;
    document.body.appendChild(preview);
    const card = await m.makeShareCard(tale, beat, { fonts });
    m.drawSharePreview(preview, card.canvas);
    const blob = await card.toBlob();
    const bmp = await createImageBitmap(blob);
    const pv = preview.getContext("2d")!.getImageData(450, 560, 1, 1).data;
    const corner = card.canvas.getContext("2d")!.getImageData(2, 2, 1, 1).data;
    CanvasRenderingContext2D.prototype.fillText = orig;
    return {
      log, type: blob.type, w: bmp.width, h: bmp.height, pvAlpha: pv[3], corner: [corner[0], corner[1], corner[2]],
      name: m.shareCardFileName("auta-dodo", 4), truncated: card.layout.truncated, fontPx: card.layout.fontPx,
    };
  }, { tale: TALE, beat: BEAT });
  expect(out.type).toBe("image/png");
  expect([out.w, out.h]).toEqual([1080, 1350]);
  expect(out.name).toBe("tatsuniya-auta-dodo-4.png");
  expect(out.log[0]).toMatch(/^load:.*Gentium Plus/);
  expect(out.log.indexOf("draw")).toBeGreaterThan(0);
  expect(out.pvAlpha).toBe(255);
  // soot background, not transparent black and not white
  expect(out.corner.every((c) => c < 60)).toBe(true);
  expect(out.fontPx).toBeGreaterThanOrEqual(28);
  expect(requests).toEqual([]);
});

test("a canvas that cannot make a PNG says 'Could not make the card'", async ({ page }) => {
  await page.goto("/");
  const msg = await page.evaluate(async ({ tale, beat }) => {
    const url = "/src/lib/share-card.ts"; // a variable, so tsc does not try to resolve a browser-only path
    const m = await import(/* @vite-ignore */ url);
    const fonts = { load: async () => [] };
    const card = await m.makeShareCard(tale, beat, { fonts });
    card.canvas.toBlob = (cb: BlobCallback) => cb(null);
    const r = await m.shareCardResult(card);
    return r;
  }, { tale: TALE, beat: BEAT });
  expect(msg).toEqual({ ok: false, message: "Could not make the card" });
});
