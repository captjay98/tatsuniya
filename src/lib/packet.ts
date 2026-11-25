// Class packet. PACK 1.1. Requirements PACK-R1.1, PACK-R1.2, PACK-R1.3, PACK-R1.5. Properties PACK-P1, PACK-P2, PACK-P4.
// A pure builder over compiled tale data. It copies fields; it never writes, joins or improves tale text.
import { provenanceLabel } from "./tale-status.js";
import { SOURCE_LABEL } from "./shelf-data";

export type Collection = "rattray-1913" | "tremearne-1913-1914";

export interface PacketNote { w: string; pos: string; gloss: string; diff1913: string }
export interface PacketBeat { n?: number; colonial1913: string; ha: string; en: string; sourcePage: string; notes: PacketNote[] }

/** The part of a compiled tale the packet reads. */
export interface PacketTale {
  slug: string;
  title: { ha: string; en: string };
  source: { collection: Collection; work: string; collectorTranslator: string; year: number; hausaYear?: number; pages: string };
  review: { status: string; by: string | null; date: string | null; needsNativeReview: boolean };
  beats: PacketBeat[];
  prompts?: string[];
}

export interface PacketRow { n: number; printed: string; ha: string; en: string; sourcePage: string }

export interface Packet {
  slug: string;
  title: { ha: string; en: string };
  /** "Modern Boko draft" until a named human review exists. */
  label: string;
  columns: readonly string[];
  rows: PacketRow[];
  vocabColumns: readonly string[];
  vocab: PacketNote[];
  /** Says the word notes are ours, not the 1913-1914 editors'. */
  notesLabel: string;
  prompts: string[];
  /** Says the prompts are ours; null when there are none. */
  promptsLabel: string | null;
  credits: string[];
}

/** Column heads. A Rattray tale's printed Hausa is 1913 Romanised (TATSU-SI-26). */
export const PACKET_COLUMNS: Record<Collection, readonly string[]> = {
  "tremearne-1913-1914": ["Beat", "1914 Printed Hausa", "Modern Kano Boko (Draft)", "1913 English"],
  "rattray-1913": ["Beat", "1913 Printed Hausa (Romanised)", "Modern Kano Boko (Draft)", "1913 English"],
};
/** The table's own heading line, from the same column heads (S-6): the printed-Hausa year follows the collection. */
export function packetTableHeading(collection: Collection): string {
  const c = PACKET_COLUMNS[collection] ?? PACKET_COLUMNS["tremearne-1913-1914"];
  return `Parallel Handout Table (${c[1]} → ${c[2]} → ${c[3]})`;
}

export const PACKET_VOCAB_COLUMNS = ["Hausa", "POS", "English", "1913 -> Modern Boko"] as const;

export const NOTES_LABEL = "Word notes are ours, not the 1913-1914 editors'.";
export const PROMPTS_LABEL = "Discussion prompts are ours, not from the 1913-1914 books.";

/** Build the packet of one tale. The columns equal the beat fields; the vocabulary has each headword once (first note wins). */
export function buildPacket(tale: PacketTale): Packet {
  const rows: PacketRow[] = tale.beats.map((b, i) => ({ n: typeof b.n === "number" ? b.n : i + 1, printed: b.colonial1913, ha: b.ha, en: b.en, sourcePage: b.sourcePage }));
  const seen = new Set<string>();
  const vocab: PacketNote[] = [];
  for (const b of tale.beats) {
    for (const n of b.notes) {
      if (seen.has(n.w)) continue;
      seen.add(n.w);
      vocab.push({ w: n.w, pos: n.pos, gloss: n.gloss, diff1913: n.diff1913 });
    }
  }
  const prompts = Array.isArray(tale.prompts) ? [...tale.prompts] : [];
  const s = tale.source;
  const credits = [
    `Source: ${SOURCE_LABEL[s.collection]}. ${s.work}${s.hausaYear ? ` (Hausa text ${s.hausaYear})` : ""}.`,
    `Pages: ${s.pages}.`,
    "The 1913-1914 books are public domain (archive.org). Modern Boko spelling re-spells the print and is not a reviewed text unless the label says so.",
  ];
  return {
    slug: tale.slug,
    title: { ...tale.title },
    label: provenanceLabel(tale as never),
    columns: PACKET_COLUMNS[s.collection],
    rows,
    vocabColumns: PACKET_VOCAB_COLUMNS,
    vocab,
    notesLabel: NOTES_LABEL,
    prompts,
    promptsLabel: prompts.length > 0 ? PROMPTS_LABEL : null,
    credits,
  };
}

