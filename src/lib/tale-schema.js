// Tale schema v2 validator (CORP 1.2). Zod, plain JS, shared by the app and scripts/verify-tales.mjs.
// Keys and enums are those of docs/interfaces.md section 1.1; requirements CORP-R3.1, CORP-R3.6; property CORP-P9.
// Shape and cross-field rules only. Numbering, word parity and NFC are in tale-checks.js.
//
// `validateTale(tale, { mock })` returns { ok, errors: [{ path, message }] }. Mock mode accepts the one legacy
// instance (mocks/theater/data/tales/86-auta-da-dodo.json): the D3 to D11 keys are optional and the legacy
// fright.shock is allowed. Outside mock mode fright.shock is rejected (CORP-R3.3, decision D5).
import { z } from "zod";

const REVIEW_STATUSES = ["retelling-draft", "proofread", "reviewed", "complete"];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const num01 = z.number().min(0).max(1);
const pct = z.number().min(0).max(100);
const int = z.number().int();
const str = z.string();
const archiveUrl = z.string().refine((s) => {
  try {
    const u = new URL(s);
    return u.protocol === "https:" && (u.hostname === "archive.org" || u.hostname.endsWith(".archive.org"));
  } catch {
    return false;
  }
}, "must be an https archive.org URL");

const lang = () => z.strictObject({ ha: str, en: str });
const box = z.strictObject({ left: pct, top: pct, width: pct, height: pct });

const audio = z.strictObject({
  src: z.string().startsWith("audio/"),
  kind: z.enum(["human", "synthetic", "spitch"]),
  durationSec: z.number().positive(),
  voice: str.optional(),
  provider: str.optional(),
});

const word = z.strictObject({ w: str, t0: z.number().min(0), t1: z.number().min(0) });
const note = z.strictObject({ w: str, pos: str, gloss: str, diff1913: str });
const hotspot = z.strictObject({ id: str, x: num01, y: num01, r: num01, monster: z.boolean().optional(), label: lang(), note: str });

const beat = z.strictObject({
  n: int,
  sceneId: str,
  speaker: str.optional(),
  artFocus: z.tuple([num01, num01]),
  artZoom: z.number().min(1),
  monster: z.boolean(),
  interactive: z.literal("seven-stones").optional(),
  isChant: z.boolean(),
  isHikima: z.boolean(),
  ha: str,
  colonial1913: str,
  en: str,
  sourcePage: str,
  sourceSpread: z.strictObject({
    ajamiImg: str, textImg: str, leftCaption: str, rightCaption: str, ajamiBox: box, textBox: box,
  }),
  audio: audio.nullable(),
  words: z.array(word),
  notes: z.array(note),
  hotspots: z.array(hotspot),
});

// Placement of a full-canvas cutout, in plate pixels (1376x768): scale about (ox, oy), then move by (dx, dy).
const layerTransform = z.strictObject({
  dx: z.number(), dy: z.number(), scale: z.number().positive(), ox: z.number(), oy: z.number(),
});
const layer = z.strictObject({
  role: z.enum(["bg", "mid", "mid-threat", "fg"]),
  src: str.optional(),
  id: str.optional(),
  depth: z.number(),
  revealInDark: z.boolean().optional(),
  transform: layerTransform.optional(),
});
const atlas = z.strictObject({
  src: str, frames: int.min(8).max(24), cols: int.min(1), frameW: int.min(1), frameH: int.min(1),
  fps: z.number().positive(), stillFrame: int.min(0), revealInLampOnly: z.literal(true),
});
const effect = z.strictObject({ kind: z.enum(["fog", "flicker", "embers", "soot"]), ref: str, params: z.record(str, z.number()).optional() });
const clip = z.strictObject({
  src: str, poster: str, bytes: int.min(1), durationSec: z.number().positive(), loop: z.literal(true), maskedByLamp: z.literal(true),
  beat: int.min(1), flashes: z.boolean().optional(), flashRatePerSec: z.number().min(0).optional(), flashMs: z.number().min(0).optional(),
});

/** @param {boolean} mock */
const scene = (mock) => {
  const d = (s) => (mock ? s.optional() : s);
  return z.strictObject({
    id: str,
    label: str,
    src: str,
    artSize: z.strictObject({ w: z.literal(1376), h: z.literal(768) }),
    reason: d(z.enum(["location", "dread-shift", "reveal", "return"])),
    brief: d(str),
    aiAssisted: d(z.boolean()),
    layers: z.array(layer),
    atlas: atlas.optional(),
    effects: z.array(effect).optional(),
    clips: z.array(clip).optional(),
    alt: str,
  });
};

const frightEvent = z.strictObject({ beat: int, kind: z.enum(["sound", "lamp", "text", "creature", "clip", "haptic"]), score: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]) });
const budget = z.strictObject({
  peakThreshold: int, maxPeaks: int, maxTotalScore: int, minRecoverySeconds: z.number(), maxVibrationPulses: int,
});

