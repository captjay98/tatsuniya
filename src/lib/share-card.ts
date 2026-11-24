// Dark share card. PACK 3.1 (layout) and 3.2 (drawing). Requirements PACK-R4.1 to PACK-R4.5. Properties PACK-P7, PACK-P8, PACK-P4.
// `layoutShareCard` is pure: the text measure is injected, so the rules are property-tested without a canvas.
// It copies the beat's own words; it never writes, joins or improves tale text.
import { provenanceLabel } from "./tale-status.js";

/** The download is 1080x1350 (TATSU-SI-7); the preview is this canvas scaled by CSS. */
export const SHARE_W = 1080;
export const SHARE_H = 1350;
export const SHARE_MARGIN = 80;
/** Smallest body and attribution font at 1080 px width (PACK-R4.2). */
export const SHARE_FONT_FLOOR = 28;
export const SHARE_FONT_MAX = 56;
const LINE = 1.4;
const BLOCK_GAP = 40;
const TOP = 120;
const ELLIPSIS = "\u2026";

export interface ShareTale {
  slug: string;
  title: { ha: string; en: string };
  source: { collectorTranslator: string; year: number };
  review: { status: string; by: string | null; date: string | null; needsNativeReview: boolean };
}
export interface ShareBeat { n: number; ha: string; en: string; sourcePage: string }
export interface ShareMetrics { measure: (text: string, px: number) => number }

export type ShareRole = "ha" | "en" | "attribution";
export interface ShareLine { text: string; role: ShareRole; px: number; /** baseline */ y: number }
export interface ShareLayout {
  width: number;
  height: number;
  lines: ShareLine[];
  /** Font of the Hausa and English body. */
  fontPx: number;
  truncated: boolean;
}

/** Greedy word wrap. A word wider than the line is broken by character, so nothing is cut off. */
function wrap(text: string, px: number, maxW: number, measure: ShareMetrics["measure"]): string[] {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const out: string[] = [];
  let cur = "";
  const push = (): void => { if (cur) out.push(cur); cur = ""; };
  for (const w of words) {
    const joined = cur ? `${cur} ${w}` : w;
    if (measure(joined, px) <= maxW) { cur = joined; continue; }
    push();
    if (measure(w, px) <= maxW) { cur = w; continue; }
    for (const ch of w) {
      if (cur && measure(cur + ch, px) > maxW) push();
      cur += ch;
    }
  }
  push();
  return out;
}

/** Put an ellipsis on the end of a line, dropping characters until it fits. */
function withEllipsis(line: string, px: number, maxW: number, measure: ShareMetrics["measure"]): string {
  const chars = [...line];
  while (chars.length > 0 && measure(chars.join("") + ELLIPSIS, px) > maxW) chars.pop();
  return chars.join("") + ELLIPSIS;
}

/** The attribution text: title, collector and year, the provenance label and the beat's own source page (SP-5). */
export function attributionLines(tale: ShareTale, beat: ShareBeat): string[] {
  return [
    `${tale.title.en} (${tale.title.ha})`,
    `${tale.source.collectorTranslator}, ${tale.source.year}. Beat ${beat.n}, ${beat.sourcePage}`,
    provenanceLabel(tale),
  ];
}

/**
 * Lay out one beat. The body font starts at 56 px and shrinks to the floor of 28 px; when the text still does not fit it is
 * truncated with an ellipsis, and the attribution block at the foot is never dropped or shortened (PACK-R4.2, PACK-R4.3).
 */
export function layoutShareCard(tale: ShareTale, beat: ShareBeat, m: ShareMetrics): ShareLayout {
  const maxW = SHARE_W - 2 * SHARE_MARGIN;
  const aPx = SHARE_FONT_FLOOR;
  const aLh = Math.round(aPx * LINE);
  const attr = attributionLines(tale, beat).flatMap((t) => wrap(t, aPx, maxW, m.measure));
  const attrEdge = SHARE_H - SHARE_MARGIN - attr.length * aLh;
  const lines: ShareLine[] = attr.map((text, i) => ({ text, role: "attribution" as const, px: aPx, y: attrEdge + (i + 1) * aLh }));
  const areaBottom = attrEdge - BLOCK_GAP;
  const area = Math.max(0, areaBottom - TOP);

  let fontPx = SHARE_FONT_FLOOR;
  let ha: string[] = [];
  let en: string[] = [];
  let fitted = false;
  for (let px = SHARE_FONT_MAX; px >= SHARE_FONT_FLOOR; px -= 2) {
    const h = wrap(beat.ha, px, maxW, m.measure);
    const e = wrap(beat.en, px, maxW, m.measure);
    const lh = Math.round(px * LINE);
    if ((h.length + e.length) * lh + BLOCK_GAP <= area) { fontPx = px; ha = h; en = e; fitted = true; break; }
  }
  let truncated = false;
  const lh = Math.round(fontPx * LINE);
  if (!fitted) {
    ha = wrap(beat.ha, fontPx, maxW, m.measure);
    en = wrap(beat.en, fontPx, maxW, m.measure);
    const slots = Math.max(2, Math.floor((area - BLOCK_GAP) / lh));
    const enKeep = Math.min(en.length, Math.floor(slots / 2));
    const haKeep = Math.min(ha.length, slots - enKeep);
    const enFinal = Math.min(en.length, slots - haKeep);
    if (haKeep < ha.length) { ha = ha.slice(0, haKeep); ha[haKeep - 1] = withEllipsis(ha[haKeep - 1] ?? "", fontPx, maxW, m.measure); truncated = true; }
    if (enFinal < en.length) { en = en.slice(0, enFinal); en[enFinal - 1] = withEllipsis(en[enFinal - 1] ?? "", fontPx, maxW, m.measure); truncated = true; }
    en = en.slice(0, enFinal);
  }
  let y = TOP;
  for (const t of ha) { y += lh; lines.push({ text: t, role: "ha", px: fontPx, y }); }
  y += BLOCK_GAP;
  for (const t of en) { y += lh; lines.push({ text: t, role: "en", px: fontPx, y }); }
  return { width: SHARE_W, height: SHARE_H, lines, fontPx, truncated };
}

