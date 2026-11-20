# Narration cost estimate: Spitch, seven launch tales (D22)

Written 18 Nov 2026. Estimate only; no live Spitch call was made for it. Check the live price on the dashboard before topping up. Everything below is labelled measured, read, derived or assumed; nothing here is a bill.

## What is measured, read, derived or assumed

| Item | Value | Status |
|---|---|---|
| Speech generation price | $0.084 per minute ($0.0014 per second) | **Read** on spitch.app/pricing (page strings, 18 Nov 2026). Also the constant `USD_PER_SECOND` in `scripts/narrate.mjs`. Not re-read since. |
| A second listed rate, $0.0252 per minute | believed to be transcription | **Unverified.** Used only for the optional alignment line below. |
| Pace of the chosen voices | about 3.7 words per second (`aliyu`: 31 words in 8.31 s) and about 16.7 characters per second, at speed 1.0 | **Measured**, on one sample line of one voice. Other voices, tales and registers will differ. `CHARS_PER_SECOND` in `scripts/narrate.mjs` was 12 (an assumption) and is now 16.7. |
| Output size | about 19 KB per second (the API's default Ogg Opus) | **Measured**. The shipped pack is re-encoded to about 28 kbps (D17), about 3.5 KB per second. |
| Hausa words per tale | table below | **Read** from `hausa_words` in `corpus/candidates.json`. |
| Hausa characters per tale | table below | **Derived** from the candidate files in `corpus/candidates/` (see "How the characters were counted"). Not a count of any compiled tale, because none exists yet except the `auta-dodo` mock. |
| Plan minutes (10+6+7+14+17+3+2 = 59) | 59 | The plan's reading time per tale in `candidates.json`. An outer ceiling, not a speech measurement. |
| Slow pacing factors (speed 0.9, dramatic pauses, 45-minute ceiling) | below | **Assumed.** |
| Three full-pass equivalents for retakes | below | **Assumed.** |
| Trailer and voice samples, about $0.50 | below | **Assumed.** |

## Per tale

Seconds at speed 1.0 are computed two ways. By words: words / 3.7. By characters: characters / 16.7. They differ because the measured sample line has about 4.5 characters per word and the tales average about 4.8, so the character figure is the higher and safer one, and it is the one `narrate.mjs --dry-run` prints.

| # | Tale | Hausa words | Hausa characters | Seconds by words | Seconds by characters | Dollars by characters |
|---|---|---|---|---|---|---|
| 1 | `auta-dodo` | 409 | 1,972 (the `--dry-run` on the mock prints 1,977) | 111 | 118 (121 printed) | $0.17 |
| 2 | `gizo-greedy-birds` | 281 | 1,360 | 76 | 81 | $0.11 |
| 3 | `lion-leopard` | 182 | 946 | 49 | 57 | $0.08 |
| 4 | `dodo-magic-door` | 390 | 1,844 | 105 | 110 | $0.15 |
| 5 | `water-of-ladi` | 558 | 2,724 | 151 | 163 | $0.23 |
| 6 | `cheated-death` | 1,255 | 6,066 | 339 | 363 | $0.51 |
| 7 | `baby-witch-town` | 1,380 | 6,769 | 373 | 405 | $0.57 |
| | **Seven launch tales** | **4,455** | **21,681** | **1,204 (20.1 min)** | **1,298 (21.6 min)** | **$1.82** |
| 8 | `goat-hyena` (stretch) | 401 | 1,906 | 108 | 114 | $0.16 |
| 9 | `gizo-hyena-cubs` (stretch) | 318 | 1,555 | 86 | 93 | $0.13 |
| 10 | `gizo-lion` (stretch) | 835 | 4,013 | 226 | 240 | $0.34 |
| | **Three stretch tales** | **1,554** | **7,474** | **420 (7.0 min)** | **447 (7.5 min)** | **$0.63** |

Dollars by words for the seven: 1,204 s x $0.0014 = $1.69.

### How the characters were counted

For each tale, the "Hausa" section of `corpus/candidates/<slug>.md` was taken, lines that are mostly not Latin letters (Ajami leaves, page furniture) were dropped, a leading line number was removed and whitespace was collapsed. For the four Rattray tales the result still contains a few OCR words, so it was scaled by `hausa_words` divided by the extracted word count (for example `baby-witch-town`: 1,380 / 1,468). The Tremearne tales needed no scaling: the extracted word count equals `hausa_words`. The one check available is `auta-dodo`: 1,972 characters from the candidate file against 1,977 in the compiled-style mock that `--dry-run` reads (a difference of 0.3 percent). The Rattray figures carry more doubt, perhaps 3 to 5 percent. Modern Boko respelling and any beat-splitting changes will move every figure a little; compiled tales will replace these numbers.

## One pass and the project total

One pass is every beat of all seven tales generated once.

| One pass over the seven tales | Minutes | Dollars | Status |
|---|---|---|---|
| Speed 1.0, by words | about 20 | about $1.70 | derived |
| Speed 1.0, by characters | about 22 | about $1.80 | derived |
| Speed 0.9 | about 22 to 24 | about $1.90 to $2.00 | assumed factor |
| Slow dramatic pacing plus pauses | about 26 to 28 | about $2.20 to $2.40 | assumed factor |
| Very slow ceiling | 45 | about $3.80 | assumed |
| The plan's 59 minutes (outer ceiling) | 59 | about $4.95 | read from the plan |

| Line | Dollars | Status |
|---|---|---|
| 3 full-pass equivalents (retakes and corrections; the hash cache makes an unchanged beat free), at $1.70 to $2.40 a pass | $5.10 to $7.20 | assumed number of passes |
| Optional word-timing alignment through transcription, about 20 minutes a pass at $0.0252 per minute (about $0.50 a pass), 3 passes | about $1.50 | unverified rate |
| Trailer and voice samples | about $0.50 | assumed |
| **Expected total** | **about $7 to $10** | |
| Safe top-up | **$15** | covers three passes at the plan's 59-minute ceiling ($14.85) with nothing else, or the expected total with room for error |

Stretch tales add about $0.6 a pass at speed 1.0, about $0.8 to $0.9 with slow pacing, and about $2 over three passes.

What would make this wrong: a voice that speaks slower than the one sample (the ceiling rows cover that), a rate change on the pricing page, more retakes than three (each extra pass is about $2), and a second voice used for character lines (still the same price per second, so no change in kind).

## Re-measure

Today the dry run can price only a tale that has a tale JSON; only `auta-dodo` has one (the mock). Running it for another slug prints `no tale JSON found`. As each tale is compiled, run it and replace its row above.

```
node scripts/narrate.mjs --tale <slug> --dry-run --include-unreviewed
```

For a tale it prints one header line: whether it is a launch tale ("launch tale n of 7") or a "STRETCH tale", the number of eligible beats, the characters, the estimated seconds (characters / 16.7, rounded up per call), the dollars at $0.0014 per second, the label and the provider, then one line per beat with its cache key and character count. It does not print a word count and there is no `--estimate` flag; none is needed. It makes no network call.

After the first real run, divide each beat's real duration into its characters and put the result into `CHARS_PER_SECOND` in `scripts/narrate.mjs`; the test `scripts/tests/catalogue.test.mjs` pins the current value and must be changed in the same step. The real cost is on the Spitch dashboard; record the first measured pass in `docs/narration/` and replace the "assumed" rows above.
