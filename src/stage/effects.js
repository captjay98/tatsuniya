// Canvas effects: fog, flicker, embers, soot dissolve (READ-R18.3, READ-R18.6, READ-R18.7; READ-P31, READ-P32; D4c).
// Loaded lazily by the engine, only for a scene that has `effects`, so it stays outside the reader's 200 KB bundle.
// One canvas per scene. WebGL draws the effects in one fragment shader; where WebGL is missing or the shader fails,
// the Canvas 2D fallback draws the same four effects. Still (Reduced Motion, Gentle, baby-witch-town): one still
// frame, no animation frames, the flicker held at full brightness. Flicker goes through flash.js (under 3 per second).
import { flickerLevel, flashDurationOk } from "./flash.js";

export const EFFECT_KINDS = Object.freeze(["fog", "flicker", "embers", "soot"]);
/** `ref` names a known lazy module; today every kind is drawn by this module, so the ref is the kind (TATSU-SI-73). */
const KNOWN_REF = Object.freeze({ fog: "fog", flicker: "flicker", embers: "embers", soot: "soot" });

/** @param {unknown} e @returns {boolean} the shape of docs/interfaces.md `Effect` with a known ref */
export function effectValid(e) {
  if (!e || typeof e !== "object") return false;
  const { kind, ref, params } = /** @type {any} */ (e);
  if (!EFFECT_KINDS.includes(kind) || KNOWN_REF[kind] !== ref) return false;
  if (params == null) return true;
  if (typeof params !== "object") return false;
  if (params.flashMs !== undefined && !flashDurationOk(params.flashMs)) return false; // FRIGHT-R5.3: at most 150 ms
  return Object.values(params).every((v) => Number.isFinite(v));
}

/** @param {HTMLCanvasElement} canvas @returns {"webgl" | "2d" | null} */
export function pickBackend(canvas) {
  try { if (canvas.getContext("webgl")) return "webgl"; } catch { /* fall through to 2D */ }
  try { if (canvas.getContext("2d")) return "2d"; } catch { /* no canvas at all */ }
  return null;
}

/* ---- shared: seeded particles, so a still frame is the same every time ---- */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function particles(n, seed) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({ x: r(), y: r(), s: 0.4 + r() * 0.6, p: r() * Math.PI * 2 }));
}
const EMBERS = particles(18, 7);
const SOOT = particles(26, 11);
const num = (p, k, d) => (p && Number.isFinite(p[k]) ? p[k] : d);

