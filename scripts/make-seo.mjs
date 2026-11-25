// MKT 7.2 (MKT-R12.3, MKT-R12.4). After `vite build`: writes sitemap.xml and robots.txt into dist/client from the prerendered
// routes, and fails when any built page carries JSON-LD of a type that is not allowed.
// Usage: node scripts/make-seo.mjs [--dist <dir>]     Exit: 0 ok, 1 a page failed the JSON-LD check or no build, 2 usage.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { indexableRoutes, sitemapXml, robotsTxt, checkJsonLd, originIsSet } from "./lib/seo-files.mjs";

function main(argv) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let dist = path.join(root, "dist");
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--dist" && argv[i + 1]) dist = path.resolve(argv[++i]);
    else { console.error("usage: node scripts/make-seo.mjs [--dist <dir>]"); return 2; }
  }
  const client = path.join(dist, "client");
  if (!fs.existsSync(path.join(client, "index.html"))) { console.error(`make-seo: ${client}/index.html not found: run the build first`); return 1; }
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));

  const problems = [];
  const pages = [...fs.readdirSync(client, { recursive: true })].filter((f) => String(f).endsWith(".html"));
  for (const f of pages) problems.push(...checkJsonLd(fs.readFileSync(path.join(client, String(f)), "utf8"), String(f)));
  for (const p of problems) console.error(`FAIL ${p}`);

  const routes = indexableRoutes(client);
  // robots.txt also lives in public/, so a bare `vite build` (several tests rebuild dist) still ships it.
  const robots = robotsTxt(cfg.origin);
  const pub = path.join(root, "public/robots.txt");
  if (!fs.existsSync(pub) || fs.readFileSync(pub, "utf8") !== robots) fs.writeFileSync(pub, robots); // untouched when equal (N-4)
  fs.writeFileSync(path.join(client, "robots.txt"), robots);
  const xml = sitemapXml(cfg.origin, routes);
  if (xml) { fs.writeFileSync(path.join(client, "sitemap.xml"), xml); console.log(`make-seo: sitemap.xml lists ${routes.length} routes`); }
  else { fs.rmSync(path.join(client, "sitemap.xml"), { force: true }); console.log(`make-seo: origin not set in config/marketing.json; sitemap.xml not written (${routes.length} indexable routes found)`); }
  console.log(`make-seo: robots.txt written${originIsSet(cfg.origin) ? " with the sitemap line" : " without a sitemap line"}; ${pages.length} pages checked for JSON-LD`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
