import { guardText } from "./lib.mjs";
import { SCOPES } from "./guard-scopes.mjs";

/**
 * audio-label (PreToolUse, tale JSON). A beat's audio label must agree with its file:
 *  kind "synthetic" <-> src ends .synthetic.opus;
 *  kind "spitch" (legacy alias) <-> src ends .spitch.opus;
 *  kind "human" <-> src ends .opus (neither .synthetic.opus nor .spitch.opus);
 *  the two-digit number in the name is the beat number; the folder is audio/<slug>/ of this tale.
 */
const HOOK = "audio-label";
const slugOf = (t) => String(t.slug || String(t.id || "").replace(/^\d+-/, ""));

function violations(text) {
  let tale;
  try { tale = JSON.parse(text); } catch { return []; }
  if (!tale || typeof tale !== "object" || Array.isArray(tale)) return [];
  const out = [];
  const slug = slugOf(tale);
  for (const [i, b] of (Array.isArray(tale.beats) ? tale.beats : []).entries()) {
    const a = b?.audio;
    if (a === null || a === undefined) continue;
    const n = b?.n ?? i + 1;
    const v = (id, msg) => out.push({ id: `${id}.${n}`, msg: `beat ${n} ${msg}` });
    if (typeof a !== "object" || typeof a.src !== "string") { v("shape", "audio must be null or { src, kind, durationSec }"); continue; }
    if (a.kind !== "human" && a.kind !== "synthetic" && a.kind !== "spitch") {
      v("kind", `audio.kind "${a.kind}" must be "human" or "synthetic" (or legacy "spitch")`);
      continue;
    }
    const m = a.src.replace(/^\.?\/?(?:public\/)?/, "").match(/^audio\/([^/]+)\/(\d{2})(\.synthetic|\.spitch)?\.opus$/);
    if (!m) { v("name", `audio.src "${a.src}" must be audio/${slug}/<nn>.opus or <nn>.synthetic.opus`); continue; }
    if (m[1] !== slug) v("slug", `audio.src "${a.src}" is not under audio/${slug}/`);
    if (Number(m[2]) !== Number(n)) v("number", `audio.src "${a.src}" carries ${m[2]} but the beat is ${String(n).padStart(2, "0")}`);
    if (a.kind === "synthetic" && m[3] !== ".synthetic") v("label.synthetic", `kind "synthetic" requires .synthetic.opus file name, got ${a.src}`);
    if (a.kind === "spitch" && m[3] !== ".spitch") v("label.spitch", `kind "spitch" over a non-spitch file name ${a.src}: a person's recording must not be labelled synthetic`);
    if (a.kind === "human" && m[3]) v("label.human", `kind "human" over a synthetic file name ${a.src}: synthetic audio must be labelled "synthetic voice"`);
  }
  return out;
}

guardText(HOOK, SCOPES[HOOK], violations);
