// Audio ownership (TATSU-R2.3, TATSU-P3; interfaces 9.2). Plain JS, no network.
// Every non-null beat.audio.src starts with audio/<slug>/, names its own beat, and its kind matches the file
// name and the narrator label. A tale never mixes kinds and never points at another tale's audio.
import fs from "node:fs";
import path from "node:path";

const SUFFIX = { human: ".opus", synthetic: ".synthetic.opus", spitch: ".spitch.opus" };
const PLACEHOLDER_NARRATOR = /^\s*(|no narration yet|none|tbd|todo|n\/a)\s*$/i;
const pad2 = (n) => String(n).padStart(2, "0");

export function checkAudioOwnership(tale) {
  const faults = [];
  const add = (p, message) => faults.push({ check: "audio-ownership", path: p, message });
  const slug = tale?.slug;
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) {
    return { ok: false, faults: [{ check: "audio-ownership", path: "slug", message: "tale has no valid slug, so audio ownership cannot be checked" }] };
  }
  if (!Array.isArray(tale.beats)) {
    return { ok: false, faults: [{ check: "audio-ownership", path: "beats", message: "tale has no beats array" }] };
  }
  const kinds = new Set();
  tale.beats.forEach((b, i) => {
    const a = b?.audio;
    if (a === null || a === undefined) return;
    const p = `beats.${i}.audio`;
    if (typeof a !== "object" || typeof a.src !== "string") return add(`${p}.src`, "audio has no src string");
    const suffix = SUFFIX[a.kind];
    if (!suffix) add(`${p}.kind`, `kind ${JSON.stringify(a.kind)} must be human, synthetic or spitch`);
    else kinds.add(a.kind === "spitch" ? "synthetic" : a.kind);
    const prefix = `audio/${slug}/`;
    const rest = a.src.slice(prefix.length);
    if (!a.src.startsWith(prefix) || /[\\]|\.\./.test(a.src) || rest.includes("/")) {
      return add(`${p}.src`, `${JSON.stringify(a.src)} must be a plain file under ${prefix}; it belongs to another tale or leaves its folder (another tale's audio is never used)`);
    }
    const n = b.n ?? i + 1;
    if (suffix) {
      if (rest !== `${pad2(n)}${suffix}`) {
        const other = Object.entries(SUFFIX).find(([, s]) => rest.endsWith(s) && s.length > suffix.length)?.[0];
        if (rest.endsWith(".opus") && (other || rest !== `${pad2(n)}${suffix}`) && new RegExp(`^${pad2(n)}(\\.\\w+)?\\.opus$`).test(rest)) {
          add(`${p}.kind`, `kind ${a.kind} does not match the file name ${rest} (expected ${pad2(n)}${suffix})`);
        } else add(`${p}.src`, `${rest} must be ${pad2(n)}${suffix} for beat ${n}`);
      }
    }
    if (a.kind === "human" && PLACEHOLDER_NARRATOR.test(tale.narrator?.name ?? "")) {
      add(`${p}.kind`, "human audio needs a named narrator in narrator.name, not the placeholder");
    }
  });
  if (kinds.size > 1) add("beats", "audio kinds are mixed in one tale (human and synthetic); a tale carries one kind");
  return { ok: faults.length === 0, faults };
}

export function checkAudioOwnershipDir(dir) {
  const faults = [];
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").sort();
  for (const f of files) {
    let tale;
    try { tale = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch (e) {
      faults.push({ file: f, check: "audio-ownership", path: "", message: `cannot read: ${e.message}` });
      continue;
    }
    for (const x of checkAudioOwnership(tale).faults) faults.push({ file: f, ...x });
  }
  return { ok: faults.length === 0, faults };
}
