// Creature sprite atlas (READ-R18.2, READ-P31, READ-P32; D4b). Loaded lazily by the engine, only for a scene that
// has an `atlas`, so it stays outside the reader's main chunk (READ-R18.6).
// The creature sits in a full-plane wrapper masked by the lamp aperture (`.atlas-creature` in reader.css), so it is
// seen only where the lamp falls. Under Reduced Motion, in Gentle and in baby-witch-town it shows `stillFrame` only.

/** @param {unknown} a @returns {boolean} the shape of docs/interfaces.md `Atlas`, frames 8..24 */
export function atlasValid(a) {
  if (!a || typeof a !== "object") return false;
  const { src, frames, cols, frameW, frameH, fps, stillFrame, revealInLampOnly } = /** @type {any} */ (a);
  return (
    typeof src === "string" && src.length > 0 &&
    Number.isInteger(frames) && frames >= 8 && frames <= 24 &&
    Number.isInteger(cols) && cols >= 1 &&
    Number.isFinite(frameW) && frameW > 0 &&
    Number.isFinite(frameH) && frameH > 0 &&
    Number.isFinite(fps) && fps > 0 &&
    Number.isInteger(stillFrame) && stillFrame >= 0 && stillFrame < frames &&
    revealInLampOnly === true
  );
}

/** The frame to show at t seconds. @returns {number} an integer in [0, frames) */
export function atlasFrame(t, atlas, frozen) {
  if (frozen) return atlas.stillFrame;
  const s = Number.isFinite(t) && t > 0 ? t : 0;
  return Math.floor(s * atlas.fps + 1e-9) % atlas.frames;
}

/** The top-left of frame i in the sheet, in sheet pixels. */
export function framePos(i, atlas) {
  return { x: (i % atlas.cols) * atlas.frameW, y: Math.floor(i / atlas.cols) * atlas.frameH };
}

/** The sheet's CSS transform that shows frame i, in percent of the sheet so it scales with the frame box. */
export function frameTransform(i, atlas) {
  const rows = Math.ceil(atlas.frames / atlas.cols);
  const r = (v) => Number(v.toFixed(4));
  return `translate(${r(-(i % atlas.cols) * (100 / atlas.cols))}%, ${r(-Math.floor(i / atlas.cols) * (100 / rows))}%)`;
}

/**
 * Show the creature in `plane`. The caller has checked `atlasValid`.
 * @param {HTMLElement} plane
 * @param {object} atlas
 * @param {{asset: (s: string) => string, frozen: () => boolean, onError: (m: string) => void}} opts
 * @returns {() => void} removes the creature and stops its timer
 */
export function mountAtlasCreature(plane, atlas, { asset, frozen, onError, depth }) {
  const doc = plane.ownerDocument;
  const wrap = doc.createElement("div");
  wrap.className = "atlas-creature";
  wrap.setAttribute("aria-hidden", "true");
  const frame = doc.createElement("div");
  frame.className = "atlas-frame";
  frame.style.aspectRatio = `${atlas.frameW} / ${atlas.frameH}`;
  const img = doc.createElement("img");
  img.className = "atlas-sheet";
  img.alt = "";
  img.decoding = "async";
  // The sheet is cols frames wide; the frame box shows one cell, in percent of the box so it scales with the plate.
  const rows = Math.ceil(atlas.frames / atlas.cols);
  img.style.width = `${atlas.cols * 100}%`;
  img.style.height = `${rows * 100}%`;
  frame.append(img);
  const mover = doc.createElement("div");
  mover.className = "atlas-mover depth-plane plane-mid";
  // The mover is not inside #plane-mid, so it carries the scene's mid depth itself (SF-B).
  if (Number.isFinite(depth)) mover.style.setProperty("--layer-depth", String(depth));

  let ticks = 0;
  let timer = null;
  const show = (i) => { img.style.transform = frameTransform(i, atlas); };
  const stop = () => {
    if (timer != null) clearInterval(timer);
    timer = null;
  };
  const dispose = () => {
    stop();
    wrap.remove();
  };
  img.addEventListener("error", () => {
    dispose();
    onError(`creature atlas failed to load: ${atlas.src}`);
  }, { once: true });
  img.src = asset(atlas.src);

  // While frozen the still frame is drawn once and only a slow check (no DOM write) waits for the freeze to lift;
  // the frame timer runs only while the creature moves (SF-2).
  const arm = () => {
    stop();
    if (frozen()) {
      show(atlas.stillFrame);
      timer = setInterval(() => { if (!frozen()) arm(); }, 500);
      return;
    }
    show(atlasFrame(ticks / atlas.fps, atlas, false));
    timer = setInterval(() => {
      if (frozen()) { arm(); return; }
      ticks += 1;
      show(atlasFrame(ticks / atlas.fps, atlas, false));
    }, 1000 / atlas.fps);
  };
  arm();
  // The wrapper is static and holds the lamp mask; the mover follows the camera like #plane-mid, so the mask and
  // the lit area stay on the same point when the camera pans or zooms (SF-1).
  mover.append(frame);
  wrap.append(mover);
  plane.after(wrap);
  return dispose;
}
