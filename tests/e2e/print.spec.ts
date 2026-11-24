// PACK 1.3. Requirements PACK-R2.1, PACK-R2.2, PACK-R2.3. Property PACK-P5.
// The packet is rendered from the compiled auta-dodo tale with packetToHtml, beside a dummy stage, player bar and controls,
// then the page is emulated as print on A4 and Letter. src/styles/print.css is linked directly (it is not wired into a route yet).
import { test, expect, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { buildPacket, packetToHtml } from "../../src/lib/packet";

const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
const MM = 96 / 25.4;
const PAPERS = [
  { name: "A4", w: 210, h: 297, pdf: "A4" as const },
  { name: "Letter", w: 215.9, h: 279.4, pdf: "Letter" as const },
];

async function load(page: Page, paper: (typeof PAPERS)[number]) {
  await page.goto("/", { waitUntil: "networkidle" }); // let hydration finish, or React replaces the injected body
  const html = packetToHtml(buildPacket(tale));
  await page.evaluate(async (h) => {
    document.documentElement.setAttribute("data-fright", "full-dark");
    document.body.innerHTML = `
      <header class="site-head"><button id="btn-settings">Settings</button></header>
      <main id="theater-shell" style="background:#0b0907;color:#efe4cf"><div id="stage">stage</div>
        <footer id="player-bar"><button id="btn-play">Play</button></footer></main>
      <div class="packet-actions"><button id="btn-print-packet">Print View</button></div>
      ${h}`;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/src/styles/print.css";
    document.head.appendChild(link);
    await new Promise((res) => { link.onload = res; link.onerror = res; });
  }, html);
  await page.emulateMedia({ media: "print" });
  // The content box of the sheet: paper width minus the 15 mm minimum margin on both sides.
  await page.setViewportSize({ width: Math.round(paper.w * MM), height: Math.round(paper.h * MM) });
}

for (const paper of PAPERS) {
  test.describe(`print emulation on ${paper.name} (PACK-P5)`, () => {
    test("the stage, the player bar and every control are not displayed", async ({ page }) => {
      await load(page, paper);
      for (const sel of ["#theater-shell", "#stage", "#player-bar", ".site-head", "#btn-print-packet", ".packet-actions", "#btn-play"]) {
        expect(await page.locator(sel).evaluate((e) => getComputedStyle(e).display), sel).toBe("none");
      }
      await expect(page.locator(".packet-print")).toBeVisible();
    });

    test("text is black on white, at least 12 px, in a face with the hooked letters", async ({ page }) => {
      await load(page, paper);
      const s = await page.evaluate(() => {
        const cs = (e: Element) => getComputedStyle(e);
        const td = document.querySelector(".packet-table td")!;
        const th = document.querySelector(".packet-table th")!;
        return {
          bodyBg: cs(document.body).backgroundColor, bodyColor: cs(document.body).color,
          tdColor: cs(td).color, tdBg: cs(td).backgroundColor, thColor: cs(th).color, thBg: cs(th).backgroundColor,
          tdSize: parseFloat(cs(td).fontSize), thSize: parseFloat(cs(th).fontSize), family: cs(td).fontFamily,
        };
      });
      expect(s.bodyBg).toBe("rgb(255, 255, 255)");
      expect(s.bodyColor).toBe("rgb(0, 0, 0)");
      expect(s.tdColor).toBe("rgb(0, 0, 0)");
      expect(s.thColor).toBe("rgb(0, 0, 0)");
      expect(["rgba(0, 0, 0, 0)", "rgb(255, 255, 255)"]).toContain(s.tdBg);
      expect(["rgba(0, 0, 0, 0)", "rgb(255, 255, 255)"]).toContain(s.thBg);
      expect(s.tdSize).toBeGreaterThanOrEqual(12);
      expect(s.thSize).toBeGreaterThanOrEqual(12);
      expect(s.family).toContain("Gentium Plus");
    });

    test("rows do not split, the header repeats", async ({ page }) => {
      await load(page, paper);
      const r = await page.evaluate(() => ({
        rows: [...document.querySelectorAll(".packet-table tr")].map((e) => getComputedStyle(e).breakInside),
        heads: [...document.querySelectorAll(".packet-table thead")].map((e) => getComputedStyle(e).display),
      }));
      expect(r.rows.length).toBeGreaterThan(10);
      expect(new Set(r.rows)).toEqual(new Set(["avoid"]));
      expect(new Set(r.heads)).toEqual(new Set(["table-header-group"]));
    });

    test("the page margin is at least 15 mm and no column is clipped", async ({ page }) => {
      await load(page, paper);
      const margins = await page.evaluate(() => {
        const out: string[] = [];
        for (const sh of [...document.styleSheets]) {
          let rules: CSSRuleList;
          try { rules = sh.cssRules; } catch { continue; }
          const walk = (list: CSSRuleList) => {
            for (const r of [...list]) {
              if (r instanceof CSSPageRule) out.push(r.style.marginTop, r.style.marginRight, r.style.marginBottom, r.style.marginLeft);
              else if ("cssRules" in r) walk((r as CSSGroupingRule).cssRules);
            }
          };
          walk(rules);
        }
        return out;
      });
      expect(margins.length).toBeGreaterThanOrEqual(4);
      for (const m of margins) expect(m).toMatch(/^\d+(\.\d+)?mm$/), expect(parseFloat(m)).toBeGreaterThanOrEqual(15);
      // Lay the sheet out at the printable width (paper minus margins) and look for overflow.
      const m = parseFloat(margins[1]!);
      await page.setViewportSize({ width: Math.floor((paper.w - 2 * m) * MM), height: 900 });
      const o = await page.evaluate(() => {
        const sec = document.querySelector(".packet-print") as HTMLElement;
        const tables = [...document.querySelectorAll<HTMLElement>(".packet-table")];
        return {
          doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          sec: sec.scrollWidth - sec.clientWidth,
          tables: tables.map((t) => t.scrollWidth - t.clientWidth),
          cells: [...document.querySelectorAll<HTMLElement>(".packet-table td, .packet-table th")].filter((c) => c.scrollWidth > c.clientWidth + 1).length,
        };
      });
      expect(o.doc).toBeLessThanOrEqual(0);
      expect(o.sec).toBeLessThanOrEqual(0);
      for (const t of o.tables) expect(t).toBeLessThanOrEqual(0);
      expect(o.cells).toBe(0);
    });

    test("the browser makes a multi-page PDF (header only checked: %PDF- and page count, not its text)", async ({ page }) => {
      await load(page, paper);
      const pdf = await page.pdf({ format: paper.pdf, preferCSSPageSize: false });
      expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      expect(pages).toBeGreaterThan(1);
    });
  });
}
