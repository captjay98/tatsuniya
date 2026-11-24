// SpeechAdapter (docs/interfaces.md section 9.1, CORP-R5.1): Gemini 3.8 Flash TTS (default, D26/D30), Spitch (fallback) and a deterministic fake.
// The key is passed in (GEMINI_API_KEY by geminiFromEnv, SPITCH_API_KEY by spitchFromEnv) and never appears in an error, a message or a stack.
// Nothing here makes a network call until speak() or align() is called, and tests inject fetchImpl.
// Node only (it imports tale-core.js): do not import this module from the reader bundle.
import { z } from "zod";
import { tokenise } from "./tale-core.js";

const API_BASE = "https://api.spitch.app/v1";
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
export const GEMINI_MODEL = "gemini-3.8-flash-tts"; // docs/narration/gemini-tts-spec.md section 1 (models/gemini-3.8-flash-tts)

// Every spelling of the key that could reach an error: raw, URL-encoded (either hex case), encodeURI, JSON-escaped,
// base64. Any "Bearer <token>" and any Google-style key (AIza...) is cut too, whether or not it is our key.
function redact(s, key) {
  let out = String(s);
  if (key) {
    const forms = new Set([key, encodeURIComponent(key), encodeURIComponent(key).toLowerCase(), encodeURI(key), JSON.stringify(key).slice(1, -1), Buffer.from(key).toString("base64")]);
    for (const f of [...forms].filter(Boolean).sort((a, b) => b.length - a.length)) out = out.split(f).join("[key]");
  }
  return out.replace(/(Bearer\s+)[^\s"']+/gi, "$1[key]").replace(/AIza[0-9A-Za-z_-]{20,}/g, "[key]").replace(/(x-goog-api-key["':=\s]+)[^\s"',}]+/gi, "$1[key]");
}

export class SpeechError extends Error {
  constructor(status, body, key, provider = "Spitch") {
    const clean = redact(body ?? "", key).slice(0, 300);
    super(`${provider} ${status}: ${clean}`);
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

// Gemini 3.8 Flash TTS (D26, D30; docs/narration/gemini-tts-spec.md). The key goes in the x-goog-api-key header only,
// never in the URL, and never into an error. speak() returns WAV (PCM wrapped in a RIFF header); the opus encode is the
// caller's job (scripts/narrate.mjs). Gemini gives no word timings, so align() needs an aligner or is a 501.
function wavFromPcm(pcm, rate) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(pcm.length, 40);
  return new Uint8Array(Buffer.concat([h, pcm]));
}

/** @param {{ apiKey?: string, fetchImpl?: (url: string, init?: any) => Promise<Response>, base?: string, model?: string, aligner?: { align: Function } }} [opts] */
export function createGeminiAdapter({ apiKey, fetchImpl = (...a) => fetch(...a), base = GEMINI_BASE, model = GEMINI_MODEL, aligner } = {}) {
  const key = typeof apiKey === "string" ? apiKey.trim() : "";
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  const fail = (status, body) => new SpeechError(status, body, key, "Gemini");
  return {
    name: "gemini",
    // opts: { style?: string, speakers?: { speaker, text, voice, style? }[] }
    async speak(text, voice, opts = {}) {
      const speakers = Array.isArray(opts.speakers) && opts.speakers.length ? opts.speakers : null;
      const parts = speakers
        ? speakers.map((s) => ({ text: s.text, speechMetadata: { speaker: s.speaker, ...(s.style ? { style: s.style } : {}) } }))
        : [{ text, ...(opts.style ? { speechMetadata: { style: opts.style } } : {}) }];
      const speechConfig = speakers
        ? { multiSpeakerVoiceConfig: { speakerVoiceConfigs: speakers.map((s) => ({ speaker: s.speaker, voiceConfig: { voice: s.voice ?? voice } })) } }
        : { voiceConfig: { voice } };
      let r;
      try {
        r = await fetchImpl(`${base}/models/${model}:generateContent`, {
          method: "POST",
          headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["AUDIO"], speechConfig } }),
        });
      } catch (e) { throw fail(0, `network error: ${e?.message ?? e}`); }
      if (!r.ok) throw fail(r.status, await r.text());
      let j;
      try { j = await r.json(); } catch { throw fail(r.status, "reply was not JSON"); }
      const inline = j?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inline || typeof inline.data !== "string" || !inline.data) throw fail(r.status, "reply had no audio");
      const raw = Buffer.from(inline.data, "base64");
      const mime = String(inline.mimeType ?? "");
      if (/wav/i.test(mime)) return { bytes: new Uint8Array(raw), format: "wav" };
      const rate = Number(/rate=(\d+)/i.exec(mime)?.[1]) || 24000;
      return { bytes: wavFromPcm(raw, rate), format: "wav" };
    },
    async align(audio, text) {
      if (aligner) return aligner.align(audio, text);
      throw fail(501, "Gemini TTS gives no word timings; use an aligner");
    },
  };
}

/** @param {Record<string, string | undefined>} env @param {object} [opts] */
export function geminiFromEnv(env, opts = {}) {
  return createGeminiAdapter({ apiKey: env?.GEMINI_API_KEY, ...opts });
}

export { redact as redactKey };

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
