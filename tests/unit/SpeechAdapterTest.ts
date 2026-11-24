// CORP 4.4 (CORP-R5.1): the SpeechAdapter of docs/interfaces.md section 9.1. No live call is made here: the Spitch
// implementation is driven by an injected fetch. The key comes from SPITCH_API_KEY only and never appears in an error.
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { tokenise } from "../../src/lib/tale-core.js";
import { SpeechError, createFakeAdapter, createGeminiAdapter, geminiFromEnv, createSpitchAdapter, spitchFromEnv } from "../../src/lib/speech-adapter.js";

const KEY = "sk-test-SECRET-123";
const reply = (status: number, body: BodyInit = "", headers: Record<string, string> = {}) => new Response(body, { status, headers });

describe("fake adapter", () => {
  it("is deterministic and spaces words evenly", async () => {
    const a = createFakeAdapter();
    const one = await a.speak("Wata rana", "aliyu");
    const two = await a.speak("Wata rana", "aliyu");
    expect(Array.from(one.bytes)).toEqual(Array.from(two.bytes));
    expect(one.bytes).toBeInstanceOf(Uint8Array);
    expect(one.format).toBe("opus");
    const words = await a.align(one.bytes, "Wata rana ce");
    expect(words.map((w: { w: string }) => w.w)).toEqual(["Wata", "rana", "ce"]);
    const [w0, w1, w2] = words as { t0: number; t1: number }[];
    expect(w0!.t0).toBe(0);
    expect(w1!.t0).toBeCloseTo(w0!.t1, 6);
    expect(w2!.t1).toBeGreaterThan(w2!.t0);
  });
  it("differs by voice and by text", async () => {
    const a = createFakeAdapter();
    const x = await a.speak("a", "aliyu");
    const y = await a.speak("a", "amina");
    const z = await a.speak("b", "aliyu");
    expect(Array.from(x.bytes)).not.toEqual(Array.from(y.bytes));
    expect(Array.from(x.bytes)).not.toEqual(Array.from(z.bytes));
  });
  it("fake align gives one entry per tokenise() token (punctuation stays on its token)", async () => {
    const a = createFakeAdapter();
    const words = await a.align(new Uint8Array(), "Wata  rana, ce.");
    expect(words.map((w: { w: string }) => w.w)).toEqual(tokenise("Wata  rana, ce."));
  });
});

