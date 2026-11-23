// SpeechAdapter (docs/interfaces.md section 9.1, CORP-R5.1): Spitch implementation and a deterministic fake.
// The key is passed in (from SPITCH_API_KEY by spitchFromEnv) and never appears in an error, a message or a stack.
// Nothing here makes a network call until speak() or align() is called, and tests inject fetchImpl.
// Node only (it imports tale-core.js): do not import this module from the reader bundle.
import { z } from "zod";
import { tokenise } from "./tale-core.js";

const API_BASE = "https://api.spitch.app/v1";

// Every spelling of the key that could reach an error: raw, URL-encoded (either hex case), encodeURI, JSON-escaped,
// base64. Any "Bearer <token>" is cut too, whether or not it is our key.
function redact(s, key) {
  let out = String(s);
  if (key) {
    const forms = new Set([key, encodeURIComponent(key), encodeURIComponent(key).toLowerCase(), encodeURI(key), JSON.stringify(key).slice(1, -1), Buffer.from(key).toString("base64")]);
    for (const f of [...forms].filter(Boolean).sort((a, b) => b.length - a.length)) out = out.split(f).join("[key]");
  }
  return out.replace(/(Bearer\s+)[^\s"']+/gi, "$1[key]");
}

export class SpeechError extends Error {
  constructor(status, body, key) {
    const clean = redact(body ?? "", key).slice(0, 300);
    super(`Spitch ${status}: ${clean}`);
    this.name = "SpeechError";
    this.status = status;
    this.body = clean;
  }
}

const num = z.number().finite();
const seg = z.object({
  text: z.string().optional(), word: z.string().optional(), w: z.string().optional(),
  start: num.optional(), end: num.optional(), t0: num.optional(), t1: num.optional(),
}).transform((s, ctx) => {
  const t0 = s.start ?? s.t0, t1 = s.end ?? s.t1;
  if (t0 === undefined || t1 === undefined || t0 < 0 || t1 <= t0) { ctx.addIssue({ code: "custom", message: "bad timing" }); return z.NEVER; }
  return { w: String(s.text ?? s.word ?? s.w ?? "").trim(), t0, t1 };
});
const reply = z.object({ segments: z.array(seg).optional(), timestamps: z.array(seg).optional() }).transform((r, ctx) => {
  const list = r.segments ?? r.timestamps ?? [];
  if (list.length === 0) { ctx.addIssue({ code: "custom", message: "no words" }); return z.NEVER; }
  return list;
});

// One entry per source token (CORP-R3.4). Same count: the recogniser's times are used one to one. Otherwise the
// span [first.t0, last.t1] is shared out in order, weighted by token length.
export function mapToSource(heard, text) {
  const src = tokenise(text);
  if (src.length === 0) return [];
  if (heard.length === src.length) return src.map((w, i) => ({ w, t0: heard[i].t0, t1: heard[i].t1 }));
  const a = heard[0].t0, b = heard[heard.length - 1].t1;
  const total = src.reduce((n, w) => n + w.length, 0);
  let acc = 0;
  return src.map((w, i) => {
    const t0 = i === 0 ? a : a + ((b - a) * acc) / total;
    acc += w.length;
    const t1 = i === src.length - 1 ? b : a + ((b - a) * acc) / total;
    return { w, t0, t1 };
  });
}

/** @param {{ apiKey?: string, fetchImpl?: (url: string, init?: any) => Promise<Response>, base?: string }} [opts] */
export function createSpitchAdapter({ apiKey, fetchImpl = (...a) => fetch(...a), base = API_BASE } = {}) {
  const key = typeof apiKey === "string" ? apiKey.trim() : "";
  if (!key) throw new Error("SPITCH_API_KEY is not set");
  const call = async (url, init) => {
    let r;
    try { r = await fetchImpl(url, init); }
    catch (e) { throw new SpeechError(0, `network error: ${e?.message ?? e}`, key); }
    if (!r.ok) throw new SpeechError(r.status, await r.text(), key);
    return r;
  };
  const auth = { Authorization: `Bearer ${key}` };
  return {
    name: "spitch",
    // opts ({ style, speakers }, section 9.1) belongs to the Gemini provider; Spitch has no such parameters, so it is ignored.
    async speak(text, voice, _opts) {
      const r = await call(`${base}/speech`, {
        method: "POST",
        // X-Data-Retention: false is taken from spikes/spitch/run.mjs; no Spitch documentation page was read for it.
        headers: { ...auth, "Content-Type": "application/json", "X-Data-Retention": "false" },
        body: JSON.stringify({ text, voice, language: "ha", speed: 1.0, format: "mp3" }),
      });
      return { bytes: new Uint8Array(await r.arrayBuffer()), format: "mp3" };
    },
    async align(audio, text) {
      const form = new FormData();
      form.append("content", new Blob([audio], { type: "audio/mpeg" }), "beat.mp3");
      form.append("language", "ha");
      form.append("timestamp", "word");
      const r = await call(`${base}/transcriptions`, { method: "POST", headers: auth, body: form });
      let j;
      try { j = await r.json(); } catch { throw new SpeechError(r.status, "transcription reply was not JSON", key); }
      const parsed = reply.safeParse(j);
      if (!parsed.success) throw new SpeechError(r.status, "transcription reply had no usable word timings", key);
      return mapToSource(parsed.data, text);
    },
  };
}

/** @param {Record<string, string | undefined>} env @param {{ fetchImpl?: (url: string, init?: any) => Promise<Response>, base?: string }} [opts] */
export function spitchFromEnv(env, opts = {}) {
  return createSpitchAdapter({ apiKey: env?.SPITCH_API_KEY, ...opts });
}

// Deterministic stand-in bytes. They are NOT audio; words are spaced evenly at 0.4 s each.
export function createFakeAdapter() {
  return {
    name: "fake",
    async speak(text, voice, _opts) {
      return { bytes: new TextEncoder().encode(`FAKE-NOT-AUDIO ${voice} ${text}\n`), format: "opus" };
    },
    async align(_audio, text) {
      return tokenise(text).map((w, i) => ({ w, t0: i * 0.4, t1: (i + 1) * 0.4 }));
    },
  };
}