// ---- Drawing (PACK 3.2). Browser canvas only; every colour and font is local, so the canvas is never tainted. ----

export const SHARE_FONT_SPEC = '28px "Gentium Plus"';
const FAMILY = '"Gentium Plus", "Cormorant Garamond", serif';
const SOOT = "#0b0907";
const AMBER = "#e8b25a";
const PAPER = "#eadfc8";
const DIM = "#b9a98a";

/** The font loader (`document.fonts` in the browser); injected so a test can see the order of calls. */
export interface FontLoader { load(spec: string, text?: string): Promise<unknown> }

export interface ShareCard { canvas: HTMLCanvasElement; layout: ShareLayout; toBlob(): Promise<Blob> }

/** `tatsuniya-<slug>-<beat>.png` (PACK-R4.4). */
export const shareCardFileName = (slug: string, beat: number): string => `tatsuniya-${slug}-${beat}.png`;

const fontOf = (px: number): string => `${px}px ${FAMILY}`;

/** Paint a layout onto a 1080x1350 context. Pure drawing: no loading, no network. */
export function drawShareCard(ctx: CanvasRenderingContext2D, layout: ShareLayout): void {
  ctx.fillStyle = SOOT;
  ctx.fillRect(0, 0, layout.width, layout.height);
  const glow = ctx.createRadialGradient(layout.width / 2, 260, 20, layout.width / 2, 260, 720);
  glow.addColorStop(0, "rgba(232,178,90,0.22)");
  glow.addColorStop(1, "rgba(232,178,90,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, layout.width, layout.height);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  for (const ln of layout.lines) {
    ctx.font = fontOf(ln.px);
    ctx.fillStyle = ln.role === "ha" ? AMBER : ln.role === "en" ? PAPER : DIM;
    ctx.fillText(ln.text, SHARE_MARGIN, ln.y);
  }
}

/**
 * Wait for Gentium Plus (with the hooked letters, so the latin-ext face loads), then measure with the loaded font, lay out and draw
 * (PACK-R4.5). Rejects if the canvas cannot be made.
 */
export async function makeShareCard(
  tale: ShareTale,
  beat: ShareBeat,
  opts: { fonts?: FontLoader; doc?: Document } = {},
): Promise<ShareCard> {
  const fonts = opts.fonts ?? (typeof document !== "undefined" ? document.fonts : undefined);
  if (fonts) await fonts.load(SHARE_FONT_SPEC, `${beat.ha}${beat.en}ɓɗƙƴ`);
  const doc = opts.doc ?? document;
  const canvas = doc.createElement("canvas");
  canvas.width = SHARE_W;
  canvas.height = SHARE_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  const layout = layoutShareCard(tale, beat, {
    measure: (text, px) => { ctx.font = fontOf(px); return ctx.measureText(text).width; },
  });
  drawShareCard(ctx, layout);
  const toBlob = (): Promise<Blob> => new Promise((res, rej) => {
    try {
      canvas.toBlob((b) => (b ? res(b) : rej(new Error("toBlob returned null"))), "image/png");
    } catch (e) { rej(e instanceof Error ? e : new Error(String(e))); }
  });
  return { canvas, layout, toBlob };
}

/** Scale the full card onto the preview canvas (`#share-canvas`, 900x1125 in the mock; TATSU-SI-7). */
export function drawSharePreview(target: HTMLCanvasElement, source: HTMLCanvasElement): void {
  const ctx = target.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(source, 0, 0, target.width, target.height);
}

/** The dialog's outcome: the PNG, or the plain error line (design: "Could not make the card"). Never throws. */
export async function shareCardResult(card: ShareCard): Promise<{ ok: true; blob: Blob } | { ok: false; message: string }> {
  try { return { ok: true, blob: await card.toBlob() }; } catch { return { ok: false, message: "Could not make the card" }; }
}

/** Save the PNG through a temporary link. Returns false when Blob or URL is missing. */
export function downloadShareCard(blob: Blob, slug: string, beat: number, doc: Document = document): boolean {
  if (typeof URL === "undefined" || typeof URL.createObjectURL !== "function") return false;
  const url = URL.createObjectURL(blob);
  const a = doc.createElement("a");
  a.href = url;
  a.download = shareCardFileName(slug, beat);
  doc.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
