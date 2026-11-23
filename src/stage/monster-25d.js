// The 2.5D painted cutout creature (FRIGHT-R6.5, FRIGHT-P15; ported from mocks/monster-compare/monster-25d.js).
// Canvas 2D only: drawImage and `source-atop` lighting, so the lamp carves the sprite out of soot. At most 5 KB
// gzipped (scripts/bundle-budget.mjs --creature). One sprite, or one atlas of 8 to 24 frames (READ-R18; atlas.js).
// It has no loop of its own: the caller draws one frame per render() call, and under Reduced Motion or Gentle the
// pose is fixed (a still, never hidden). Loaded lazily; it is not part of the reader bundle.
import { atlasValid, atlasFrame, framePos } from "./atlas.js";

const SAME_ORIGIN = /^(?:\.\/|\/)(?!\/)[\w./-]+$/;
const LM = { spineX: 0.552, eyeL: [0.4639, 0.3938], eyeR: [0.6082, 0.3934], chest: [0.552, 0.625] };
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
// Shadow strength, reveal radius (in sprite widths) and shadow tone per level.
const TONE = { gentle: [0.26, 1.18, "18,13,9"], night: [0.64, 0.92, "12,16,24"], dark: [0.93, 0.68, "7,5,4"] };

/**
 * @param {HTMLCanvasElement} canvas the creature's own canvas
 * @param {{src?: string, atlas?: object, ImageCtor?: new () => any, makeCanvas?: () => HTMLCanvasElement}} [o]
 * @returns {{render: Function, setStones: Function, hit: Function, isSpriteLoaded: () => boolean} | null}
 */
