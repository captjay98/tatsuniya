#!/usr/bin/env node
// Browser QA matrix for the static mocks (mocks/theater, mocks/monster-compare).
// 3 viewports x 3 fright levels x reduced motion on/off, per page.
// Read-only on the mocks; writes docs/evidence/qa/{results.json,*.jpg}.
//
// Needs playwright-core 1.65.0 (matches the installed chromium-headless-shell 1254):
//   npm i --prefix /tmp/tatsu-qa-pw --save-exact playwright-core@1.65.0
// then: QA_PW_DIR=/tmp/tatsu-qa-pw node scripts/qa-matrix.mjs
// Checks that cannot run (ids the mock does not have yet) are UNVERIFIED, never PASS.
import { createRequire } from "node:module";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const OUT = join(ROOT, "docs/evidence/qa");
const req = createRequire((process.env.QA_PW_DIR || "/tmp/tatsu-qa-pw") + "/");
let chromium;
try { ({ chromium } = req("playwright-core")); } catch {
  try { ({ chromium } = createRequire(ROOT + "/")("playwright-core")); } catch {
    console.error("playwright-core not found. Run: npm i --prefix /tmp/tatsu-qa-pw --save-exact playwright-core@1.65.0 (or npm ci in the repo)"); process.exit(2);
  }
}

// Target: the static mocks (default) or the built reader (`--target reader`, READ 4.4): `vite preview` over dist/.
const TARGET = process.argv.includes("--target") ? process.argv[process.argv.indexOf("--target") + 1] : "mocks";
const READER = TARGET === "reader";

