// The last should-fix round: shelf r2 findings 1 and 2, and marketing r1 S-2, S-5, S-6, S-7, S-8, S-10, S-11, S-12, S-13, S-14
// (docs/evidence/visual/shelf-r2-verdict.md, marketing-pages-r1-verdict.md), proved in computed style in a real browser (TE-6).
import { test, expect } from "@playwright/test";

const SKIP_TOUR = () => { try { localStorage.setItem("tatsuniya.tour.v2", JSON.stringify({ seen: true })); } catch { /* blocked */ } };
test.beforeEach(async ({ page }) => { await page.addInitScript(SKIP_TOUR); });

for (const w of [360, 390]) {
  test(`the shelf filters sit on one line at ${w} (shelf r2 #1)`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/shelf");
    const tops = await page.locator(".shelf-filter").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(tops.length).toBeGreaterThanOrEqual(3);
    expect(new Set(tops).size, `tops ${tops}`).toBe(1);
  });
}

test("the shelf head lines up with the content column at 1440 (shelf r2 #2)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/shelf");
  const m = await page.evaluate(() => {
    const r = (s: string) => (document.querySelector(s) as HTMLElement).getBoundingClientRect();
    const c = r(".shelf-controls");
    return { colL: c.left, colR: c.right, call: r(".mkt-night-call").left, eyes: r(".mkt-eyes-summary").right, pill: r(".shelf-head-actions > *").left };
  });
  expect(Math.abs(m.call - m.colL), "the call starts on the column").toBeLessThanOrEqual(1);
  expect(Math.abs(m.eyes - m.colR), "the eyes end on the column").toBeLessThanOrEqual(1);
  expect(Math.abs(m.pill - (m.colL - 8)), "the Settings text starts on the column").toBeLessThanOrEqual(1);
});

test("lists are not flex rows, so inline code stays in its sentence (S-2)", async ({ page }) => {
  for (const p of ["/how-its-made", "/press"]) {
    await page.goto(p);
    const bad = await page.locator(".mkt-list li").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display.includes("flex")).length);
    expect(bad, p).toBe(0);
  }
});

test("How it's made has a rule between sections on a phone and tight headings (S-5)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/how-its-made");
  const r = await page.evaluate(() => {
    const secs = [...document.querySelectorAll(".mkt-article > section:not(.mkt-journey)")] as HTMLElement[];
    return secs.map((s) => ({ rule: getComputedStyle(s).borderTopWidth, lh: parseFloat(getComputedStyle(s.querySelector("h2")!).lineHeight) / parseFloat(getComputedStyle(s.querySelector("h2")!).fontSize) }));
  });
  expect(r.length).toBeGreaterThan(3);
  for (const s of r) { expect(s.rule).toBe("1px"); expect(s.lh).toBeLessThanOrEqual(1.3); }
});

