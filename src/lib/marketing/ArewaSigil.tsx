// D41 A: the Dagin Arewa knot (four looped arms knotted round a square centre). The shape is drawn by marketing.css as an inline
// SVG mask (a data: URL, so no request), coloured with a token. Keeping it in CSS keeps the home route's JS budget (132,000 B gz).
// Decorative: hidden from assistive tech.
export function ArewaSigil() {
  return <span className="arewa-sigil" aria-hidden="true"></span>;
}
