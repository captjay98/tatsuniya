// Parallax layers (READ-R18.1, READ-P31; D4a). Pure helpers plus a small DOM helper for extra image layers.
// The planes drift with the lamp by `--px`/`--py` times each plane's `--layer-depth` (reader.css); here the depth
// comes from the tale pack's `scene.layers`, and the drift is frozen under Reduced Motion, in Gentle and, per P32,
// in every baby-witch-town scene.

/** Layer role to the stage plane that carries it (stage contract ids). */
export const PLANE_FOR_ROLE = Object.freeze({ bg: "plane-bg", mid: "plane-mid", "mid-threat": "plane-mid", fg: "plane-fg" });

/** The mock's depths, used when a scene does not give one. */
const DEFAULT_DEPTH = Object.freeze({ "plane-bg": 0.35, "plane-mid": 0.75, "plane-fg": 1.25 });

/** Tales whose scenes stay still (READ-R18.8, FRIGHT-R6.1). */
const STILL_TALES = new Set(["baby-witch-town"]);

/**
 * @param {{role: string, depth: number}[] | undefined} layers
 * @returns {{[plane: string]: number}} the depth of each plane: the first valid layer of its role, else the default
 */
export function planeDepths(layers) {
  const out = { ...DEFAULT_DEPTH };
  const seen = new Set();
  for (const l of Array.isArray(layers) ? layers : []) {
    const p = PLANE_FOR_ROLE[l?.role];
    if (!p || seen.has(p) || !Number.isFinite(l.depth)) continue;
    seen.add(p);
    out[p] = l.depth;
  }
  return out;
}

/**
 * True when any scene of the tale ships its own `mid-threat` cutout. Such a tale draws its creature from the plate
 * art, so the mock's ember-eyed silhouette plane stays hidden (it drew a second pair of eyes, R4 N2).
 * @param {{scenes?: Record<string, {layers?: {role?: string, src?: string}[]}>} | undefined} tale
 */
export function hasThreatCutout(tale) {
  return Object.values(tale?.scenes ?? {}).some((s) => (s?.layers ?? []).some((l) => l?.role === "mid-threat" && typeof l.src === "string" && l.src));
}

/** @param {{reducedMotion: boolean, fright: string, taleId?: string}} s */
export function layersFrozen({ reducedMotion, fright, taleId }) {
  return Boolean(reducedMotion) || fright === "gentle" || STILL_TALES.has(String(taleId ?? ""));
}

/**
 * The plane offset for a lamp at (nx, ny) in [0,1]: at most 9 px across and 6 px down, before depth.
 * @returns {{px: number, py: number}}
 */
export function parallaxOffset(nx, ny, frozen) {
  if (frozen) return { px: 0, py: 0 };
  return { px: (0.5 - nx) * 18, py: (0.5 - ny) * 12 };
}

/**
 * Put a scene's extra image layers (layers with a `src` that is not the plate itself) into their planes.
 * A layer that fails to load is removed and reported; the still plate and the text stay (READ-R18.7).
 * @param {{src: string, layers?: object[]}} scene
 * @param {{asset: (src: string) => string, onError: (message: string) => void, doc?: Document}} opts
 * @returns {() => void} removes the images
 */
export function mountLayerImages(scene, { asset, onError, doc = document }) {
  const made = [];
  for (const l of Array.isArray(scene?.layers) ? scene.layers : []) {
    const planeId = PLANE_FOR_ROLE[l?.role];
    if (!planeId || typeof l.src !== "string" || !l.src || l.src === scene.src) continue;
    const plane = doc.getElementById(planeId);
    if (!plane) continue;
    const img = doc.createElement("img");
    img.className = "layer-img";
    img.dataset.layer = l.role;
    if (typeof l.id === "string" && l.id) img.dataset.layerId = l.id;
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.decoding = "async";
    img.addEventListener("error", () => {
      img.remove();
      onError(`layer ${l.role} failed to load: ${l.src}`);
    }, { once: true });
    img.src = asset(l.src);
    plane.appendChild(img);
    made.push(img);
  }
  return () => made.forEach((img) => img.remove());
}