const VIEWPORTS = [[360, 800], [390, 844], [1440, 900]];
const FRIGHTS = ["gentle", "night", "full-dark"];
const MOTIONS = ["off", "on"]; // "on" = reduced motion on
const contract = JSON.parse(await readFile(join(ROOT, "contract/stage-contract.json"), "utf8"));

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png", ".svg": "image/svg+xml", ".mp3": "audio/mpeg" };
const server = createServer(async (rq, rs) => {
  try {
    let p = normalize(decodeURIComponent(new URL(rq.url, "http://x").pathname));
    let f = join(ROOT, "mocks", p);
    if (!f.startsWith(join(ROOT, "mocks"))) { rs.writeHead(403).end(); return; }
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html");
    const b = await readFile(f);
    rs.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }).end(b);
  } catch { rs.writeHead(404).end("nf"); }
});
let ORIGIN, preview;
if (READER) {
  const { spawn } = await import("node:child_process");
  const PORT = 5197;
  ORIGIN = `http://127.0.0.1:${PORT}`;
  preview = spawn("npx", ["vite", "preview", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
  let up = false;
  for (let i = 0; i < 60 && !up; i++) { await new Promise((r) => setTimeout(r, 500)); up = await fetch(ORIGIN + "/").then((r) => r.status < 500, () => false); }
  if (!up) { preview.kill(); console.error("vite preview did not start (run `npm run build` first)"); process.exit(2); }
} else {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  ORIGIN = `http://127.0.0.1:${server.address().port}`;
}
const FILE_PREFIX = READER ? "reader-" : "";
await mkdir(OUT, { recursive: true });

const results = []; // { page, vp, fright, reduced, check, status, detail }
const add = (page, key, check, status, detail = "") => results.push({ page, ...key, check, status, detail });
const fmtFright = (f) => (f === "full-dark" ? "fulldark" : f);

const browser = await chromium.launch();

async function runCombo(pageName, url, [w, h], fright, reduced) {
  const key = { vp: `${w}x${h}`, fright, reduced };
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced === "on" ? "reduce" : "no-preference", deviceScaleFactor: 1, hasTouch: w < 800 });
  const page = await ctx.newPage();
  const external = [], errors = [], failed404 = [];
  page.on("request", (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith("data:") && !u.startsWith("blob:")) external.push(u); });
  page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(ORIGIN)) failed404.push(`${r.status()} ${r.url().replace(ORIGIN, "")}`); });
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  if (READER) {
    await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  }
  await page.goto(ORIGIN + url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const clickAttr = (a, v) => page.evaluate(([x, y]) => document.querySelector(`[${x}="${y}"]`)?.click(), [a, v]);

  // set fright + motion through the real UI
  if (READER) {
    await page.waitForSelector("#reader-root[data-status=ready]", { state: "attached", timeout: 30000 });
    const gateShown = await page.locator("#threshold-gate").isVisible();
    add(pageName, key, "#threshold-gate shown before the tale", gateShown ? "PASS" : "FAIL");
    await page.click("#gate-skip");
    await clickAttr("data-set-fright", fmtFright(fright));
    await clickAttr("data-set-motion", reduced === "on" ? "reduce" : "full");
  } else if (pageName === "theater") {
    await page.click("#btn-settings");
    await page.click(`[data-set-fright="${fmtFright(fright)}"]`);
    await page.click(`[data-set-motion="${reduced === "on" ? "reduce" : "full"}"]`);
    await page.keyboard.press("Escape");
  } else {
    await page.click(`[data-fright-opt="${fright}"]`);
    const pressed = (await page.getAttribute("#btn-reduced-motion", "aria-pressed")) === "true";
    if ((reduced === "on") !== pressed) await page.click("#btn-reduced-motion");
  }
  await page.waitForTimeout(700);

  // external network, console, 404
  add(pageName, key, "zero external requests", external.length ? "FAIL" : "PASS", external.slice(0, 3).join(" | "));
  add(pageName, key, "zero console errors", errors.length ? "FAIL" : "PASS", errors.slice(0, 3).join(" | "));
  add(pageName, key, "zero 4xx/5xx on origin", failed404.length ? "FAIL" : "PASS", failed404.slice(0, 5).join(" | "));

  // horizontal scroll
  const sw = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bsw: document.body.scrollWidth }));
  add(pageName, key, "scrollWidth <= clientWidth", sw.sw <= sw.cw ? "PASS" : "FAIL", `scrollWidth ${sw.sw}, clientWidth ${sw.cw}, body ${sw.bsw}`);

  // state attributes
  const attrs = await page.evaluate(() => ({ f: document.documentElement.dataset.fright, rm: document.documentElement.dataset.reducedMotion }));
  if (pageName === "theater" || READER) {
    // Reduced Motion forces Gentle (D16), so the reader's data-fright is gentle whenever reduced motion is on.
    const want = READER && reduced === "on" ? "gentle" : fmtFright(fright);
    add(pageName, key, "html[data-fright] matches", attrs.f === want ? "PASS" : "FAIL", `data-fright=${attrs.f}, expected ${want}`);
  }
  add(pageName, key, "html[data-reduced-motion] matches", attrs.rm === String(reduced === "on") ? "PASS" : "FAIL", `data-reduced-motion=${attrs.rm}`);

  // hooked-letter fonts
  const fonts = await page.evaluate(async () => {
    const fam = [...document.fonts].map((f) => `${f.family}:${f.status}`);
    const probe = "ɓɗƙƴ ƁƊƘƳ";
    const loadedGentium = await document.fonts.load('400 18px "Gentium Plus"', probe).then((a) => a.length).catch(() => -1);
    const ok = document.fonts.check('400 18px "Gentium Plus"', probe);
    // glyph test: hooked letters must not come out as fallback tofu = width differs from an unknown-glyph font
    const c = document.createElement("canvas").getContext("2d");
    c.font = '400 40px "Gentium Plus", monospace'; const a = c.measureText("ɓɗƙƴ").width;
    c.font = '400 40px monospace'; const b = c.measureText("ɓɗƙƴ").width;
    return { fam, loadedGentium, ok, wGentium: Math.round(a), wMono: Math.round(b) };
  });
  const fontOk = fonts.loadedGentium > 0 && fonts.ok && fonts.wGentium !== fonts.wMono;
  add(pageName, key, "hooked-letter font (Gentium Plus) loads and renders", fontOk ? "PASS" : "FAIL", `loaded faces ${fonts.loadedGentium}, check ${fonts.ok}, width ${fonts.wGentium} vs mono ${fonts.wMono}`);

  if (pageName === "theater" || READER) {
    // contract ids
    const miss = await page.evaluate((ids) => ids.filter((i) => !document.getElementById(i)), contract.ids);
    add(pageName, key, "contract ids present", miss.length ? "FAIL" : "PASS", miss.length ? `missing ${miss.length}: ${miss.slice(0, 8).join(",")}` : `${contract.ids.length} ids`);
    const forb = await page.evaluate(() => ["chk-ajami", "sub-ajami-wrap"].filter((i) => document.getElementById(i)));
    add(pageName, key, "forbidden ids absent", forb.length ? "FAIL" : "PASS", forb.join(","));

    // player bar targets
    const hasBar = await page.evaluate(() => !!document.getElementById("player-bar"));
    const sel = hasBar ? "#player-bar" : "footer.bottom-bar";
    add(pageName, key, "#player-bar exists", hasBar ? "PASS" : "UNVERIFIED", hasBar ? "" : "id not in the mock (docs/interfaces.md: 'not yet in the mock'); checked footer.bottom-bar instead");
    const small = await page.evaluate((s) => [...document.querySelectorAll(`${s} button, ${s} [role=tab], ${s} a`)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }).map((e) => { const r = e.getBoundingClientRect(); return { id: e.id || e.className || e.tagName, w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 44 || x.h < 44), sel);
    add(pageName, key, "player bar targets >= 44x44", small.length ? "FAIL" : "PASS", small.slice(0, 6).map((x) => `${x.id} ${x.w}x${x.h}`).join("; "));

    // threshold gate
    const gate = await page.evaluate(() => { const g = document.getElementById("threshold-gate"); return g ? { vis: getComputedStyle(g).display !== "none" } : null; });
    add(pageName, key, "#threshold-gate behaviour", gate ? "PASS" : "UNVERIFIED", gate ? JSON.stringify(gate) : "element not in the mock (spec addition, FRIGHT-R4); behaviour cannot be tested");

    // hotspots: walk the beats, clamp at every beat
    const nBeats = await page.evaluate(() => document.querySelectorAll("#steps > *").length);
    const bad = []; let pinsSeen = 0, tooSmall = [];
    for (let i = 0; i < Math.max(nBeats, 1); i++) {
      const rows = await page.evaluate(() => { const vw = document.documentElement.clientWidth; return [...document.querySelectorAll(".hotspot-pin")].map((p) => { const r = p.getBoundingClientRect(); return { id: p.dataset.id || p.textContent.trim().slice(0, 18), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), vw, op: getComputedStyle(p).opacity }; }); });
      for (const p of rows) { pinsSeen++; if (p.l < 8 || p.r > p.vw - 8) bad.push(`beat${i + 1} ${p.id} left ${p.l} right ${p.r} vw ${p.vw}`); if (p.h < 44) tooSmall.push(`beat${i + 1} ${p.id} ${p.w}x${p.h}`); }
      if (i < nBeats - 1) { await page.click("#btn-next"); await page.waitForTimeout(550); }
    }
    add(pageName, key, "hotspot clamp: rect.left >= 8 and right <= vw-8 (all beats)", pinsSeen === 0 ? "UNVERIFIED" : bad.length ? "FAIL" : "PASS", `${pinsSeen} pin measurements; ${bad.slice(0, 4).join("; ")}`);
    add(pageName, key, "hotspot pins >= 44 px tall", pinsSeen === 0 ? "UNVERIFIED" : tooSmall.length ? "FAIL" : "PASS", tooSmall.slice(0, 4).join("; "));
    if (!READER) { await page.click("#btn-settings"); // reopen, then back to beat 1 for the screenshot
    await page.keyboard.press("Escape"); }

    // reduced-motion fallback
    const mo = await page.evaluate(() => {
      const planes = ["plane-bg", "plane-mid", "plane-fg"].map((id) => [id, getComputedStyle(document.getElementById(id)).transform]);
      const inf = document.getAnimations().filter((a) => { const t = a.effect?.getComputedTiming?.(); return t && t.iterations === Infinity && a.playState === "running"; }).map((a) => a.animationName || a.transitionProperty || "anim");
      return { planes, inf, veil: getComputedStyle(document.getElementById("fitila-veil")).animationName };
    });
    if (reduced === "on") {
      const moving = mo.planes.filter(([, t]) => t !== "none" && t !== "matrix(1, 0, 0, 1, 0, 0)");
      add(pageName, key, "reduced motion: planes static", moving.length ? "FAIL" : "PASS", moving.map(([i, t]) => `${i} ${t}`).join("; "));
      add(pageName, key, "reduced motion: no infinite running animations", mo.inf.length ? "FAIL" : "PASS", [...new Set(mo.inf)].slice(0, 6).join(","));
    } else {
      add(pageName, key, "motion on: infinite animations reported (informational)", "INFO", `${mo.inf.length} running: ${[...new Set(mo.inf)].slice(0, 6).join(",")}`);
    }
    // sound must not start before a gesture
    const playing = await page.evaluate(() => [...document.querySelectorAll("audio")].filter((a) => !a.paused).length);
    add(pageName, key, "no audio playing before first tap", playing ? "FAIL" : "PASS", `${playing} playing`);
  } else {
    const small = await page.evaluate(() => [...document.querySelectorAll(".controls-bar button")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0; }).map((e) => { const r = e.getBoundingClientRect(); return { id: e.id || e.dataset.frightOpt || e.textContent.trim().slice(0, 14), w: Math.round(r.width), h: Math.round(r.height) }; }).filter((x) => x.w < 44 || x.h < 44));
    add(pageName, key, "control targets >= 44x44", small.length ? "FAIL" : "PASS", small.slice(0, 6).map((x) => `${x.id} ${x.w}x${x.h}`).join("; "));
    const stateOk = await page.evaluate(() => ({ rm: document.documentElement.dataset.reducedMotion, pressed: [...document.querySelectorAll("[data-fright-opt]")].filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.dataset.frightOpt) }));
    add(pageName, key, "exactly one fright option pressed and it is the chosen one", stateOk.pressed.length === 1 && stateOk.pressed[0] === fright ? "PASS" : "FAIL", `pressed ${stateOk.pressed.join(",")}`);
    const cv = await page.evaluate(() => { const c = document.getElementById("canvas-25d"); if (!c) return null; const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), cw: c.width }; });
    add(pageName, key, "monster canvas sized and inside viewport", cv && cv.w > 0 && cv.h > 0 && cv.w <= w ? "PASS" : "FAIL", JSON.stringify(cv));
  }

  // small screenshot (jpeg)
  const shot = `${FILE_PREFIX}${pageName}-${w}x${h}-${fright}-rm${reduced}.jpg`;
  await page.screenshot({ path: join(OUT, shot), type: "jpeg", quality: 40, fullPage: false });
  await ctx.close();
}

