// Overflow menu placement (READ-R17.2). Pure.
// The menu sits in a right-aligned column. Any caption rect that overlaps the column splits the free vertical
// space into bands; the menu takes the first band (top first) that fits it, else the tallest band, shrunk so it scrolls inside.

/**
 * @param {{w:number,h:number}} menu wanted size
 * @param {{x:number,y:number,w:number,h:number}[]} captions rects to keep clear (#sub-boko, #sub-en)
 * @param {{w:number,h:number,top?:number,bottom?:number}} view top and bottom are the header and player bar heights
 * @returns {{x:number,y:number,w:number,h:number}}
 */
export function placeMenu(menu, captions, view) {
  const gap = 8;
  const w = Math.min(menu.w, Math.max(0, view.w - gap * 2));
  const x = Math.max(0, view.w - w - gap);
  const top = view.top ?? 0;
  const limit = view.h - (view.bottom ?? 0);
  const blockers = captions
    .filter((c) => c.h > 0 && c.x < x + w && x < c.x + c.w)
    .map((c) => [Math.max(top, c.y), Math.min(limit, c.y + c.h)])
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);
  const bands = [];
  let cursor = top;
  for (const [a, b] of blockers) {
    if (a > cursor) bands.push([cursor, a]);
    cursor = Math.max(cursor, b);
  }
  if (limit > cursor) bands.push([cursor, limit]);
  const fit = bands.find(([a, b]) => b - a >= menu.h);
  if (fit) return { x, y: fit[0], w, h: menu.h };
  const tallest = bands.reduce((best, b) => (!best || b[1] - b[0] > best[1] - best[0] ? b : best), null);
  if (!tallest) return { x, y: top, w, h: 0 };
  return { x, y: tallest[0], w, h: tallest[1] - tallest[0] };
}
