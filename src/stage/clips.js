// Looping climax clips (READ-R18.4, READ-R18.7, READ-R18.8; READ-P31, READ-P32; D4d). Loaded lazily by the engine,
// only when a beat that has a clip is shown, so it stays outside the reader's 200 KB bundle. The video is created on
// its beat (no request before), muted, looping on its own clock (narration speed and the Loop line never touch it)
// and composited through the lamp mask (`.clip-layer` in reader.css). In "poster" mode (Reduced Motion, Gentle,
// baby-witch-town) only the poster image is shown and no video element exists. Limits come from config/pack.json.
import { flashRateSafe, flashDurationOk } from "./flash.js";

const SAME_ORIGIN = /^(?:\.\/|\/)(?!\/)[\w./-]+$/;

/**
 * @param {unknown} clip
 * @param {{clipMaxBytes: number, clipMaxSeconds: number}} cfg config/pack.json
 * @returns {boolean} the shape of docs/interfaces.md `Clip`, within the configured limits and the flash rule
 */
export function clipValid(clip, cfg) {
  if (!clip || typeof clip !== "object") return false;
  const c = /** @type {any} */ (clip);
  return (
    typeof c.src === "string" && SAME_ORIGIN.test(c.src) && /\.webm$/i.test(c.src) &&
    typeof c.poster === "string" && SAME_ORIGIN.test(c.poster) &&
    Number.isInteger(c.bytes) && c.bytes > 0 && c.bytes <= cfg.clipMaxBytes &&
    Number.isFinite(c.durationSec) && c.durationSec > 0 && c.durationSec <= cfg.clipMaxSeconds &&
    c.loop === true && c.maskedByLamp === true &&
    Number.isInteger(c.beat) && c.beat >= 1 &&
    (c.flashes !== true || (flashRateSafe(c.flashRatePerSec) && c.flashMs !== undefined)) && // FRIGHT-R5.3: a flashing clip must declare flashMs
    (c.flashMs === undefined || flashDurationOk(c.flashMs)) // FRIGHT-R5.3: a single flash is at most 150 ms
  );
}

/** Why a clip is refused, for the error event. */
export function clipProblem(clip, cfg) {
  const c = /** @type {any} */ (clip ?? {});
  if (Number.isInteger(c.bytes) && c.bytes > cfg.clipMaxBytes) return `clip ${c.src} is ${c.bytes} bytes, over clipMaxBytes ${cfg.clipMaxBytes}`;
  if (Number.isFinite(c.durationSec) && c.durationSec > cfg.clipMaxSeconds) return `clip ${c.src} is ${c.durationSec} s, over clipMaxSeconds ${cfg.clipMaxSeconds}`;
  if (c.flashes === true && !flashRateSafe(c.flashRatePerSec)) return `clip ${c.src} flashes at ${c.flashRatePerSec ?? "an undeclared rate"} per second; the limit is under 3`;
  if (c.flashes === true && c.flashMs === undefined) return `clip ${c.src} flashes but does not declare flashMs; the limit is 150 ms`;
  if (c.flashMs !== undefined && !flashDurationOk(c.flashMs)) return `clip ${c.src} declares a ${c.flashMs} ms flash; the limit is 150 ms`;
  return `clip ${c.src ?? "(no src)"} is not a same-origin looping, lamp-masked WebM with a poster`;
}

/**
 * Show a clip (or its poster) in a lamp-masked layer placed after `plane`.
 * @param {HTMLElement} plane
 * @param {object} clip a valid clip
 * @param {{mode: "play" | "poster", asset: (s: string) => string, onState: (s: string) => void, onError: (m: string) => void}} opts
 * @returns {() => void} removes the layer and stops the video
 */
export function mountClip(plane, clip, { mode, asset, onState, onError }) {
  const doc = plane.ownerDocument;
  const layer = doc.createElement("div");
  layer.className = "clip-layer";
  layer.setAttribute("aria-hidden", "true");
  let gone = false;
  let vid = null;
  const dispose = () => {
    if (gone) return;
    gone = true;
    if (vid) {
      try { vid.pause(); } catch { /* ignore */ }
      vid.removeAttribute("src");
    }
    layer.remove();
  };
  const fail = (m) => { if (gone) return; dispose(); onError(m); };

  if (mode === "poster") {
    const img = doc.createElement("img");
    img.className = "clip-poster";
    img.alt = "";
    img.decoding = "async";
    img.addEventListener("error", () => fail(`clip poster failed to load: ${clip.poster}`), { once: true });
    img.src = asset(clip.poster);
    layer.append(img);
    plane.after(layer);
    onState("poster");
    return dispose;
  }

  const v = doc.createElement("video");
  vid = v;
  v.muted = true;
  v.defaultMuted = true;
  v.setAttribute("muted", "");
  v.loop = true;
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.preload = "auto";
  v.poster = asset(clip.poster);
  v.playbackRate = 1;
  // Its own clock: whatever sets the rate, it goes back to 1 (READ-R18.4).
  v.addEventListener("ratechange", () => { if (v.playbackRate !== 1) v.playbackRate = 1; });
  v.addEventListener("error", () => fail(`clip failed to load or decode: ${clip.src}`), { once: true });
  v.src = asset(clip.src);
  layer.append(v);
  plane.after(layer);
  onState("loading");
  Promise.resolve()
    .then(() => v.play())
    .then(() => { if (!gone) onState("playing"); })
    .catch(() => {
      // A refused play leaves the poster frame on the video element; the story goes on.
      if (!gone) onState("poster");
    });
  return dispose;
}