for (const [pageName, url] of READER ? [["reader", "/tales/auta-dodo/read"]] : [["theater", "/theater/index.html"], ["compare", "/monster-compare/index.html"]]) {
  for (const vp of VIEWPORTS) for (const f of FRIGHTS) for (const m of MOTIONS) {
    try { await runCombo(pageName, url, vp, f, m); }
    catch (e) { add(pageName, { vp: `${vp[0]}x${vp[1]}`, fright: f, reduced: m }, "combo ran", "FAIL", String(e.message).split("\n")[0]); }
  }
}

// static token check: each token declared once, on :root, in the theater CSS
const css = await readFile(join(ROOT, READER ? "src/styles/tokens.css" : "mocks/theater/motion-theater.css"), "utf8");
for (const t of contract.tokens) {
  const n = (css.match(new RegExp(`^\\s*${t.replace(/[-]/g, "\\-")}\\s*:`, "gm")) || []).length;
  add(READER ? "reader" : "theater", { vp: "static", fright: "-", reduced: "-" }, `token ${t} declared once`, n === 1 ? "PASS" : "FAIL", `${n} declarations`);
}

await browser.close(); server.close(); preview?.kill();
await writeFile(join(OUT, READER ? "results-reader.json" : "results.json"), JSON.stringify({ target: TARGET, playwrightCore: "1.65.x", generated: new Date().toISOString(), results }, null, 1));

const count = (s) => results.filter((r) => r.status === s).length;
const combos = new Set(results.filter((r) => r.vp !== "static").map((r) => `${r.page}|${r.vp}|${r.fright}|${r.reduced}`)).size;
console.log(`combos ${combos}; checks ${results.length}; PASS ${count("PASS")} FAIL ${count("FAIL")} UNVERIFIED ${count("UNVERIFIED")} INFO ${count("INFO")}`);
const agg = new Map();
for (const r of results.filter((x) => x.status === "FAIL" || x.status === "UNVERIFIED")) {
  const k = `${r.status} | ${r.page} | ${r.check}`; const a = agg.get(k) || { n: 0, ex: r.detail, where: [] };
  a.n++; a.where.push(`${r.vp}/${r.fright}/rm${r.reduced}`); agg.set(k, a);
}
for (const [k, a] of agg) console.log(`${k} x${a.n} :: ${a.ex} [${a.where.slice(0, 3).join(", ")}${a.n > 3 ? ", ..." : ""}]`);
process.exit(count("FAIL") ? 1 : 0);