describe("Spitch adapter", () => {
  it("posts text, voice and language ha to /speech with a bearer key", async () => {
    const fetchImpl = vi.fn(async () => reply(200, new Uint8Array([1, 2, 3])));
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl });
    const out = await a.speak("Wata rana", "amina");
    expect(Array.from(out.bytes)).toEqual([1, 2, 3]);
    expect(out.format).toBe("mp3");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.spitch.app/v1/speech");
    expect((init.headers as Record<string, string>).Authorization).toBe(`Bearer ${KEY}`);
    expect(JSON.parse(String(init.body))).toMatchObject({ text: "Wata rana", voice: "amina", language: "ha", format: "mp3" });
  });

  it("an HTTP error is a SpeechError with status and a 300-character body, and no key", async () => {
    const body = `bad key ${KEY} ` + "x".repeat(500);
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl: async () => reply(401, body) });
    const err = await a.speak("t", "aliyu").then(() => null, (e: unknown) => e as SpeechError);
    expect(err).toBeInstanceOf(SpeechError);
    expect(err!.status).toBe(401);
    expect(err!.body.length).toBeLessThanOrEqual(300);
    expect(err!.body).not.toContain(KEY);
    expect(err!.message).not.toContain(KEY);
    expect(JSON.stringify(err)).not.toContain(KEY);
    expect(String(err!.stack)).not.toContain(KEY);
  });

  it("a network failure does not leak the key either", async () => {
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl: async () => { throw new Error(`connect failed with ${KEY}`); } });
    const err = await a.speak("t", "aliyu").then(() => null, (e: unknown) => e as Error);
    expect(err).toBeInstanceOf(SpeechError);
    expect(err!.message).not.toContain(KEY);
  });

  it("align posts multipart with word timestamps and maps them to {w, t0, t1}", async () => {
    const fetchImpl = vi.fn(async () => reply(200, JSON.stringify({ text: "Wata rana", segments: [{ text: "Wata", start: 0, end: 0.4 }, { text: "rana", start: 0.5, end: 1 }] })));
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl });
    const words = await a.align(new Uint8Array([9]), "Wata rana");
    expect(words).toEqual([{ w: "Wata", t0: 0, t1: 0.4 }, { w: "rana", t0: 0.5, t1: 1 }]);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.spitch.app/v1/transcriptions");
    expect(init.body).toBeInstanceOf(FormData);
    expect((init.body as FormData).get("timestamp")).toBe("word");
    expect((init.body as FormData).get("language")).toBe("ha");
  });

  it("refuses to build without a key, and says which variable, never a value", () => {
    expect(() => createSpitchAdapter({ apiKey: "" })).toThrow(/SPITCH_API_KEY/);
    expect(() => spitchFromEnv({})).toThrow(/SPITCH_API_KEY/);
    const a = spitchFromEnv({ SPITCH_API_KEY: KEY }, { fetchImpl: async () => reply(200, "") });
    expect(typeof a.speak).toBe("function");
  });

  it("makes no network call when constructed", async () => {
    const fetchImpl = vi.fn();
    createSpitchAdapter({ apiKey: KEY, fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("never reads a file: no fs read runs while building or calling it", async () => {
    const spies = [vi.spyOn(fs, "readFileSync"), vi.spyOn(fs, "openSync"), vi.spyOn(fs.promises, "readFile")];
    try {
      const a = spitchFromEnv({ SPITCH_API_KEY: KEY }, { fetchImpl: async () => reply(200, new Uint8Array([1])) });
      await a.speak("t", "aliyu");
      for (const s of spies) expect(s).not.toHaveBeenCalled();
    } finally { for (const s of spies) s.mockRestore(); }
  });

  it("spitchFromEnv reads only SPITCH_API_KEY from the env object", () => {
    const seen: string[] = [];
    const env = new Proxy({ SPITCH_API_KEY: KEY, GEMINI_API_KEY: "g", OTHER: "o" } as Record<string, string>, {
      get(t, p) { seen.push(String(p)); return t[p as string]; },
    });
    spitchFromEnv(env, { fetchImpl: async () => reply(200, "") });
    expect(seen).toEqual(["SPITCH_API_KEY"]);
  });

  it("a blank or whitespace-only key is refused", () => {
    expect(() => createSpitchAdapter({ apiKey: "   " })).toThrow(/SPITCH_API_KEY/);
    expect(() => spitchFromEnv({ SPITCH_API_KEY: "\n" })).toThrow(/SPITCH_API_KEY/);
  });

  it("speak accepts the interface opts (style, speakers) and ignores them without leaking them", async () => {
    const fetchImpl = vi.fn(async () => reply(200, new Uint8Array([1])));
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl });
    await a.speak("t", "aliyu", { style: "low", speakers: [{ voice: "x", text: "y" }] });
    const init = (fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1];
    expect(JSON.parse(String(init.body))).not.toHaveProperty("style");
  });
});

