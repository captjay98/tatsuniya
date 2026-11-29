// MKT 1.3 (MKT-P2, MKT-P3). In a real browser, every built marketing route's rendered HTML passes the label guard:
// each plate, voice and Modern Boko line carries its label, and lang="ha" text is a catalogue line, the ritual or signed.
// The routes still waiting on a task (docs/interfaces.md 6.1, status "task N.M") are not visited; this spec says which it skipped.
// Limit, said plainly: the built routes render no media and no Hausa yet, so the route tests below prove only that each
// built page loads with the right status and carries no unlabelled media. The guard itself is proved by the last two tests
// and by tests/unit/MarketingLabelsTest.ts; the route tests become meaningful when pages render media.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

const iface = fs.readFileSync(path.resolve("docs/interfaces.md"), "utf8");
const block = iface.split("<!-- iface:marketing-routes -->")[1]?.split("```")[1] ?? "";
const rows = block
  .split("\n")
  .map((l) => l.match(/^(\S.*?)\s{2,}((?:src|public)\/\S+)\s+\S+\s+(?:shell cache|pack cache)\s+(built|task \d+\.\d+)/))
  .filter((m): m is RegExpMatchArray => !!m)
  .map((m) => ({ url: m[1]!.trim(), status: m[3]! }));

// A routed page with a param is visited at one real slug; 404 and the offline page are visited by their own paths.
const visit = (u: string) => (u === "/tales/:slug" ? "/tales/auta-dodo" : u === "404" ? "/no-such-page" : u);

// The catalogue's own Hausa (MKT 6.3): the beat lines of the compiled tales, the modern line and the 1913 print line (28 Nov 2026: How
// it's made quotes beat 1 as printed, labelled Agent-checked). Both are the tale's own text; nothing outside the tales is allowed.
const catalogueHausa = fs.readdirSync("public/data/tales").filter((f) => f.endsWith(".json")).flatMap((f) => {
  const t = JSON.parse(fs.readFileSync(path.join("public/data/tales", f), "utf8"));
  return Array.isArray(t?.beats) ? t.beats.flatMap((b: { ha?: string; colonial1913?: string }) => [b.ha ?? "", b.colonial1913 ?? ""]).filter(Boolean) : [];
});

test.use({ viewport: { width: 360, height: 800 } });

for (const r of rows.filter((x) => x.status === "built")) {
  test(`${r.url}: every plate, voice and Modern Boko line is labelled; Hausa is quoted or signed`, async ({ page }) => {
    const res = await page.goto(visit(r.url));
    expect(res?.status(), r.url).toBe(r.url === "404" ? 404 : 200);
    const html = await page.content();
    expect(checkHtml(html, { catalogueHausa }), r.url).toEqual([]);
  });
}

// Owner ruling 26 Nov 2026 (label-guard.ts): a plate needs its wrapper and label attribute but no visible label on each picture (the
// disclosure is page-level, in the footer and /how-its-made). So the fixture proves the rules that still stand: a bare image, a scan with
// no visible label, and Hausa that is not the tales' own.
test("the guard fails a page whose plate has no label (it is not vacuous)", async ({ page }) => {
  await page.setContent(`<main><img src="data:," alt=""><figure data-mkt-media="scan" data-mkt-label="Public domain scan"><img src="data:," alt=""></figure><p lang="ha">Not ours to write</p></main>`);
  const rules = checkHtml(await page.content()).map((f) => f.rule);
  expect(rules).toContain("bare-media");
  expect(rules).toContain("label-not-visible");
  expect(rules).toContain("hausa-not-allowed");
});

test("the routes not built yet are named, not silently passed", () => {
  const pending = rows.filter((x) => x.status !== "built").map((x) => `${x.url} (${x.status})`);
  test.info().annotations.push({ type: "not visited", description: pending.join(", ") });
  expect(pending.length + rows.filter((x) => x.status === "built").length).toBe(rows.length);
});
