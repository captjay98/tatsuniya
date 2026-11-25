// MKT 7.2 (MKT-R12.3, MKT-R12.4; MKT-P25). Sitemap, robots and the JSON-LD check, from the built (prerendered) routes.
import fs from "node:fs";
import path from "node:path";

export const ALLOWED_LD_TYPES = new Set(["WebSite", "Organization", "CreativeWork", "FAQPage", "Question", "Answer"]);
/** Never emitted: nothing is reviewed or rated, nothing is priced, and no trailer file is rendered (MKT-R12.4). */
export const FORBIDDEN_LD_TYPES = ["Review", "AggregateRating", "Rating", "Offer", "VideoObject"];
const FORBIDDEN_KEYS = ["review", "aggregateRating", "offers", "video"];

export const originIsSet = (origin) => typeof origin === "string" && /^https:\/\//.test(origin) && !/[<>]/.test(origin);

function walk(dir, rel = "") {
  const out = [];
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = `${rel}/${d.name}`;
    if (d.isDirectory()) out.push(...walk(path.join(dir, d.name), r));
    else if (d.name === "index.html") out.push(rel || "/");
  }
  return out;
}

/** Built routes (dir/index.html) that are indexable: not noindex, not a reader route. `/offline.html` is a file, not a route directory. */
export function indexableRoutes(distClient) {
  return walk(distClient)
    .filter((r) => !/\/read$/.test(r))
    .filter((r) => !/<meta[^>]+name="robots"[^>]+noindex/i.test(fs.readFileSync(path.join(distClient, r === "/" ? "" : r, "index.html"), "utf8")))
    .sort((a, b) => (a === "/" ? -1 : b === "/" ? 1 : a.localeCompare(b)));
}

const xmlEscape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** @returns {string|null} null while the owner has not set the origin: no host is invented. */
export function sitemapXml(origin, routes) {
  if (!originIsSet(origin)) return null;
  const base = origin.replace(/\/$/, "");
  const urls = routes.map((r) => `  <url><loc>${xmlEscape(base + r)}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(origin) {
  const lines = ["User-agent: *", "Allow: /", "Disallow: /judges"];
  if (originIsSet(origin)) lines.push("", `Sitemap: ${origin.replace(/\/$/, "")}/sitemap.xml`);
  return `${lines.join("\n")}\n`;
}

/** The raw text of each ld+json script in a page. */
export function ldBlocks(html) {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
}

function typesOf(node, problems, where) {
  if (Array.isArray(node)) return node.forEach((n) => typesOf(n, problems, where));
  if (!node || typeof node !== "object") return;
  const t = node["@type"];
  if (t !== undefined && !ALLOWED_LD_TYPES.has(t)) problems.push(`${where}: JSON-LD type ${JSON.stringify(t)} is not allowed`);
  for (const k of Object.keys(node)) {
    if (FORBIDDEN_KEYS.includes(k)) problems.push(`${where}: JSON-LD key "${k}" is not allowed`);
    if (k === "price" || k === "priceCurrency") problems.push(`${where}: JSON-LD key "${k}" is not allowed`);
    typesOf(node[k], problems, where);
  }
}

/** @returns {string[]} problems; empty when every block parses and holds only allowed types. */
export function checkJsonLd(html, where = "page") {
  const problems = [];
  for (const raw of ldBlocks(html)) {
    let data;
    try { data = JSON.parse(raw); } catch { problems.push(`${where}: a JSON-LD block is not valid JSON`); continue; }
    typesOf(data, problems, where);
  }
  return problems;
}
