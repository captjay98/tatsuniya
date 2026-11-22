// The phone screen is not too full (READ-R19). Pure.

/** Merge [top, top+height] intervals into disjoint ones. */
function union(covers) {
  const iv = covers.filter((c) => c.height > 0).map((c) => [c.top, c.top + c.height]).sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of iv) {
    const last = out[out.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out;
}

/** Total height of the union of the rects (a rect that overlaps another counts once). */
export function chromeHeight(covers) {
  return union(covers).reduce((s, [a, b]) => s + (b - a), 0);
}

/**
 * The part of the plate not covered by the header, text block, English layer, player bar or an open sheet,
 * as a fraction of the viewport height.
 * @param {{view:{w:number,h:number}, plate:{top:number,height:number}, covers:{top:number,height:number}[]}} layout
 */
export function visiblePlateShare({ view, plate, covers }) {
  const p0 = plate.top, p1 = plate.top + plate.height;
  let covered = 0;
  for (const [a, b] of union(covers)) covered += Math.max(0, Math.min(b, p1) - Math.max(a, p0));
  return Math.max(0, plate.height - covered) / view.h;
}

export const plateShareFor = (density, cfg) => cfg.plateShare[density] ?? cfg.plateShare.reading;

/**
 * The phone composition as numbers: a one-line header, a one-line provenance line, a text block capped so the plate
 * keeps its share, English collapsed behind "Show English", one player-bar row with "More". An open sheet replaces the
 * text block and is capped to the same budget. Used by the tests and mirrored by the CSS custom properties.
 */
export function phoneLayout({ view, density, textLines, sheetOpen, englishOpen, cfg }) {
  const ph = cfg.phone ?? { headerHeight: 48, provenanceHeight: 24, playerBarHeight: 56, targetMin: 44 };
  const share = plateShareFor(density, cfg);
  const budget = Math.min(view.h * (1 - share), view.h * cfg.chromeShare);
  const fixed = ph.headerHeight + ph.provenanceHeight + ph.playerBarHeight;
  const room = Math.max(0, budget - fixed);
  const covers = [
    { top: 0, height: ph.headerHeight },
    { top: ph.headerHeight, height: ph.provenanceHeight },
    { top: view.h - ph.playerBarHeight, height: ph.playerBarHeight },
  ];
  if (sheetOpen) {
    covers.push({ top: view.h - ph.playerBarHeight - room, height: room });
  } else {
    const natural = textLines * 24 + (englishOpen ? 24 : 0) + ph.targetMin; // Hausa lines, optional English line, "Show English" row
    const h = Math.min(natural, room);
    covers.push({ top: view.h - ph.playerBarHeight - h, height: h });
  }
  return {
    covers,
    englishCollapsedByDefault: true,
    moreControl: { w: ph.targetMin, h: ph.targetMin },
    showEnglishControl: { w: ph.targetMin, h: ph.targetMin },
  };
}
