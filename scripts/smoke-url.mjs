// DEPLOY 5.2 (DEPLOY-R1.3, DEPLOY-R8.2). Usage: node scripts/smoke-url.mjs <url>   exit 0 clean, 1 a check failed or bad URL.
// Opens the URL in Chromium at the three viewports and fails on any off-origin request, failed request,
// console error or page error. It only reads the URL it is given.
import { pathToFileURL } from "node:url";

export const VIEWPORTS = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

/** Pure judgement over what a page did. Returns one message per problem group (empty means clean). */
export function judgeSmoke({ origin, requests, failed, consoleErrors, pageErrors }) {
  const out = [];
  const off = requests.filter((u) => !/^(data|blob):/.test(u) && new URL(u).origin !== origin);
  if (off.length) out.push(`off-origin request: ${[...new Set(off)].join(", ")}`);
  if (failed.length) out.push(`failed request: ${failed.join(", ")}`);
  if (consoleErrors.length) out.push(`console error: ${consoleErrors.join(" | ")}`);
  if (pageErrors.length) out.push(`page error: ${pageErrors.join(" | ")}`);
  return out;
}

export const SMOKE_PATHS = ["/", "/tales/auta-dodo/read"];

async function main(argv) {
  const url = argv[0];
  let parsed;
  try { parsed = new URL(url ?? ""); } catch { /* handled below */ }
  if (!parsed || !/^https?:$/.test(parsed.protocol)) {
    console.error("usage: node scripts/smoke-url.mjs <http(s) url>");
    return 1;
  }
  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  let failedChecks = 0;
  let checks = 0;
  try {
    for (const vp of VIEWPORTS) {
      for (const path of SMOKE_PATHS) {
        checks += 1;
        const page = await browser.newPage({ viewport: vp });
        const seen = { origin: parsed.origin, requests: [], failed: [], consoleErrors: [], pageErrors: [] };
        page.on("request", (r) => seen.requests.push(r.url()));
        page.on("requestfailed", (r) => seen.failed.push(`${r.url()} ${r.failure()?.errorText ?? ""}`.trim()));
        page.on("response", (r) => { if (r.status() >= 400) seen.failed.push(`${r.url()} ${r.status()}`); });
        page.on("console", (m) => { if (m.type() === "error") seen.consoleErrors.push(m.text()); });
        page.on("pageerror", (e) => seen.pageErrors.push(e.message));
        try {
          await page.goto(new URL(path, parsed.origin).href, { waitUntil: "networkidle", timeout: 30_000 });
          seen.origin = new URL(page.url()).origin; // after any http-to-https redirect
        } catch (e) {
          seen.pageErrors.push(`navigation: ${e.message.split("\n")[0]}`);
        }
        const problems = judgeSmoke(seen);
        const label = `${vp.width}x${vp.height} ${path}`;
        if (problems.length) {
          failedChecks += 1;
          for (const p of problems) console.log(`FAIL ${label}: ${p}`);
        } else {
          console.log(`ok   ${label} (${seen.requests.length} requests, all same origin)`);
        }
        await page.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(`${checks} checks, ${failedChecks} failed`);
  return failedChecks ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1); });
}
