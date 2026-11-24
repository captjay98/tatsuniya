// SVG elements have no `.hidden` property, so `svg.hidden = true` sets nothing the CSS can see (R-2).
// This sets the attribute, which `[hidden] { display: none !important }` does honour, on any element.
export function setHidden(el, hidden) {
  if (!el) return;
  el.toggleAttribute("hidden", Boolean(hidden));
}
