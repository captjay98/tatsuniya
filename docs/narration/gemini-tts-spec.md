# Gemini 3.8 Flash TTS — Verified Spec & Tonation Reference

Verified live against `generativelanguage.googleapis.com/v1beta` on 19 Nov 2026 during the *Auta da Dodo* Hausa listening bench.

## 1. Model, Auth & Endpoints
- **Model:** `models/gemini-3.8-flash-tts`
- **API key:** `process.env.GEMINI_API_KEY` (environment only; never read `.env` in agent code, never print or include in `SpeechError`).
- **Single request:** `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent?key=${GEMINI_API_KEY}`
- **Catalog batch:** `batchGenerateContent` (50% lower audio output token cost: `$4.50` vs `$9.00` per 1M audio output tokens).

## 2. Locked-In Voice Design IDs (Stored on Project)
Created via `POST /v1beta/voices` (`store: true`, `type: "prompted"`, valid 1 year from last use):
- **Primary Narrator (Male Storyteller Kano):** `voice_qeanv3czt2hb`
- **Option 2 Narrator (Female Elder / Auntie):** `voice_zv4j2l3z45uf`
- **Scary Monster / Dodo (Multi-Speaker Dialogue):** `voice_bm03xb340plq`

*(Important: In `speechConfig.voiceConfig`, pass `"voice": "<voice_id>"` — **not** `prebuiltVoiceConfig.voiceName`.)*

## 3. Exact Single-Speaker Payload (Narration Beat)
Send **verbatim NFC-normalized modern Boko `beats[].ha`** (preserving `ɓ`, `ɗ`, `ƙ`, `ƴ`) in `text`, and put all acting/intonation/accent guidance in `speechMetadata.style`:

```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "<verbatim NFC beats[].ha>",
          "speechMetadata": {
            "style": "Warm, expressive Northern Nigerian Hausa fireside storytelling, unhurried pace, clear glottalized consonants (ɓ, ɗ, ƙ)."
          }
        }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["AUDIO"],
    "speechConfig": {
      "voiceConfig": {
        "voice": "voice_qeanv3czt2hb"
      }
    }
  }
}
```

## 4. Scene-Aware Tonation (`speechMetadata.style` Presets)
Match `speechMetadata.style` to the beat's role and fright-engine intensity while keeping the exact same Voice ID:
- **Opening / setup (low dread):** `"Warm, unhurried Northern Nigerian Hausa fireside storytelling, gentle mystery, clear glottalized consonants (ɓ, ɗ, ƙ)."`
- **Rising tension (dread 2–3):** `"Hushed, suspenseful Northern Nigerian Hausa storytelling, deliberate pacing, clear glottalized consonants (ɓ, ɗ, ƙ)."`
- **Climax / peak (`score >= 4`):** `"Tense, dramatic, low-voiced Northern Nigerian Hausa storytelling with sharp suspenseful pauses, clear glottalized consonants (ɓ, ɗ, ƙ)."`
- **Closing / `hikima`:** `"Calm, reflective, gentle Northern Nigerian Hausa storytelling resolution, clear glottalized consonants (ɓ, ɗ, ƙ)."`

Inline vocal cues supported inside `text`: `<short pause>`, `<sigh>`, `<laugh>`.

## 5. Multi-Speaker Scary Dialogue Payload (e.g. Narrator + Dodo)
When a beat contains monster/villain dialogue, split into `parts[]` with `speechMetadata.speaker` + `speechMetadata.style` and configure `multiSpeakerVoiceConfig`:

```json
{
  "contents": [
    {
      "role": "user",
      "parts": [
        {
          "text": "Ya ce:",
          "speechMetadata": {
            "speaker": "Narrator",
            "style": "Tense, hushed Northern Nigerian Hausa fireside storytelling, clear glottalized consonants (ɓ, ɗ, ƙ)."
          }
        },
        {
          "text": "<short pause> Wane ne ni?",
          "speechMetadata": {
            "speaker": "Dodo",
            "style": "Deep, gravelly, terrifying monster growl, slow and chilling, echoing menace."
          }
        }
      ]
    }
  ],
  "generationConfig": {
    "responseModalities": ["AUDIO"],
    "speechConfig": {
      "multiSpeakerVoiceConfig": {
        "speakerVoiceConfigs": [
          { "speaker": "Narrator", "voiceConfig": { "voice": "voice_qeanv3czt2hb" } },
          { "speaker": "Dodo", "voiceConfig": { "voice": "voice_bm03xb340plq" } }
        ]
      }
    }
  }
}
```

## 6. Decoding Response Audio & Opus Encoding
1. Read `candidates[0].content.parts[0].inlineData`:
   - `raw = Buffer.from(inlineData.data, "base64")`
   - `mime = inlineData.mimeType` (e.g. `audio/wav` or `audio/L16;rate=24000`).
2. If `mime` includes `"wav"`, write `raw` as `.wav`; otherwise wrap `raw` (little-endian signed 16-bit mono PCM at `rate`, default `24000` Hz) with a 44-byte RIFF/WAV header.
3. Transcode to shipping Opus (`<= 100 KB` per beat):
   ```sh
   ffmpeg -y -i in.wav -ac 1 -ar 24000 -c:a libopus -b:a 28k public/audio/<slug>/<nn>.synthetic.opus
   ```
4. Never commit raw `.wav` masters (`.kiroignore` / `.gitignore`).