/** One table cell: a backslash and a pipe are escaped, line breaks become one space, the ends are trimmed. */
const mdCell = (s: string): string => s.replace(/\s*[\r\n\u2028\u2029\u0085\v\f]+\s*/g, " ").trim().replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
const mdRow = (cells: readonly string[]): string => `| ${cells.map(mdCell).join(" | ")} |`;
const mdHead = (cols: readonly string[]): string[] => [mdRow(cols), `| ${cols.map(() => "---").join(" | ")} |`];

/**
 * The packet as Markdown. The interlinear table has exactly the head and rows of the screen (PACK-R1.4); the
 * label, the credits, the notes attribution and, when the tale has prompts, the prompts with their label travel with it (PACK-R1.5).
 */
export function packetToMarkdown(p: Packet): string {
  const out: string[] = [`# ${mdLine(p.title.en)} (${mdLine(p.title.ha)})`, "", `**${p.label}**`, "", ...p.credits.map((c) => `> ${mdLine(c)}`), "", "## Interlinear table", ""];
  out.push(...mdHead(p.columns), ...p.rows.map((r) => mdRow([String(r.n), r.printed, r.ha, r.en])), "");
  if (p.vocab.length > 0) {
    out.push("## Vocabulary", "", ...mdHead(p.vocabColumns), ...p.vocab.map((v) => mdRow([v.w, v.pos, v.gloss, v.diff1913])), "", `_${p.notesLabel}_`, "");
  }
  if (p.prompts.length > 0) {
    out.push("## Discussion prompts", "", ...p.prompts.map((q, i) => `${i + 1}. ${mdLine(q)}`), "", `_${p.promptsLabel}_`, "");
  }
  return out.join("\n");
}
const mdLine = (s: string): string => s.replace(/\s*[\r\n\u2028\u2029\u0085\v\f]+\s*/g, " ").trim();

/** The file the "Export Class Handout (.md)" button saves. */
export function packetDownload(p: Packet): { name: string; mime: string; text: string } {
  return { name: `tatsuniya-${p.slug}-packet.md`, mime: "text/markdown;charset=utf-8", text: packetToMarkdown(p) };
}

/** Save the Markdown through a temporary link. Returns false when Blob or URL is missing; the caller still has the text. */
export function downloadPacket(p: Packet, doc: Document = document): boolean {
  if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return false;
  const d = packetDownload(p);
  const url = URL.createObjectURL(new Blob([d.text], { type: d.mime }));
  const a = doc.createElement("a");
  a.href = url;
  a.download = d.name;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  // Revoke later: Firefox and Safari can cancel a download whose URL is revoked at once.
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}

const esc = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The packet as the printable HTML that `src/styles/print.css` styles. Text is escaped, never altered. */
export function packetToHtml(p: Packet): string {
  const head = (cols: readonly string[]) => `<thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead>`;
  const tr = (cells: readonly string[]) => `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`;
  const parts = [
    `<section class="packet-print" data-packet="${esc(p.slug)}">`,
    `<h1>${esc(p.title.en)} (${esc(p.title.ha)})</h1>`,
    `<p class="packet-label">${esc(p.label)}</p>`,
    ...p.credits.map((c) => `<p class="packet-credit">${esc(c)}</p>`),
    `<table class="packet-table"><caption>Interlinear table</caption>${head(p.columns)}<tbody>${p.rows.map((r) => tr([String(r.n), r.printed, r.ha, r.en])).join("")}</tbody></table>`,
  ];
  if (p.vocab.length > 0) {
    parts.push(`<table class="packet-table packet-vocab"><caption>Vocabulary</caption>${head(p.vocabColumns)}<tbody>${p.vocab.map((v) => tr([v.w, v.pos, v.gloss, v.diff1913])).join("")}</tbody></table>`, `<p class="packet-note">${esc(p.notesLabel)}</p>`);
  }
  if (p.prompts.length > 0) {
    parts.push(`<h2>Discussion prompts</h2><ol>${p.prompts.map((q) => `<li>${esc(q)}</li>`).join("")}</ol>`, `<p class="packet-note">${esc(p.promptsLabel ?? "")}</p>`);
  }
  parts.push("</section>");
  return parts.join("");
}
