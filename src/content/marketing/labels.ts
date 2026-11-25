// MKT 1.1 (MKT-R1.4, R1.5). The closed list of honest labels. Shared by marketing components, the label guard
// (label-guard.ts) and scripts/copy-lint.mjs. A label not in this list is refused by the lint.
// Keep this file erasable TypeScript only: scripts/copy-lint.mjs imports it with Node's type stripping.

export const LABEL_KINDS = {
  // Painted plates, wherever a plate appears (cards, Open Graph images, the trailer).
  plate: ["AI-assisted art"],
  // A voice is human narration, a synthetic voice named by its provider, or absent ("Text preview").
  voice: ["Human narration", "synthetic voice (Spitch)", "synthetic voice (Gemini)", "Text preview"],
  // The Modern Boko respelling and the checks on it. "Agent-checked" is never "reviewed".
  // "Modern Boko" (no "draft") is what provenanceLabel returns for a named, dated human review that is not yet complete.
  text: ["Modern Boko draft", "Modern Boko", "Full main telling", "Agent-checked"],
  // Shelf and card status (docs/ui/screens.md S2).
  status: ["Complete", "Coming", "Coming · Text Preview", "Ready"],
  // A page image of the 1913 and 1914 books: the print is public domain, and it is never called art.
  scan: ["Public domain scan"],
} as const;

export type LabelKind = keyof typeof LABEL_KINDS;

export const LABELS: readonly string[] = Object.values(LABEL_KINDS).flat();

export const isLabel = (s: string): boolean => LABELS.includes(s);

export const labelKind = (s: string): LabelKind | null => {
  for (const k of Object.keys(LABEL_KINDS) as LabelKind[]) if ((LABEL_KINDS[k] as readonly string[]).includes(s)) return k;
  return null;
};
