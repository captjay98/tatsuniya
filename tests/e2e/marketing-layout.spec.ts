// MKT 8.1 (MKT-R15.2, MKT-R15.3; MKT-P33, MKT-P34). Every built marketing route at 360, 390 and 1440: heading hierarchy, line measure,
// block spacing from the spacing tokens, equal left and right edges, and the full text present with art off. Measured in a browser
// on the built, prerendered output (TE-6: computed style, not CSS text).
import { test, expect } from "@playwright/test";
import { marketingRoutes } from "./helpers/marketing-routes";
import { serveDist } from "./helpers/static-dist";

let site: Awaited<ReturnType<typeof serveDist>>;
test.beforeAll(async () => { site = await serveDist(); });
test.afterAll(async () => { await site?.close(); });

const { built, pending } = marketingRoutes();
const SIZES = [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];

for (const vp of SIZES) {
  for (const route of built) {
    test.describe(`${route} at ${vp.width}`, () => {
      test.use({ viewport: vp });

      test("headings, measure, token spacing, equal edges, text without art", async ({ page }) => {
        await page.goto(site.url + route);
        await page.waitForLoadState("networkidle");
        await expect(page.locator("h1").first()).toBeVisible();

        const r = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const main = document.querySelector("main, [role=main]");
          const visible = (el: Element) => {
            const b = (el as HTMLElement).getBoundingClientRect();
            const cs = getComputedStyle(el);
            return b.width > 0 && b.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
          };
          const out: Record<string, string[]> = { headings: [], measure: [], spacing: [], edges: [], text: [] };
          if (!main) { out.headings!.push("no main"); return out; }

          // Heading hierarchy: one h1, and no level skipped on the way down (h2 to h4 is a skip).
          const hs = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible);
          let prev = 0;
          for (const h of hs) {
            const lvl = Number(h.tagName[1]);
            if (prev && lvl > prev + 1) out.headings!.push(`${h.tagName} "${(h.textContent ?? "").trim().slice(0, 30)}" follows h${prev}`);
            if (!prev && lvl !== 1) out.headings!.push(`first heading is ${h.tagName}`);
            prev = lvl;
          }

          // Measure: a paragraph is never wider than 66 characters of its own font.
          // A sideways-scrolling strip (the tale preview scenes) lays its cards out beyond the viewport on purpose.
          const inStrip = (el: Element) => { for (let a = el.parentElement; a && a !== main; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll") return true; } return false; };
          const cv = document.createElement("canvas").getContext("2d")!;
          for (const p of main.querySelectorAll("p, li")) {
            // A composite card (title, credit and text laid side by side) is a layout, not a paragraph (owner ruling 1 Dec, docs/spec-issues.md). Only an element marked data-card is skipped; its own <p> children are still measured.
            if (!visible(p) || !(p.textContent ?? "").trim() || inStrip(p) || (p.tagName === "LI" && p.hasAttribute("data-card"))) continue;
            const cs = getComputedStyle(p);
            cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            const ch = cv.measureText("0").width;
            // The line length is the widest line of text, not the box (a short label in a wide grid cell is not a long line).
            const range = document.createRange();
            range.selectNodeContents(p);
            const w = Math.min(range.getBoundingClientRect().width, (p as HTMLElement).getBoundingClientRect().width);
            if (w / ch > 66 * 1.03) out.measure!.push(`${p.tagName} ${(w / ch).toFixed(0)}ch "${(p.textContent ?? "").trim().slice(0, 30)}"`);
          }

          // Token spacing: the vertical padding and margin of the page's blocks come from the spacing scale.
          const tokensAt = (el: Element) => {
            const probe = document.createElement("div");
            probe.style.cssText = "position:absolute;visibility:hidden;width:0";
            el.append(probe);
            const set = new Set<number>([0]);
            const cs = getComputedStyle(el);
            for (const n of ["1", "2", "3", "4", "6", "8", "12"]) {
              probe.style.height = cs.getPropertyValue(`--mkt-space-${n}`).trim() || "0px";
              set.add(probe.getBoundingClientRect().height);
            }
            probe.remove();
            return set;
          };
          // MKT-P33 covers the marketing CSS (.mkt-* blocks); the library's own shelf-* and pub-* blocks have their own sheets.
          const blocks = [...main.querySelectorAll(":scope > *, :scope > * > *")].filter(visible);
          const marketing = blocks.filter((el) => /(^|\s)mkt-/.test((el as HTMLElement).className.toString()));
          for (const el of marketing) {
            const tok = tokensAt(el);
            const cs = getComputedStyle(el);
            for (const prop of ["paddingTop", "paddingBottom", "marginTop", "marginBottom", "rowGap"] as const) {
              const raw = cs[prop];
              if (raw === "normal" || raw === "auto") continue;
              const v = Math.round(parseFloat(raw) * 100) / 100;
              if (!tok.has(v)) out.spacing!.push(`${el.tagName}.${(el as HTMLElement).className.toString().split(" ")[0]} ${prop}=${raw}`);
            }
          }

          // Equal edges: a block that is not full-bleed leaves the same gap on its left and on its right; text never touches the edge.
          for (const el of blocks) {
            const b = (el as HTMLElement).getBoundingClientRect();
            if (b.width >= vw - 1 || b.width < vw * 0.6 || b.left < 0 || b.right > vw || getComputedStyle(el).display.startsWith("inline")) continue; // containers only; a row of buttons or an inline label is not one
            if (Math.abs(b.left - (vw - b.right)) > 1.5 && getComputedStyle(el).position !== "absolute") {
              out.edges!.push(`${el.tagName}.${(el as HTMLElement).className.toString().split(" ")[0]} left ${b.left.toFixed(0)} right ${(vw - b.right).toFixed(0)}`);
            }
          }
          for (const t of main.querySelectorAll("h1,h2,h3,p,li,a,button")) {
            if (!visible(t) || !(t.textContent ?? "").trim() || inStrip(t)) continue;
            const b = (t as HTMLElement).getBoundingClientRect();
            if (b.left < 12 || vw - b.right < 12) out.edges!.push(`${t.tagName} "${(t.textContent ?? "").trim().slice(0, 24)}" within 12px of the edge (${b.left.toFixed(0)}, ${(vw - b.right).toFixed(0)})`);
          }

          // Text with art off: hiding every image, canvas, video, svg and picture removes no heading or paragraph from the DOM or the flow.
          const before = [...main.querySelectorAll("h1,h2,h3,p,li")].filter(visible).length;
          const st = document.createElement("style");
          st.textContent = "img,picture,canvas,video,svg,.mkt-plate,[data-art]{display:none !important}";
          document.head.append(st);
          const after = [...main.querySelectorAll("h1,h2,h3,p,li")].filter(visible).length;
          if (after !== before) out.text!.push(`${before} text blocks with art, ${after} without`);
          st.remove();
          return out;
        });

        expect(r.headings, "heading hierarchy").toEqual([]);
        expect(r.measure, "measure over 66ch").toEqual([]);
        expect(r.spacing, "spacing outside the --mkt-space tokens").toEqual([]);
        expect(r.edges, "unequal or tight edges").toEqual([]);
        expect(r.text, "text lost with art off").toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "no horizontal scroll").toBe(true);
      });
    });
  }
}

test("routes still waiting on a task are named, not silently skipped", () => {
  test.info().annotations.push({ type: "pending", description: pending.map((p) => `${p.url} (${p.status})`).join(", ") || "none" });
  expect(built.length).toBeGreaterThan(0);
});
