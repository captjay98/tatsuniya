// Pure hotspot geometry, ported from positionHotspots() in mocks/theater/motion-theater.js (docs/interfaces.md section 5).
// READ-R3.1, READ-R3.2, READ-R3.5. No DOM access here: the caller measures and applies.

const PLANE = 1.08; // the mock draws the plate on a plane 8 percent larger than the viewport
const PIN_W = 180; // READ-R3.5 fallbacks
const PIN_H = 38;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * Object-fit: cover, focus-centred, with the camera zoom and shift folded in, so that
 * view position = offset + plateFraction * plate size * scale.
 * @param {{w:number,h:number}} plate
 * @param {{w:number,h:number}} view
 * @param {[number, number]} focus fractions of the plate, each in [0, 1]
 * @param {number} zoom at least 1 (the caller passes 1 under reduced motion)
 * @returns {{scale:number, offsetX:number, offsetY:number}}
 */
export function coverCrop(plate, view, focus, zoom) {
  const [fx, fy] = focus;
  const planeW = view.w * PLANE;
  const planeH = view.h * PLANE;
  const base = Math.max(planeW / plate.w, planeH / plate.h);
  const drawnW = plate.w * base;
  const drawnH = plate.h * base;
  const maxShift = Math.max(0, (zoom - 1) * 32);
  const shiftPxX = (((0.5 - fx) * maxShift) / 100) * planeW;
  const shiftPxY = (((0.5 - fy) * maxShift) / 100) * planeH;
  const offX = (planeW - drawnW) * fx;
  const offY = (planeH - drawnH) * fy;
  return {
    scale: base * zoom,
    offsetX: view.w / 2 + (offX - planeW / 2) * zoom + shiftPxX,
    offsetY: view.h / 2 + (offY - planeH / 2) * zoom + shiftPxY,
  };
}

/**
 * Plate fractions (x, y in [0, 1]) to view pixels.
 * @param {{x:number,y:number}} hotspot
 * @param {{scale:number, offsetX:number, offsetY:number}} crop
 * @param {{w:number,h:number}} plate
 */
export function plateToView(hotspot, crop, plate) {
  return {
    px: crop.offsetX + hotspot.x * plate.w * crop.scale,
    py: crop.offsetY + hotspot.y * plate.h * crop.scale,
  };
}

/**
 * Keep a pin's box inside the viewport gutters (8 px) and the safe band.
 * A pin with no measured size (0 or missing) uses 180 x 38.
 * @param {number} px centre x
 * @param {number} py centre y
 * @param {number} pinW
 * @param {number} pinH
 * @param {{w:number,h:number}} view
 * @param {{minY:number,maxY:number}} safe
 */
export function clampPin(px, py, pinW, pinH, view, safe) {
  const w = pinW || PIN_W;
  const h = pinH || PIN_H;
  const halfW = Math.ceil(w / 2) + 8;
  const halfH = Math.ceil(h / 2) + 4;
  const minY = safe.minY + halfH;
  const maxY = Math.max(minY, safe.maxY - halfH);
  return {
    px: clamp(px, halfW, Math.max(halfW, view.w - halfW)),
    py: clamp(py, minY, maxY),
  };
}

/**
 * auta-dodo r5 F3: how far (px, >= 0) to lift the stage on a portrait view so the beat's focus point sits at the
 * centre of the clear band between the header and the HUD. On a portrait view the cover-fit plate fills the full
 * height, so `artFocus[1]` has no slack of its own. The lift is capped so the plate's bottom edge stays inside the
 * lower 60 % of the HUD (its opaque part). Landscape views and an empty band get 0.
 * @param {{w:number,h:number}} plate
 * @param {{w:number,h:number}} view
 * @param {[number, number]} focus
 * @param {number} zoom
 * @param {{top:number,bottom:number}} band in view pixels (unlifted)
 */
export function plateLift(plate, view, focus, zoom, band) {
  if (!(view.h > view.w) || !(band.bottom > band.top)) return 0;
  const crop = coverCrop(plate, view, focus, zoom);
  const y = crop.offsetY + focus[1] * plate.h * crop.scale;
  const want = y - (band.top + band.bottom) / 2;
  const bottom = crop.offsetY + plate.h * crop.scale;
  const cap = bottom - (band.bottom + 0.4 * (view.h - band.bottom));
  return Math.round(clamp(want, 0, Math.max(0, cap)) * 10) / 10;
}