/** @param {boolean} mock */
const fright = (mock) => {
  const d = (s) => (mock ? s.optional() : s);
  return z.strictObject({
    level: z.enum(["gentle", "night", "full-dark", "nightmare"]),
    dread: z.array(num01),
    silenceBefore: z.array(int),
    interactive: z.literal("seven-stones").nullable(),
    interactiveSkipLabel: lang().optional(),
    events: d(z.array(frightEvent)),
    budget: d(budget),
    // The legacy key exists only in the mock; compiled tales reject it (unknown key).
    ...(mock ? { shock: z.strictObject({ beat: int, once: z.boolean() }).optional() } : {}),
  });
};

const review = z.strictObject({
  status: z.enum(REVIEW_STATUSES),
  by: str.nullable(),
  date: str.nullable(),
  haSha256: z.string().regex(/^[0-9a-f]{64}$/, "must be 64 lowercase hex characters"),
  needsNativeReview: z.boolean(),
  linguistToneReviewed: z.boolean(),
  note: str,
});

/** @param {boolean} mock */
const source = (mock) =>
  z.strictObject({
    collection: z.enum(["rattray-1913", "tremearne-1913-1914"]),
    work: str,
    author: str,
    collectorTranslator: str,
    year: int,
    hausaYear: int.optional(),
    volume: z.union([z.literal(1), z.literal(2)]).optional(),
    story: int,
    pages: str,
    hasAjami: z.boolean(),
    scans: z.strictObject({ primary: archiveUrl, hausa: archiveUrl }),
    editorialNotes: mock ? z.array(str).optional() : z.array(str),
  });

/** @param {boolean} mock */
const taleSchema = (mock) =>
  z
    .strictObject({
      schemaVersion: z.literal(2),
      id: z.string().regex(/^[a-z0-9-]+$/),
      slug: z.string().regex(/^[a-z0-9-]+$/),
      number: int,
      shortId: str,
      roman: z.string().min(1),
      night: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      status: z.enum(REVIEW_STATUSES),
      title: lang(),
      source: source(mock),
      narrator: z.strictObject({ name: str, dialect: z.literal("Kano").nullable(), year: int }),
      review,
      contentNotes: z.array(str),
      fright: fright(mock),
      scenes: z.record(str, scene(mock)),
      beats: z.array(beat).min(1),
      hikima: z.strictObject({ ha: str, en: str, provenance: str }),
      // 0 or 3 comprehension prompts, written by a person, never generated (PACK-R1.3, TATSU-SI-26).
      prompts: mock ? z.array(str).optional() : z.array(str.trim().min(1)).refine((a) => a.length === 0 || a.length === 3, "prompts must be 0 or 3"),
    })
    .superRefine((t, ctx) => {
      const bad = (path, message) => ctx.addIssue({ code: "custom", path, message });
      if (t.id !== t.slug) bad(["id"], "id must equal slug");
      if (t.shortId !== String(t.number)) bad(["shortId"], "shortId must equal String(number)");
      if (t.status !== t.review.status) bad(["status"], "status must mirror review.status");
      // Review gate (CORP-R3.6, CORP-R4.1).
      if (t.review.status === "reviewed" || t.review.status === "complete") {
        if (!t.review.by || !t.review.by.trim()) bad(["review", "by"], `review.by must name a person when status is ${t.review.status}`);
        if (!t.review.date || !DATE.test(t.review.date) || Number.isNaN(Date.parse(t.review.date))) bad(["review", "date"], `review.date must be YYYY-MM-DD when status is ${t.review.status}`);
      }
      if (t.review.status === "complete" && t.review.needsNativeReview) bad(["review", "needsNativeReview"], "a complete tale cannot need native review");
      if (!mock && t.fright.interactive !== null && !t.fright.interactiveSkipLabel) bad(["fright", "interactiveSkipLabel"], "required when fright.interactive is set (Skip to story)");
      // One tale's audio never serves another (honesty rules).
      t.beats.forEach((b, i) => {
        if (b.audio && !b.audio.src.startsWith(`audio/${t.slug}/`)) bad(["beats", i, "audio", "src"], `audio src must start with "audio/${t.slug}/"`);
      });
    });

/**
 * Validate a tale against schema v2.
 * @param {unknown} tale
 * @param {{ mock?: boolean }} [opts] mock: accept the legacy mock instance (CORP-R3.3)
 * @returns {{ ok: boolean, errors: { path: string, message: string }[] }}
 */
export function validateTale(tale, opts = {}) {
  const r = taleSchema(Boolean(opts.mock)).safeParse(tale);
  if (r.success) return { ok: true, errors: [] };
  /** @type {{ path: string, message: string }[]} */
  const errors = [];
  for (const issue of r.error.issues) {
    const base = issue.path.map(String);
    if (issue.code === "unrecognized_keys") {
      for (const k of issue.keys) errors.push({ path: [...base, k].join("."), message: "unknown key" });
    } else {
      errors.push({ path: base.join("."), message: issue.message });
    }
  }
  return { ok: false, errors };
}