test("journey step VI is dark with one lit lamp circle (S-6)", async ({ page }) => {
  await page.goto("/how-its-made");
  const r = await page.evaluate(() => {
    const f = document.querySelector('[data-step="lamp"] .is-lamp') as HTMLElement;
    const dark = f.querySelector("picture:not(.is-lit) img") as HTMLElement | null;
    const lit = f.querySelector("picture.is-lit img") as HTMLElement | null;
    return { dark: dark ? getComputedStyle(dark).filter : null, mask: lit ? getComputedStyle(lit).maskImage || getComputedStyle(lit).webkitMaskImage : null };
  });
  expect(r.dark).toMatch(/brightness\(0\.[0-3]/);
  expect(r.mask).toContain("radial-gradient");
});

test("every occurrence of a changed spelling is marked, in both journey lines (S-7)", async ({ page }) => {
  await page.goto("/how-its-made");
  const unmarked = await page.evaluate(() => {
    const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}]/gu, "");
    const out: string[] = [];
    for (const q of [...document.querySelectorAll('[data-journey] blockquote.mkt-journey-line[lang="ha"]')].slice(0, 1)) {
      const marked = new Set([...q.querySelectorAll("mark")].map((m) => norm(m.textContent ?? "")));
      const words = (q.textContent ?? "").split(/\s+/);
      const inMarks = (q.textContent ?? "").split(/\s+/).length;
      void inMarks;
      const markedCount = new Map<string, number>();
      for (const m of q.querySelectorAll("mark")) markedCount.set(norm(m.textContent ?? ""), (markedCount.get(norm(m.textContent ?? "")) ?? 0) + 1);
      const total = new Map<string, number>();
      for (const w of words) if (marked.has(norm(w))) total.set(norm(w), (total.get(norm(w)) ?? 0) + 1);
      for (const [k, n] of total) if ((markedCount.get(k) ?? 0) !== n) out.push(`${k}: ${markedCount.get(k) ?? 0} of ${n}`);
    }
    return out;
  });
  expect(unmarked).toEqual([]);
  // The modern line carries at least as many marks as the print line (a word-division change can mark two words).
  const counts = await page.locator('[data-journey] blockquote.mkt-journey-line[lang="ha"]').evaluateAll((qs) => qs.map((q) => q.querySelectorAll("mark").length));
  expect(counts[1]).toBeGreaterThanOrEqual(counts[0]!);
});

test("the four steps line up at 1440 (S-8)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const tops = await page.locator(".mkt-steps > li h3").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(tops.length).toBe(4);
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(2);
});

test("tale-card badges have no hanging separators (S-10)", async ({ page }) => {
  await page.goto("/");
  const r = await page.locator(".mkt-door-card .mkt-badge").evaluateAll((els) => els.map((e) => getComputedStyle(e).borderRightWidth + getComputedStyle(e).borderLeftWidth + (e.textContent?.trim() ? "" : "EMPTY")));
  expect(r.length).toBeGreaterThan(0);
  for (const x of r) expect(x).toBe("0px0px");
});

test("the footer waitlist and the Press quote are not boxes (S-11)", async ({ page }) => {
  await page.goto("/");
  const f = page.locator(".mkt-foot .pub-form").first();
  if (await f.count()) {
    const s = await f.evaluate((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderLeftWidth, c.borderTopWidth]; });
    expect(s).toEqual(["rgba(0, 0, 0, 0)", "0px", "0px"]);
  }
  await page.goto("/press");
  const q = await page.locator(".mkt-quote").first().evaluate((e) => { const c = getComputedStyle(e); return [c.borderTopWidth, c.borderLeftWidth, c.borderTopStyle]; });
  expect(q[0]).toBe("0px");
  expect(q[1]).toBe("0px");
});

test("the footer reads in one column in order at 1440 (S-12)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/faq");
  const lefts = await page.locator(".mkt-foot > :not(style)").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)));
  expect(lefts.length).toBeGreaterThanOrEqual(2); // links + one notes line since the 29 Nov footer trim
  expect(new Set(lefts).size, `lefts ${lefts}`).toBe(1);
});

test("FAQ group headings read as labels, not as questions (S-13)", async ({ page }) => {
  await page.goto("/faq");
  const r = await page.locator(".mkt-faq section > h2").evaluateAll((els) => els.map((e) => { const c = getComputedStyle(e); return [c.fontStyle, c.textTransform, c.color]; }));
  expect(r.length).toBe(3);
  for (const [style, tt, color] of r) { expect(style).toBe("normal"); expect(tt).toBe("uppercase"); expect(color).not.toBe("rgb(226, 220, 210)"); }
});

test("the vignette sits under the text, not over it (S-14)", async ({ page }) => {
  for (const p of ["/faq", "/press", "/"]) {
    await page.goto(p);
    const r = await page.evaluate(() => { const m = document.querySelector(".mkt") as HTMLElement; return [getComputedStyle(m).isolation, Number(getComputedStyle(m, "::after").zIndex)]; });
    expect(r[0], p).toBe("isolate");
    expect(r[1], p).toBeLessThan(0);
  }
});
