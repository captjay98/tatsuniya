// MKT 1.3 (MKT-P2, MKT-P3; MKT-R1.5, MKT-R1.6). The label and Hausa guard over rendered marketing HTML.
// A media wrapper is any element with data-mkt-media="plate|voice|modern-boko" and data-mkt-label="<label from labels.ts>",
// and its visible text must contain that label. Hausa (lang="ha") is only a catalogue line, the opening ritual or signed text.
// Pure string functions: the same check runs in Vitest, in Playwright on page.content(), and on prerendered files.
import { LABEL_KINDS, type LabelKind } from "../labels";

export type MediaSpec =
  | { kind: "plate" }
  | { kind: "voice"; voice: "human" }
  | { kind: "voice"; voice: "none" }
  | { kind: "voice"; voice: "synthetic"; provider: string }
  | { kind: "modern-boko"; review?: { by: string; date: string } }
  | { kind: "scan" };

/** The label a marketing component must show for this media. null only for a Modern Boko line with a named, dated review. */
export function requiredLabel(m: MediaSpec): string | null {
  if (m.kind === "plate") return "AI-assisted art";
  if (m.kind === "scan") return "Public domain scan";
  if (m.kind === "voice") {
    if (m.voice === "human") return "Human narration";
    if (m.voice === "none") return "Text preview";
    const label = `synthetic voice (${m.provider})`;
    if (!(LABEL_KINDS.voice as readonly string[]).includes(label)) throw new Error(`no honest label for provider ${m.provider}`);
    return label;
  }
  return m.review && m.review.by.trim() && m.review.date.trim() ? null : "Modern Boko draft";
}

export type Finding = { rule: "unlabelled-media" | "wrong-label" | "label-not-visible" | "unknown-kind" | "bare-media" | "hausa-not-allowed" | "unlabelled-hausa"; detail: string };

export type GuardOptions = {
  /** Lines of the catalogue (the tales' own Hausa), shown as quotations. */
  catalogueHausa?: Iterable<string>;
  /** Hausa text a named native reviewer has signed. */
  signedHausa?: Iterable<string>;
  /** Tale slugs whose Modern Boko is signed (review.by and review.date set): their lines may drop the draft label. */
  signedTales?: Iterable<string>;
};

/** The opening ritual is a product feature, allowed on its own (honesty.md). Normalised form. */
export const RITUAL_LINES: readonly string[] = ["ga ta nan"];

