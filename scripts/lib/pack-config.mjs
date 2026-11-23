// CORP 5.2 (CORP-R9.1, R9.3, CORP-P16): read and validate config/pack.json.
// No limit is a constant here or anywhere else in code: the numbers live in config/pack.json (docs/interfaces.md section 8).
import fs from "node:fs";
import path from "node:path";

/** The seven required keys, each a positive integer. */
export const PACK_KEYS = ["maxBytes", "plateTargetBytes", "clipMaxBytes", "clipsPerTaleMax", "clipBytesPerTaleMax", "scanMaxBytes", "audioBeatMaxBytes"];

const posInt = (v) => typeof v === "number" && Number.isInteger(v) && v > 0;

/**
 * @param {any} cfg parsed config/pack.json
 * @returns {{ ok: boolean, errors: { key: string, message: string }[] }}
 */
export function validatePackConfig(cfg) {
  const errors = [];
  if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) {
    return { ok: false, errors: [{ key: "(root)", message: "config/pack.json must be an object" }] };
  }
  for (const key of PACK_KEYS) {
    if (!(key in cfg)) errors.push({ key, message: `${key} is missing` });
    else if (!posInt(cfg[key])) errors.push({ key, message: `${key} must be a positive integer, got ${JSON.stringify(cfg[key])}` });
  }
  if (posInt(cfg.clipBytesPerTaleMax) && posInt(cfg.maxBytes) && cfg.clipBytesPerTaleMax > cfg.maxBytes) {
    errors.push({ key: "clipBytesPerTaleMax", message: `clipBytesPerTaleMax (${cfg.clipBytesPerTaleMax}) is above maxBytes (${cfg.maxBytes})` });
  }
  // The two further keys of interfaces section 8 are checked when present.
  if ("clipMaxSeconds" in cfg && !(typeof cfg.clipMaxSeconds === "number" && Number.isFinite(cfg.clipMaxSeconds) && cfg.clipMaxSeconds > 0)) {
    errors.push({ key: "clipMaxSeconds", message: `clipMaxSeconds must be a positive number, got ${JSON.stringify(cfg.clipMaxSeconds)}` });
  }
  if ("lazyAheadBeats" in cfg && !(typeof cfg.lazyAheadBeats === "number" && Number.isInteger(cfg.lazyAheadBeats) && cfg.lazyAheadBeats >= 0)) {
    errors.push({ key: "lazyAheadBeats", message: `lazyAheadBeats must be an integer of 0 or more, got ${JSON.stringify(cfg.lazyAheadBeats)}` });
  }
  return { ok: errors.length === 0, errors };
}

/** @param {any} cfg @returns {any} the config; throws an Error naming each bad key */
export function parsePackConfig(cfg) {
  const r = validatePackConfig(cfg);
  if (!r.ok) throw new Error(`config/pack.json: ${r.errors.map((e) => e.message).join("; ")}`);
  return cfg;
}

/** @param {string} root repo root @returns {any} the validated config */
export function loadPackConfig(root) {
  const file = path.join(root, "config/pack.json");
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch { throw new Error("cannot read config/pack.json (missing file)"); }
  let cfg;
  try { cfg = JSON.parse(text); } catch (e) { throw new Error(`config/pack.json is not valid JSON: ${e instanceof Error ? e.message : e}`); }
  return parsePackConfig(cfg);
}