export function createMonster25D(canvas, { src, atlas, ImageCtor, makeCanvas } = {}) {
  const ctx = canvas?.getContext?.("2d");
  if (!ctx) return null;
  const doc = canvas.ownerDocument;
  const lit = (makeCanvas ?? (() => doc.createElement("canvas")))();
  const lc = lit?.getContext?.("2d");
  const sheet = atlas && atlasValid(atlas) ? atlas : null;
  const url = sheet ? sheet.src : src;
  const Img = ImageCtor ?? (typeof Image === "undefined" ? null : Image);
  let ready = false;
  let img = null;
  if (typeof url === "string" && SAME_ORIGIN.test(url) && Img && (!atlas || sheet)) {
    img = new Img();
    img.decoding = "async";
    img.onload = () => { ready = img.naturalWidth > 0 && img.naturalHeight > 0; };
    img.src = url;
  }
  let W = 640, H = 360, dpr = 1, stones = 0, heat = 0, flinch = 0;

  const size = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    const tw = Math.round(W * dpr), th = Math.round(H * dpr);
    if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
  };

  // The sprite (or atlas frame) shaded in an offscreen buffer: soot where the lamp is not, warm rim where it is.
  const shade = (st, fr, dw, dh, dx, dy, light) => {
    const bw = clamp(Math.round(dw * dpr), 64, 1024), bh = clamp(Math.round(dh * dpr), 64, 1024);
    if (lit.width !== bw || lit.height !== bh) { lit.width = bw; lit.height = bh; }
    lc.save();
    lc.clearRect(0, 0, bw, bh);
    lc.globalCompositeOperation = "source-over";
    if (fr) lc.drawImage(img, fr.x, fr.y, sheet.frameW, sheet.frameH, 0, 0, bw, bh);
    else lc.drawImage(img, 0, 0, bw, bh);
    const px = ((st.lx * W - dx) / dw) * bw, py = ((st.ly * H - dy) / dh) * bh;
    const [a, rr, tone] = TONE[st.fright] ?? TONE.dark;
    const R = bw * rr;
    lc.globalCompositeOperation = "source-atop";
    let g = lc.createRadialGradient(px, py, R * 0.1, px, py, R);
    g.addColorStop(0, `rgba(${tone},0.04)`);
    g.addColorStop(0.45, `rgba(${tone},${(a * 0.56).toFixed(3)})`);
    g.addColorStop(1, `rgba(${tone},${a.toFixed(3)})`);
    lc.fillStyle = g;
    lc.fillRect(0, 0, bw, bh);
    const s = clamp(0.14 + light * 0.42, 0.08, 0.58);
    g = lc.createRadialGradient(px, py, bw * 0.02, px, py, R * 0.86);
    g.addColorStop(0, `rgba(245,176,84,${s.toFixed(3)})`);
    g.addColorStop(1, "rgba(214,105,51,0)");
    lc.fillStyle = g;
    lc.fillRect(0, 0, bw, bh);
    const h = stones * 0.095 + heat * 0.72;
    if (h > 0.01) { // the chest whorl glows as stones are swallowed
      const cx = bw * LM.chest[0], cy = bh * LM.chest[1];
      g = lc.createRadialGradient(cx, cy, bw * 0.02, cx, cy, bw * (0.22 + heat * 0.16));
      g.addColorStop(0, `rgba(255,224,148,${clamp(h * 0.92, 0, 0.95).toFixed(3)})`);
      g.addColorStop(1, "rgba(179,56,42,0)");
      lc.fillStyle = g;
      lc.fillRect(0, 0, bw, bh);
    }
    lc.restore();
    return lit;
  };

  const eyes = (dx, dy, dw, dh, st, t) => {
    const calm = st.reducedMotion || st.fright === "gentle";
    const p = calm ? 0.9 : 0.82 + Math.sin(t * 2.5) * 0.16;
    const al = (st.fright === "gentle" ? 0.52 : 0.94) * p;
    const r = dw * 0.062;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const e of [LM.eyeL, LM.eyeR]) {
      const x = dx + dw * e[0] + (calm ? 0 : clamp((st.lx - 0.545) * 4.5, -2.5, 2.5));
      const y = dy + dh * e[1] + (calm ? 0 : clamp((st.ly - 0.42) * 3, -1.8, 1.8));
      const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
      g.addColorStop(0, `rgba(255,238,190,${al.toFixed(3)})`);
      g.addColorStop(0.4, `rgba(246,128,42,${(al * 0.72).toFixed(3)})`);
      g.addColorStop(1, "rgba(179,56,42,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  return {
    /** Draw one frame. @param {{lx: number, ly: number, creep: number, fright: string, reducedMotion?: boolean}} st */
    render(st, dt, t) {
      size();
      if (!W || !H) return;
      const still = Boolean(st.reducedMotion) || st.fright === "gentle";
      const moving = !still; // FRIGHT-R5.1: Gentle, like Reduced Motion, holds the pose
      dt = num(dt); t = num(t);
      st = { ...st, lx: num(st.lx, 0.5), ly: num(st.ly, 0.5) };
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      flinch = Math.max(0, flinch - dt * 2.1);
      heat = Math.max(0, heat - dt * 0.72);
      const light = clamp(1 - Math.hypot(st.lx - 0.545, st.ly - 0.41) * 1.9, 0.08, 1);
      const sway = moving ? Math.sin(t * 1.15) : 0;
      const scale = 0.94 + clamp(num(st.creep), 0, 1) * 0.14 + (moving ? Math.sin(t * 1.65) * 0.012 : 0) - flinch * 0.04;
      const nw = ready ? (sheet ? sheet.frameW : img.naturalWidth) : 520;
      const nh = ready ? (sheet ? sheet.frameH : img.naturalHeight) : 609;
      const dh = H * 0.57 * scale, dw = dh * (nw / nh);
      const ax = W * 0.536 + (moving ? (st.lx - 0.5) * -15 : 0) + sway * 2.4;
      const ay = H * 0.692 + (moving ? (st.ly - 0.5) * -9 * 0.72 : 0);
      const dx = ax - dw * LM.spineX, dy = ay - dh;
      ctx.beginPath(); // clipped to the doorway so the creature never leaves the frame of the door
      ctx.moveTo(W * 0.34, H * 0.684); ctx.lineTo(W * 0.35, H * 0.112); ctx.lineTo(W * 0.686, H * 0.115); ctx.lineTo(W * 0.702, H * 0.684);
      ctx.closePath();
      ctx.clip();
      ctx.translate(ax, dy + dh * 0.72);
      ctx.rotate(moving ? sway * 0.012 - flinch * 0.065 : 0);
      ctx.translate(-ax, -(dy + dh * 0.72));
      if (ready && lc) {
        const fr = sheet ? framePos(atlasFrame(t, sheet, still), sheet) : null;
        ctx.drawImage(shade(st, fr, dw, dh, dx, dy, light), dx, dy, dw, dh);
        eyes(dx, dy, dw, dh, st, t);
      } else { // a plain soot silhouette until the sprite has decoded
        ctx.fillStyle = "rgba(12,9,7,0.9)";
        ctx.beginPath();
        ctx.ellipse(dx + dw * 0.55, dy + dh * 0.55, dw * 0.28, dh * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },
    /** The chest glow follows the stones swallowed so far (0..7). */
    setStones(n) { stones = clamp(num(n), 0, 7); },
    /** A stone landed: a brief recoil and a flare in the chest. */
    hit() { flinch = 1; heat = 1; },
    isSpriteLoaded: () => ready,
  };
}