/* ---- Canvas 2D fallback ---- */
function draw2d(ctx, w, h, kinds, t) {
  ctx.clearRect(0, 0, w, h);
  if (kinds.fog) {
    const d = num(kinds.fog, "density", 0.35);
    for (let i = 0; i < 3; i++) {
      const cx = ((0.2 + 0.3 * i + 0.02 * Math.sin(t * 0.07 + i)) % 1) * w;
      const g = ctx.createRadialGradient(cx, h * 0.8, 0, cx, h * 0.8, w * 0.5);
      g.addColorStop(0, `rgba(40,36,32,${(0.5 * d).toFixed(3)})`);
      g.addColorStop(1, "rgba(40,36,32,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
  }
  if (kinds.embers) {
    ctx.fillStyle = "rgba(255,150,60,0.7)";
    for (const e of EMBERS) {
      const y = (((e.y - t * 0.04 * e.s) % 1) + 1) % 1;
      ctx.beginPath();
      ctx.arc((e.x + 0.01 * Math.sin(t + e.p)) * w, y * h, 1.2 + e.s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (kinds.soot) {
    ctx.fillStyle = "rgba(10,8,6,0.55)";
    for (const p of SOOT) {
      const y = (p.y + t * 0.015 * p.s) % 1;
      ctx.fillRect(p.x * w, y * h, 2 + 2 * p.s, 2 + 2 * p.s);
    }
  }
  if (kinds.flicker) {
    const dim = 1 - flickerLevel(t, kinds.flicker);
    if (dim > 0) { ctx.fillStyle = `rgba(0,0,0,${dim.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  }
}

/* ---- WebGL: one full-plate triangle and one fragment shader ---- */
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision mediump float;uniform vec2 r;uniform float t,fog,emb,soot,dim;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=gl_FragCoord.xy/r;vec4 c=vec4(0.);
float f=n(u*3.+vec2(t*.05,0.))*fog*(1.-u.y);c+=vec4(.16,.14,.12,1.)*f*.6;
float e=step(.995,h(floor(vec2(u.x*90.,u.y*60.-t*2.))))*emb;c+=vec4(1.,.6,.25,1.)*e;
float s=step(.993,h(floor(vec2(u.x*120.,u.y*80.+t))))*soot;c+=vec4(.04,.03,.02,1.)*s*.8;
c=mix(c,vec4(0.,0.,0.,1.),dim);gl_FragColor=c;}`;

function makeGl(gl) {
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("shader did not compile");
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader did not link");
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (k) => gl.getUniformLocation(prog, k);
  const U = { r: u("r"), t: u("t"), fog: u("fog"), emb: u("emb"), soot: u("soot"), dim: u("dim") };
  return (w, h, kinds, t) => {
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.r, w, h);
    gl.uniform1f(U.t, t);
    gl.uniform1f(U.fog, kinds.fog ? num(kinds.fog, "density", 0.35) : 0);
    gl.uniform1f(U.emb, kinds.embers ? 1 : 0);
    gl.uniform1f(U.soot, kinds.soot ? 1 : 0);
    gl.uniform1f(U.dim, kinds.flicker ? 1 - flickerLevel(t, kinds.flicker) : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/**
 * Draw a scene's effects in a canvas placed after `plane`. Invalid effects are reported and skipped.
 * @param {HTMLElement} plane
 * @param {unknown[]} effects
 * @param {{reducedMotion: () => boolean, frozen: () => boolean, onError: (m: string) => void}} opts
 *   reducedMotion: the reader's Reduced Motion state; frozen: Gentle or a still tale. Either one stills the canvas,
 *   and so does the OS prefers-reduced-motion query, checked here as well.
 * @returns {() => void} removes the canvas and stops its frames
 */
export function mountEffects(plane, effects, { reducedMotion, frozen, onError }) {
  const kinds = {};
  for (const e of Array.isArray(effects) ? effects : []) {
    if (effectValid(e)) kinds[e.kind] = e.params ?? {};
    else onError(`effect ${JSON.stringify(e?.kind ?? e)} is not fog, flicker, embers or soot with a known ref`);
  }
  if (!Object.keys(kinds).length) return () => {};
  const doc = plane.ownerDocument;
  const win = doc.defaultView;
  const osReduced = () => Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  const still = () => Boolean(reducedMotion?.()) || osReduced() || Boolean(frozen?.());
  const makeCanvas = () => {
    const cv = doc.createElement("canvas");
    cv.className = "fx-layer";
    cv.setAttribute("aria-hidden", "true");
    cv.width = 688;
    cv.height = 384; // half the fixed plate size (1376x768): soft effects need no more
    return cv;
  };
  let canvas = makeCanvas();
  let draw = null;
  if (pickBackend(canvas) === "webgl") {
    try { draw = makeGl(canvas.getContext("webgl")); canvas.dataset.backend = "webgl"; } catch { draw = null; }
  }
  if (!draw) {
    // A canvas that held a WebGL context cannot give a 2D one: the fallback uses a fresh canvas.
    try { canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* ignore */ }
    canvas = makeCanvas();
    let ctx = null;
    try { ctx = canvas.getContext("2d"); } catch { ctx = null; }
    if (!ctx) { onError("effects: no WebGL or Canvas 2D context; the still plate stays"); return () => {}; }
    canvas.dataset.backend = "2d";
    draw = (w, h, k, t) => draw2d(ctx, w, h, k, t);
  }
  const cv = canvas;
  let frame = 0;
  let poll = null;
  let t0 = null;
  const paint = (k, t) => { try { draw(cv.width, cv.height, k, t); } catch { /* a lost context leaves the last frame */ } };
  const stop = () => {
    if (frame) win.cancelAnimationFrame(frame);
    if (poll != null) win.clearInterval(poll);
    frame = 0;
    poll = null;
  };
  const arm = () => {
    stop();
    if (still()) {
      // One still frame: no flicker, embers and soot unmoving. A slow check (no drawing) waits for the switch to lift.
      cv.dataset.motion = "still";
      const calm = { ...kinds };
      delete calm.flicker;
      paint(calm, 0);
      poll = win.setInterval(() => { if (!still()) arm(); }, 500);
      return;
    }
    cv.dataset.motion = "drift";
    const tick = (ms) => {
      if (still()) { arm(); return; }
      if (t0 == null) t0 = ms;
      paint(kinds, (ms - t0) / 1000);
      frame = win.requestAnimationFrame(tick);
    };
    frame = win.requestAnimationFrame(tick);
  };
  plane.after(cv);
  arm();
  return () => { stop(); cv.remove(); };
}
