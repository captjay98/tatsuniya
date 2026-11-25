// MKT 7.1 and 7.2 (MKT-R12.1 to R12.4; MKT-P24, MKT-P25). Head tags and site-wide structured data of the marketing routes.
// Plain, honest copy: no review, rating, price or trailer is claimed (no trailer file is rendered, so no VideoObject).
// Kept small on purpose: the home route imports it, and the home JS budget is tight (D39). The tale builders, which need the
// catalogue and the scan list, live in seo-tales.ts and load only with the tale pages.
import config from "../../../config/marketing.json";

export type Tag = Record<string, string>;
export interface Head { meta: Tag[]; links: { rel: string; href: string }[]; scripts?: { type: string; children: string }[] }
export interface SeoPage { title: string; description: string; noindex?: boolean; jsonLd?: object[] }

/** The social image (scripts/make-og.mjs): the hero tale's lair plate with the label drawn on it. */
export const OG = {
  path: "/og/site.jpg",
  width: 1200,
  height: 630,
  label: "AI-assisted art",
  alt: "A small fire in a mud porch, seven stones in the embers, and a dark archway beyond. Painted with AI assistance; the picture carries the label AI-assisted art.",
} as const;

export const SITE_NAME = "Tatsuniya";

/** One entry per indexable fixed route. Titles at most 60, descriptions at most 155 characters (MKT-R12.1). */
export const SEO_PAGES: Record<string, SeoPage> = {
  "/": { title: "Tatsuniya: Hausa night tales, read beside the page", description: "Hausa night tales from 1913-1914, read beside the page scan, with a voice and a lamp that closes in as the tale darkens." },
  "/shelf": { title: "Tatsuniya: the shelf", description: "Seven launch tales from Rattray and Tremearne, with more to come. Three are free to read. Each shows its source and content notes." },
  "/how-its-made": { title: "Tatsuniya: how it's made", description: "How each tale gets from the printed page to the screen: the transcript, the check, the art and the voice, each labelled for what it is." },
  "/pricing": { title: "Tatsuniya: pricing and waitlist", description: "Three tales are free. The Night Edition of seven tales is not on sale yet; leave an email to hear when it opens." },
  "/faq": { title: "Tatsuniya: questions", description: "Plain answers on the sources, the review state, the voice, the art, what is saved on your device and what the app does not do." },
  "/sources": { title: "Tatsuniya: about and sources", description: "Where each tale comes from: the collector, the teller, the page numbers and the public scans of the 1913-1914 books." },
  "/press": { title: "Tatsuniya: press kit", description: "Facts, credits, labels and files for writing about Tatsuniya, each file with its size and licence." },
};

export function clip(s: string, n: number): string {
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  // Cut at a word boundary when the cut falls inside a word; a single long word is cut as it is.
  const atBoundary = /\s/.test(s.charAt(n - 1));
  const sp = cut.lastIndexOf(" ");
  return `${(atBoundary || sp <= 0 ? cut : cut.slice(0, sp)).trimEnd()}…`;
}

export const originSet = (o: string): boolean => !/[<>]/.test(o);
export const originRoot = (o: string): string => (originSet(o) ? o.replace(/\/$/, "") : "");
export const CONFIG_ORIGIN: string = config.origin;

/** The TanStack head object of a route. Without a configured origin there is no canonical, og:url or absolute image (no invented host). */
export function seoHead(page: SeoPage & { path?: string }, origin: string = CONFIG_ORIGIN, path: string = page.path ?? "/"): Head {
  const abs = originSet(origin);
  const base = originRoot(origin);
  const url = `${base}${path}`;
  const image = `${base}${OG.path}`;
  const meta: Tag[] = [
    { title: page.title },
    { name: "description", content: page.description },
    ...(page.noindex ? [{ name: "robots", content: "noindex" }] : []),
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:title", content: page.title },
    { property: "og:description", content: page.description },
    ...(abs ? [{ property: "og:url", content: url }] : []),
    { property: "og:image", content: image },
    { property: "og:image:width", content: String(OG.width) },
    { property: "og:image:height", content: String(OG.height) },
    { property: "og:image:alt", content: OG.alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: page.title },
    { name: "twitter:description", content: page.description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: OG.alt },
  ];
  const head: Head = { meta, links: abs && !page.noindex ? [{ rel: "canonical", href: url }] : [] };
  if (page.jsonLd?.length) head.scripts = page.jsonLd.map((o) => ({ type: "application/ld+json", children: ldString(o) }));
  return head;
}

// MKT 7.2. Structured data of allowed types only (WebSite, Organization, CreativeWork, FAQPage). Nothing is reviewed, rated or priced.
/** The owner's name as LICENSE states it (its Copyright line); SitemapRobotsJsonLdTest fails if the two drift. */
export const OWNER_NAME = "Jamal Ibrahim Umar";

export function websiteLd(origin: string = CONFIG_ORIGIN) {
  return { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, inLanguage: "en", ...(originSet(origin) ? { url: `${originRoot(origin)}/` } : {}) };
}

export function organizationLd(origin: string = CONFIG_ORIGIN) {
  return { "@context": "https://schema.org", "@type": "Organization", name: OWNER_NAME, ...(originSet(origin) ? { url: `${originRoot(origin)}/` } : {}) };
}

/** JSON for a script element: "<" is escaped so the data can never close its own element. */
export function ldString(o: object): string {
  return JSON.stringify(o).replace(/</g, "\\u003c");
}