export function normaliseHausa(s: string): string {
  return s
    .normalize("NFC")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/^[\s"'“”‘’.,;:!?]+|[\s"'“”‘’.,;:!?]+$/gu, "");
}

const KIND_OF: Record<string, LabelKind> = { plate: "plate", voice: "voice", "modern-boko": "text", scan: "scan" };
const VOID = new Set(["img", "source", "br", "hr", "input", "meta", "link", "area", "base", "col", "embed", "track", "wbr"]);
const BARE = new Set(["img", "picture", "audio", "video"]);

type Tag = { name: string; attrs: Record<string, string>; start: number; end: number; closing: boolean };

function tagsOf(html: string): Tag[] {
  const tags: Tag[] = [];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  for (const m of html.matchAll(re)) {
    const attrs: Record<string, string> = {};
    for (const a of m[3]!.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) attrs[a[1]!.toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? "";
    tags.push({ name: m[2]!.toLowerCase(), attrs, start: m.index!, end: m.index! + m[0].length, closing: m[1] === "/" });
  }
  return tags;
}

const isHidden = (t: Tag): boolean =>
  "hidden" in t.attrs ||
  (t.attrs["aria-hidden"] ?? "").toLowerCase() === "true" ||
  /(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(t.attrs["style"] ?? "");

/** Text a reader can see: elements that are hidden, aria-hidden or styled away are cut out first (review S-8). */
function visibleText(fragment: string): string {
  const tags = tagsOf(fragment);
  const cuts: { from: number; to: number }[] = [];
  tags.forEach((t, i) => {
    if (t.closing || VOID.has(t.name) || !isHidden(t)) return;
    if (cuts.some((c) => t.start >= c.from && t.start < c.to)) return;
    const r = innerRange(fragment, tags, i);
    const close = r ? tags.find((x) => x.closing && x.start === r.to) : undefined;
    cuts.push({ from: t.start, to: close ? close.end : fragment.length });
  });
  let out = "";
  let at = 0;
  for (const c of cuts) { out += fragment.slice(at, c.from); at = c.to; }
  return textOf(out + fragment.slice(at));
}

const textOf = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** The inner range of the element opened by tags[i]: the matching close of the same name, or null (void or unclosed). */
function innerRange(html: string, tags: Tag[], i: number): { from: number; to: number } | null {
  const open = tags[i]!;
  if (VOID.has(open.name)) return null;
  let depth = 1;
  for (let j = i + 1; j < tags.length; j++) {
    const t = tags[j]!;
    if (t.name !== open.name) continue;
    depth += t.closing ? -1 : 1;
    if (depth === 0) return { from: open.end, to: t.start };
  }
  return null;
}

export function checkHtml(htmlIn: string, opts: GuardOptions = {}): Finding[] {
  const html = htmlIn.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, "");
  const tags = tagsOf(html);
  const out: Finding[] = [];
  const signedTales = new Set(opts.signedTales ?? []);
  const allowedHa = new Set([...RITUAL_LINES, ...[...(opts.catalogueHausa ?? []), ...(opts.signedHausa ?? [])].map(normaliseHausa)]);
  const signedHa = new Set([...(opts.signedHausa ?? [])].map(normaliseHausa));
  const wrapped: { from: number; to: number; kind: string }[] = [];

  tags.forEach((t, i) => {
    if (t.closing || !("data-mkt-media" in t.attrs)) return;
    const kind = t.attrs["data-mkt-media"]!;
    const range = innerRange(html, tags, i);
    wrapped.push({ from: t.start, to: range ? range.to : t.end, kind });
    if (!(kind in KIND_OF)) { out.push({ rule: "unknown-kind", detail: kind }); return; }
    const label = t.attrs["data-mkt-label"] ?? "";
    if (!label) {
      if (kind === "modern-boko" && signedTales.has(t.attrs["data-tale"] ?? "")) return;
      out.push({ rule: "unlabelled-media", detail: `${kind} has no label` });
      return;
    }
    if (!(LABEL_KINDS[KIND_OF[kind]!] as readonly string[]).includes(label)) { out.push({ rule: "wrong-label", detail: `${kind}: "${label}"` }); return; }
    // Owner ruling (26 Nov 2026): plates keep data-mkt-label provenance and single page-level disclosure in the footer & /how-its-made
    // rather than repeating "AI-assisted art" over every illustration. Scans, voice and Modern Boko drafts stay visibly labelled per element.
    if (kind === "plate") return;
    const visible = range ? visibleText(html.slice(range.from, range.to)) : "";
    if (!visible.includes(label)) out.push({ rule: "label-not-visible", detail: `${kind}: "${label}" is not in the visible text` });
  });

  // A picture needs a plate wrapper, audio and video a voice wrapper. Only a picture may be decorative (a logo, an icon).
  for (const t of tags) {
    if (t.closing || !BARE.has(t.name) || "data-mkt-media" in t.attrs) continue;
    const isPicture = t.name === "img" || t.name === "picture";
    if (isPicture && "data-mkt-decorative" in t.attrs) continue;
    const need = isPicture ? "plate" : "voice";
    if (!wrapped.some((w) => (w.kind === need || (isPicture && w.kind === "scan")) && t.start >= w.from && t.start <= w.to)) out.push({ rule: "bare-media", detail: `<${t.name}> outside a labelled ${need} wrapper` });
  }

  tags.forEach((t, i) => {
    if (t.closing || !/^ha(-|$)/i.test(t.attrs["lang"] ?? "")) return;
    if (t.name === "html") { out.push({ rule: "hausa-not-allowed", detail: 'lang="ha" on <html>' }); return; }
    const range = innerRange(html, tags, i);
    if (!range) return;
    const text = textOf(html.slice(range.from, range.to));
    if (!text) return;
    const norm = normaliseHausa(text);
    if (!allowedHa.has(norm)) { out.push({ rule: "hausa-not-allowed", detail: text.slice(0, 60) }); return; }
    // The ritual and signed text stand alone; a catalogue line is Modern Boko draft and needs its wrapper (review B-1).
    if (RITUAL_LINES.includes(norm) || signedHa.has(norm)) return;
    if (!wrapped.some((w) => w.kind === "modern-boko" && t.start >= w.from && t.start <= w.to)) out.push({ rule: "unlabelled-hausa", detail: text.slice(0, 60) });
  });

  return out;
}