describe("key redaction", () => {
  const ODD = "sk-test/SECRET+123=";
  const forms = (k: string) => [k, encodeURIComponent(k), encodeURIComponent(k).toLowerCase(), encodeURI(k), `Bearer ${k}`, `Bearer ${encodeURIComponent(k)}`, Buffer.from(k).toString("base64")];
  it("hides the key in raw, URL-encoded, Bearer and base64 forms, in message, body and stack", async () => {
    for (const form of forms(ODD)) {
      const a = createSpitchAdapter({ apiKey: ODD, fetchImpl: async () => reply(403, `denied: ${form} end`) });
      const err = await a.speak("t", "aliyu").then(() => null, (e: unknown) => e as SpeechError);
      for (const bad of [ODD, encodeURIComponent(ODD), encodeURIComponent(ODD).toLowerCase(), Buffer.from(ODD).toString("base64")]) {
        expect(err!.message).not.toContain(bad);
        expect(err!.body).not.toContain(bad);
        expect(String(err!.stack)).not.toContain(bad);
      }
    }
  });
  it("a Bearer token of any value is cut, even if it is not our key", async () => {
    const a = createSpitchAdapter({ apiKey: KEY, fetchImpl: async () => reply(401, "Authorization: Bearer abc.DEF-9 rest") });
    const err = await a.speak("t", "aliyu").then(() => null, (e: unknown) => e as SpeechError);
    expect(err!.body).not.toContain("abc.DEF-9");
  });
});

describe("align reply", () => {
  const withFetch = (reply_: () => Response) => createSpitchAdapter({ apiKey: KEY, fetchImpl: async () => reply_() });
  const fails = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => e as Error);
  it("a null, array, empty or malformed reply is a SpeechError, never a bare TypeError", async () => {
    for (const body of ["null", "[]", "{}", JSON.stringify({ segments: [] }), JSON.stringify({ segments: [{ text: "a" }] }), JSON.stringify({ segments: [{ text: "a", start: "x", end: 1 }] }), JSON.stringify({ segments: [{ text: "a", start: 2, end: 1 }] }), "not json"]) {
      const err = await fails(withFetch(() => reply(200, body)).align(new Uint8Array([1]), "a"));
      expect(err, body).toBeInstanceOf(SpeechError);
    }
  });
  it("returns one entry per source token, in source spelling, when the recogniser spells differently", async () => {
    const body = JSON.stringify({ segments: [{ text: "sumbuya", start: 0, end: 1 }, { text: "rana", start: 1, end: 2 }] });
    const words = await withFetch(() => reply(200, body)).align(new Uint8Array([1]), "sumɓuya rana");
    expect(words).toEqual([{ w: "sumɓuya", t0: 0, t1: 1 }, { w: "rana", t0: 1, t1: 2 }]);
  });
  it("when the counts differ, tokens share the span in order, with no gap, overlap or reordering", async () => {
    const body = JSON.stringify({ segments: [{ text: "wata", start: 1, end: 2 }, { text: "ranace", start: 2, end: 4 }] });
    const text = "Wata rana ce.";
    const words = (await withFetch(() => reply(200, body)).align(new Uint8Array([1]), text)) as { w: string; t0: number; t1: number }[];
    expect(words.map((w) => w.w)).toEqual(tokenise(text));
    expect(words[0]!.t0).toBe(1);
    expect(words[words.length - 1]!.t1).toBe(4);
    for (let i = 1; i < words.length; i++) expect(words[i]!.t0).toBeCloseTo(words[i - 1]!.t1, 9);
    for (const w of words) expect(w.t1).toBeGreaterThan(w.t0);
  });
});

// TATSU-SI-61 (D26, D30): the Gemini 3.8 Flash TTS provider. Key from GEMINI_API_KEY only, sent in a header, never in a URL or an error.
const GKEY = ["AIza", "z".repeat(35)].join("");
const pcm = (data: number[]) => Buffer.from(data).toString("base64");
const audioReply = (mimeType = "audio/L16;rate=24000") =>
  reply(200, JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType, data: pcm([1, 0, 2, 0]) } }] } }] }));

