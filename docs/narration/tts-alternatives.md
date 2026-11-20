# Hausa TTS: alternatives to Spitch

Research date and "accessed" date for every link below: 18 Nov 2026. Read-only research: nothing was installed, downloaded or generated. Every number is labelled **[doc]** (read on the vendor/model page), **[claim]** (vendor or author statement, not measured by us), **[secondary]** (third-party site quoting a price) or **[unverified]** (could not be read; do not rely on it).

## 1. Answer in one paragraph

Keep Spitch as the primary voice. Nothing I could find is shown to be as good as Spitch for Hausa, and nothing I found has an independent Hausa listening test that compares it with Spitch. The only open Hausa models with any published human rating are weak: the Hausa YourTTS model from CLEAR Global scores 2.93/5 naturalness and 2.52/5 pronunciation (the authors' own small test) [doc]. The best-known local model, Meta MMS-TTS Hausa, is CC-BY-NC 4.0, so it cannot ship in a commercial-style product, and the Murya and Soro-TTS Hausa models built on the same Google WAXAL data are also non-commercial. Commercial APIs that list Hausa are ElevenLabs (Eleven v3 and v4, `ha`) and, by claim only, Google Gemini TTS (132 languages; Hausa not confirmed on a page I could read). Everything else on the list (Kokoro, Chatterbox, Piper stock voices, OpenAI, Polly, Azure) either lacks Hausa or I could not confirm it. The cost of a full Hausa pass is tiny whoever you pick (about $0.35 to $4.50), so the real constraints are quality and licence, not money. Use ElevenLabs as the paid fallback only after a blind listening test on one paragraph; use Murya or MMS locally for draft timing and pipeline tests only, never shipped.

## 2. Comparison table

Plan size used for costs: 4,455 words, 20-26 min of speech. Character estimate: about 26,700 chars (4,455 words x ~6 chars incl. spaces; **my assumption**, not measured on the real transcripts). "Full pass" = the whole text once in one voice. Two voices on every tale doubles it; one voice per tale does not.

| Option | Truly Hausa? | Quality for Hausa | Price (published) | Cost, one full pass | Licence to ship output in app / offline PWA | Voices, controls, limits |
|---|---|---|---|---|---|---|
| **Spitch** (current) | Yes, Hausa is a headline language [doc] | Best known to the owner; no independent test found | $0.084/min (owner's figure; pricing page not readable) | 20-26 min = $1.68-$2.18 | **Unknown**: terms not readable (see section 5) | Hausa voices amina, hasan, zainab, aliyu; `speed` option [doc, jambonz]; every voice can speak every language [doc, jambonz] |
| **ElevenLabs** Eleven v3 / v4 | Listed: `ha` on v3 (70+ langs) and v4 (90+ langs) [doc] | Unverified for Hausa; vendor claims only | $0.08 per 1k chars for v4/v3/Multilingual v2 [secondary]; $0.04 for Flash/Turbo (Hausa not listed for those) | ~26.7k chars = ~$2.14 per voice; ~$4.30 for two voices | Paid plan gives commercial use; free plan does not [secondary: terms.law, hackceleration] | Audio tags for pace and tone (v4 doc); IVC/PVC cloning; many library voices |
| **Google Gemini TTS** (`gemini-3.8-flash-tts`) | Claim: "132 languages" with regional accents [doc]; Hausa not shown in text I could read | Unverified | $0.50/M text tokens, $9.00/M audio tokens, 25 tokens/s = ~$0.0135/min [secondary: eesel, mxchat; litellm] | 26 min = ~$0.35 | Google terms not read: unverified | 30 prebuilt voices, style prompts, inline tags like `<short pause>`; input limit 8,192 tokens [doc] |
| **Google Cloud TTS** (Standard/Chirp 3 HD) | Hausa not confirmed. A 2021 forum answer says Google Translate/Android had no Hausa TTS [weak, Quora]; no current list read | n/a | $4/M chars Standard [secondary: aiaudiocosts] | n/a | n/a | SSML supported on classic voices |
| **Azure Speech** | Not confirmed (page returned no "Hausa" match) | n/a | n/a | n/a | n/a | SSML |
| **OpenAI TTS** | Not confirmed; page redirected and could not be read | n/a | n/a | n/a | n/a | n/a |
| **Amazon Polly** | Not confirmed; not read | n/a | $4/M chars Standard [secondary] | n/a | n/a | SSML |
| **Meta MMS-TTS** `facebook/mms-tts-hau` | **Yes**, a real Hausa VITS model [doc] | Intelligible, flat prosody (see section 4); no Hausa MOS found | Free | $0 | **CC-BY-NC 4.0**, non-commercial [doc] | One voice per checkpoint, no SSML, no style; non-deterministic, set a seed [doc] |
| **Soro-TTS Hausa** `Shinzmann/soro-tts-hau` | Yes (MMS fine-tune on WAXAL) | CER 24.51% on 20 clips, ASR-based proxy [doc, author]; 0.0% diacritics in training text | Free | $0 | CC-BY-NC 4.0, "research only" [doc] | ~83M params, 16 kHz, one voice |
| **Murya** `adab-tech/murya-piper-hausa-tts` | Yes (Piper/VITS fine-tuned on WAXAL) | MOS study still collecting; no score published [doc] | Free for non-commercial; commercial licence by email hi@murya.ng | $0 non-commercial | **CC-BY-NC-SA 4.0** weights [doc] | 8 speakers (4 m, 4 f), ONNX, CPU, 22.05 kHz; Standard Kano Hausa [doc] |
| **CLEAR Global TWB-Voice-Hausa-TTS-1.0** | Yes (YourTTS) | Naturalness 2.93/5, pronunciation 2.52/5 on 30 sentences [doc, authors' own test] | Free | $0 | **CC-BY-NC**; commercial licence via tech@clearglobal.org [doc] | 3 speakers (1 f, 2 m), 24 kHz, input must be lowercase |
| **YarnGPT / YarnGPT-local** | Yes in claim (hausa_female1/2, hausa_male1/2) [doc] | Card admits mispronunciations, no intonation, sometimes too fast [doc] | Open weights; hosted product at yarngpt.ai/yarngpt.co (pricing not read) | n/a | Model licence **not seen** on the pages read: unverified | ~360M SmolLM2 + WavTokenizer; bought by Bluechip Technologies June 2026 [secondary: Nairametrics] |
| **WazobiaVoice** (Chatterbox fine-tune) | Yes (`ha`) | Author says "performs strongly" for Hausa [claim]; no measurement | Free for research | $0 | **Custom Axiveri Research Licence, non-commercial**; commercial licence by email [doc] | ~2B params, 13 personas across 5 languages, cloning, `exaggeration`/`cfg_weight` knobs |
| **ORPHEOUSHAUSA3** (Orpheus fine-tune) | Yes in claim | "Qualitatively evaluated", no numbers [claim] | Free | $0 | Card says Apache-2.0 but also "follows the base licence"; training data licence not checked: unverified | 3B Llama-class, needs conversion for Mac (see section 3) |
| **Hypa Orpheus** `okezieowen/hypaai_orpheus` | Yes (Hausa among Igbo/Yoruba/Hausa) | Author claims "state-of-the-art" for African TTS [claim] | Free | $0 | Licence not seen: unverified | Female voices named Eniola, Moyo, Lovelyn, Precious |
| **Chatterbox Multilingual (stock)** | **No Hausa.** Swahili yes, Hausa not in list [doc] | Would read Latin script with a foreign accent | MIT, free | $0 | MIT [doc] | Resemble stopped selling it Aug 2026; open source remains [doc] |
| **Kokoro-82M** | No Hausa (not verified in this run; no Hausa voice on its MLX page) | Would be English accent | Apache-2.0 per common knowledge: unverified here | $0 | unverified | 54 presets [doc] |
| **Piper stock voices, F5-TTS, Dia, Higgs, Sesame** | Not checked; no Hausa checkpoint found | n/a | n/a | n/a | n/a | Treat as no Hausa |
| **Nigerian startups besides Spitch** | Orinode (ASR and TTS for Hausa, Yoruba, Igbo, Pidgin) [claim, orinode.ai]; Indigenius AI (formerly CDIAL) [Wikipedia]; Intron (voice models for healthcare) [secondary]; YarnGPT/Bluechip | No Hausa TTS samples or prices read | Not read | n/a | n/a | Contact for commercial terms |

## 3. Local candidates on the M4 Pro (24 GB, 16 GB free)

I could not measure anything, so all speeds below are **estimates from architecture, labelled as such**. No model was downloaded.

| Model | Size on disk | How to run on Apple Silicon | Speed (estimate, unmeasured) | Licence of weights / of output |
|---|---|---|---|---|
| `facebook/mms-tts-hau` (VITS, one checkpoint) | A few hundred MB at most (Soro-TTS, a fine-tune of it, is ~83M params [doc], so about 330 MB in fp32: my arithmetic) | `pip install transformers torch scipy` with `uv`; PyTorch CPU (or MPS). Code on the model card [doc] | Far faster than real time on an M4 Pro (VITS at this size). Estimate only | Weights CC-BY-NC 4.0 [doc]. A licence on weights does not clearly say what applies to audio output; take legal advice before shipping. Non-commercial hackathon use may be arguable; my judgement, not legal advice |
| `adab-tech/murya-piper-hausa-tts` (Piper/VITS ONNX, 8 speakers) | Not stated; ONNX VITS, expect tens of MB (estimate) | `onnxruntime` on CPU, or Piper; the card says it also runs in the browser via WASM [doc] | Card claims under 110 ms to first audio in the browser [claim] | CC-BY-NC-SA 4.0 weights. Share-alike: shipping its audio could pull in SA obligations, unclear |
| `CLEAR-Global/TWB-Voice-Hausa-TTS-1.0` (YourTTS, Coqui) | Not stated | `pip install coqui-tts torch` per card [doc]; CPU/MPS | Faster than real time (estimate) | CC-BY-NC; commercial licence by email [doc] |
| `Shinzmann/soro-tts-hau` | ~83M params [doc] | `transformers` VitsModel, as MMS | Faster than real time (estimate) | CC-BY-NC 4.0, "research only" [doc] |
| YarnGPT-local / YarnGPT2 | ~360M LM + WavTokenizer; no size stated | PyTorch with `outetts`, `uroman`; written for Colab/CUDA, Mac port untested | Autoregressive, probably slower than real time on CPU/MPS (estimate) | Licence not seen: unverified |
| ORPHEOUSHAUSA3 / Hypa Orpheus (Orpheus 3B, Llama-class) | A comparable Orpheus-family 3B MLX port is ~6.6 GB in bf16 [doc: mlx-community/svara-tts-v1]; these two would be similar (my inference), so they fit in 16 GB | The official Orpheus package needs CUDA and vLLM and does not run natively on Apple Silicon [secondary: codersera]. `mlx-audio` is the likely route, but I did not confirm it supports these exact Hausa checkpoints. Would need MLX conversion | Autoregressive 3B: likely near or below real time (estimate) | ORPHEOUSHAUSA3 says Apache-2.0 plus "follow base licence"; data licence unchecked. Hypa: not seen |
| WazobiaVoice (~2B) | Not stated; ~2B params | Chatterbox needs PyTorch; Mac fork not verified | Estimate: slower than real time | Non-commercial custom licence [doc] |

Install shape if you do try MMS locally (do not run during this task): `uv venv && uv pip install transformers torch scipy`, then the model-card snippet [doc], seed fixed, one sentence at a time, then `ffmpeg` to Opus.

Takeaway: the models that run easily on your Mac (VITS family) are the ones with non-commercial licences. The models with permissive licences (Orpheus fine-tunes) are heavy, unmeasured, and have no evidence of Hausa quality.

## 4. Honest quality ranking for Hausa

Evidence is thin. I found no independent head-to-head listening test of Spitch vs anything for Hausa.

1. **Spitch**: a dedicated Hausa product with named Hausa voices [doc]. Its own claims are not independent evidence. Keep it, but the owner should still do the listening review that Tatsuniya already requires.
2. **ElevenLabs v3/v4 (ha)**: Hausa is on the supported list [doc], but "supported" is a vendor claim. Whether it handles hooked letters (ɓ ɗ ƙ ƴ) and stress is unverified and must be tested with your own transcript.
3. **Gemini 3.8 Flash TTS**: claims 132 languages with minority dialects [doc]. Hausa is not named on the page I read, so it is unverified.
4. **Hausa VITS family (MMS, Soro, Murya, CLEAR-Global)**: really Hausa, locally runnable, intelligible, but the only human ratings are poor: 2.52/5 pronunciation and 2.93/5 naturalness for CLEAR-Global [doc, small authors' test]; Soro's 24.51% CER by ASR on 20 clips measures intelligibility only [doc]. Murya's MOS is still being collected [doc].
5. **Orpheus/Chatterbox-based Hausa fine-tunes (Hypa, ORPHEOUSHAUSA3, WazobiaVoice)**: claims of "strong" or "state-of-the-art", no measurements. Related evidence: an ACL 2026 AfricanNLP study on Yoruba found only MMS and YarnGPT among four systems intelligible [doc, aclanthology.org/2026.africanlp-main.23], and Wazobia's own card says token-autoregressive models struggle with tone [doc]. Yoruba is the more tonal case, so this is only a warning, not a Hausa result.
6. **Stock multilingual models (Chatterbox, Kokoro, etc.)**: no Hausa. They would read Latin script with the wrong sounds. Do not use.

Hausa-specific traps for every option: tone and vowel length are not written in standard orthography, so any model must guess them; hooked letters must be passed as real Unicode (CLEAR-Global's model needs lowercase input and lists ɓ ɗ ƙ ƴ in its character set [doc]; Soro-TTS trained on text where 0.0% of words had diacritics [doc]); stress comes from the model's data. Plainly: **no local model I could verify is as good as Spitch for Hausa, and I could not prove that any is worse either.** The only fair test is blind listening to the same paragraph.

## 5. Spitch: cheaper options, terms, and what I could not read

- Pages read: `https://spitch.app/`, `https://spitch.app/terms`, `https://spitch.app/docs` (all 18 Nov 2026) returned only a title and one marketing sentence because the site is client-rendered. `https://docs.spitch.app/` and `/llms.txt` redirect to `spitch.app/docs`, which was blank too. I did not try to pull the JS bundle (it was outside what the fetch tool could do in this run).
- **Not found**: credit packs, volume tiers, free tier, hackathon or startup credits, sponsorship contact, and any clause about who owns the output. **Unverified.** The $0.084/min and balance 0 come from the owner.
- What I could confirm from other pages: Hausa voices amina (default), hasan, zainab, aliyu; a `speed` option; every voice can speak every language [doc, https://docs.jambonz.org/guides/features/tts-vendor-settings/spitch]. Spitch supports TTS and STT for Yoruba, Hausa, Igbo, English and Amharic [secondary, connectingafrica.com, Cencori integration]. The founder says every generated audio file is cryptographically signed for provenance [claim, secondary: edgex.exchange]. Do not confuse spitch.app with spitch.ai, which is a different company.
- Recommended action (owner, not an agent): email Spitch support with three questions: (1) licence to ship generated audio in an offline PWA pack, with and without attribution; (2) any hackathon/startup credit or discount; (3) whether the provenance signature must be kept in the file (re-encoding to Opus may strip it).

## 6. Recommendation

- **Primary: Spitch.** Cheapest credible Hausa-native option at one full pass of about $1.68-$2.18 (single voice, 20-26 min). Top up a few dollars and run the full pass with the two voices once the text is final.
- **Fallback: ElevenLabs v3 or v4 (`ha`)**, only after a blind test on one 30-second paragraph against Spitch. Cost about $2.14 per voice for a full pass at the $0.08/1k [secondary] rate, plus a paid plan (Starter was reported as $6/month with commercial rights [secondary]). If Hausa pronunciation is poor, drop it.
- **Optional second fallback: Gemini 3.8 Flash TTS** at about $0.35 per pass, only if a test shows Hausa is really supported. Check pricing, which the sources above say holds "through 31 December 2026" [secondary].
- **Local models: drafts and tests only.** Use MMS or Murya to check timing, chapter lengths and the Opus pipeline with no credit spend. Do not ship their audio: the weights are CC-BY-NC or CC-BY-NC-SA, and the Tatsuniya audio-label hook (patch 5-7) forbids labelling Spitch audio as anything else. Any draft audio must stay out of the shipped pack and be labelled as a draft.
- **Cost per full pass** (one voice, one pass, using the figures above): Spitch $1.68-$2.18; ElevenLabs about $2.14; Gemini about $0.35; local $0. Trailer is a few extra seconds. Re-takes matter more than the base price, so budget 2-3x.
- **If a shipping local model is ever wanted**: write to Murya (hi@murya.ng) or CLEAR Global (tech@clearglobal.org), who both offer commercial licences by email [doc]. That is the cleanest legal route for a local Hausa voice, but quality is still unproven.

## 7. Sources (all accessed 18 Nov 2026)

- MMS-TTS Hausa model card and licence: https://huggingface.co/facebook/mms-tts-hau
- Soro-TTS Hausa: https://huggingface.co/Shinzmann/soro-tts-hau
- Murya Piper Hausa: https://huggingface.co/adab-tech/murya-piper-hausa-tts
- CLEAR Global Hausa YourTTS: https://huggingface.co/CLEAR-Global/TWB-Voice-Hausa-TTS-1.0
- WazobiaVoice: https://huggingface.co/Axiveri/WazobiaVoice
- ORPHEOUSHAUSA3: https://huggingface.co/EYEDOL/ORPHEOUSHAUSA3/blob/main/README.md
- Hypa Orpheus: https://huggingface.co/okezieowen/hypaai_orpheus
- YarnGPT2: https://huggingface.co/ghananlpcommunity/YarnGPT2 ; YarnGPT-local: https://huggingface.co/zeustek/Wayo_GPT ; acquisition: https://nairametrics.com/2026/06/12/bluechip-technologies-acquires-yarngpt-nigerian-text-to-speech-ai-built-for-local-languages/
- WAXAL corpus (CC-BY-4.0): https://research.google/blog/waxal-a-large-scale-open-resource-for-african-language-speech-technology/ ; https://huggingface.co/papers/2602.02734
- ElevenLabs languages: https://elevenlabs.io/docs/help-center/other/what-languages-do-you-support ; v4: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4 ; price (secondary): https://modelslab.com/elevenlabs-api-pricing ; commercial terms (secondary): https://terms.law/ai-output-rights/elevenlabs/ , https://hackceleration.com/labs/elevenlabs-pricing
- Gemini 3.8 Flash TTS: https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/3-8-flash-tts ; price (secondary): https://www.eesel.ai/blog/gemini-3-8-flash-tts-pricing , https://mxchat.ai/gemini-tts-pricing-tokens-per-second/
- Chatterbox: https://www.resemble.ai/resources/chatterbox-multilingual-v3-tts-with-embedded-watermarking-for-25-languages ; language list https://huggingface.co/hootan09/ChatterBox
- Kokoro MLX: https://github.com/Blaizzy/mlx-audio/blob/main/docs/models/tts/kokoro.md ; mlx-audio: https://github.com/Blaizzy/mlx-audio ; Orpheus on Mac: https://codersera.com/blog/install-and-run-orpheus-3b-tts-on-macos-a-complete-guide/ ; Orpheus-family MLX size: https://huggingface.co/mlx-community/svara-tts-v1
- Yoruba TTS evaluation: https://aclanthology.org/2026.africanlp-main.23.pdf
- Price landscape for Hausa TTS: https://dev.to/chandradot99/the-language-tax-what-text-to-speech-costs-once-you-leave-english-5dbj ; https://aiaudiocosts.fyi/
- Spitch voices: https://docs.jambonz.org/guides/features/tts-vendor-settings/spitch ; coverage: https://www.connectingafrica.com/ai/cencori-spitch-build-speech-ai-models-for-african-languages ; https://pro.edgex.exchange/en-US/news/article/spitch-voice-ai-african-languages ; https://technext24.com/interview/spitch-lagos-ai-voice-startup-africa/ (page unreadable)
- Other Nigerian firms: https://orinode.ai/ ; https://en.wikipedia.org/wiki/Indigenius_AI

## 8. What I could not do

Could not read Spitch terms, pricing or docs (client-rendered); could not confirm Hausa on Google Cloud TTS, Azure, OpenAI or Polly (the pages either returned nothing for "Hausa" or redirected); did not read the YarnGPT, Orpheus, Kokoro, Hypa licences; did not measure speed, size or quality of any model; did not search Piper, F5-TTS, Dia, Higgs, Sesame individually. Prices from third-party sites may be stale. Legal questions about NC weights and generated output need a lawyer.