describe("Gemini adapter", () => {
  it("posts to :generateContent with the key in x-goog-api-key, not the URL, and the Voice Design id as voice", async () => {
    const fetchImpl = vi.fn(async () => audioReply());
    const a = createGeminiAdapter({ apiKey: GKEY, fetchImpl });
    const out = await a.speak("Wata rana", "voice_qeanv3czt2hb", { style: "Warm" });
    expect(out.format).toBe("wav");
    expect(String.fromCharCode(...out.bytes.slice(0, 4))).toBe("RIFF");
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent");
    expect(url).not.toContain(GKEY);
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe(GKEY);
    const body = JSON.parse(String(init.body));
    expect(body.contents[0].parts[0]).toMatchObject({ text: "Wata rana", speechMetadata: { style: "Warm" } });
    expect(body.generationConfig.speechConfig.voiceConfig.voice).toBe("voice_qeanv3czt2hb");
  });

  it("speakers turn on multiSpeakerVoiceConfig with one voice per speaker", async () => {
    const fetchImpl = vi.fn(async () => audioReply());
    const a = createGeminiAdapter({ apiKey: GKEY, fetchImpl });
    await a.speak("", "voice_qeanv3czt2hb", { speakers: [
      { speaker: "Narrator", text: "Ya ce:", voice: "voice_qeanv3czt2hb", style: "Hushed" },
      { speaker: "Dodo", text: "Wane ne ni?", voice: "voice_bm03xb340plq", style: "Deep" },
    ] });
    const body = JSON.parse(String((fetchImpl.mock.calls[0] as unknown as [string, RequestInit])[1].body));
    expect(body.contents[0].parts.map((p: { speechMetadata: { speaker: string } }) => p.speechMetadata.speaker)).toEqual(["Narrator", "Dodo"]);
    expect(body.generationConfig.speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs).toEqual([
      { speaker: "Narrator", voiceConfig: { voice: "voice_qeanv3czt2hb" } },
      { speaker: "Dodo", voiceConfig: { voice: "voice_bm03xb340plq" } },
    ]);
  });

  it("an HTTP error or a network failure is a SpeechError that never holds the key, in any form", async () => {
    const a = createGeminiAdapter({ apiKey: GKEY, fetchImpl: async () => reply(403, `bad ${GKEY} ${encodeURIComponent(GKEY)}`) });
    const err = await a.speak("t", "v").then(() => null, (e: unknown) => e as SpeechError);
    expect(err).toBeInstanceOf(SpeechError);
    expect(err!.status).toBe(403);
    expect(err!.message).toMatch(/^Gemini 403/);
    expect(`${err!.message}${err!.body}${err!.stack}`).not.toContain(GKEY);
    const b = createGeminiAdapter({ apiKey: GKEY, fetchImpl: async () => { throw new Error(`down ?key=${GKEY}`); } });
    const e2 = await b.speak("t", "v").then(() => null, (e: unknown) => e as SpeechError);
    expect(e2).toBeInstanceOf(SpeechError);
    expect(`${e2!.message}${e2!.stack}`).not.toContain(GKEY);
  });

  it("a reply with no audio is a SpeechError, not a TypeError", async () => {
    const a = createGeminiAdapter({ apiKey: GKEY, fetchImpl: async () => reply(200, JSON.stringify({ candidates: [] })) });
    await expect(a.speak("t", "v")).rejects.toBeInstanceOf(SpeechError);
  });

  it("refuses to build without a key, naming GEMINI_API_KEY and no value; geminiFromEnv reads only that variable", () => {
    expect(() => createGeminiAdapter({ apiKey: "" })).toThrow(/GEMINI_API_KEY/);
    expect(() => geminiFromEnv({ SPITCH_API_KEY: KEY })).toThrow(/GEMINI_API_KEY/);
    expect(geminiFromEnv({ GEMINI_API_KEY: GKEY }).name).toBe("gemini");
  });

  it("makes no network call when constructed, and align is not supported (SpeechError 501)", async () => {
    const fetchImpl = vi.fn();
    const a = createGeminiAdapter({ apiKey: GKEY, fetchImpl });
    expect(fetchImpl).not.toHaveBeenCalled();
    await expect(a.align(new Uint8Array(), "a b")).rejects.toMatchObject({ status: 501 });
  });
});
