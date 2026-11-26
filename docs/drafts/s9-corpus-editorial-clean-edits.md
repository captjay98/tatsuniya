# s9-corpus-editorial: edits staged for corpus/clean (owner ruling 26 Nov 2026, Jamal Ibrahim Umar)

Staged by tatsuniya-engineer on 2026-11-26 because that lane cannot write `corpus/clean/**` (subagent-profile deny rule, SP-4).
Apply them with the tale-compiler lane, which can write `corpus/clean/**`. Every edit is `str_replace`, exact text, one match each.
The compiler syntax they use (`=token`, `word#N`, `@tidy`) is in `src/lib/compile-tale.js` and documented in `docs/interfaces.md` §1.4.
The syntax is pinned by `tests/unit/BokoEditorialSyntaxTest.ts`.
colonial1913 is not touched. The only English change is item E1.

**Status (26 Nov 2026, final pass):** W1, W7, W13, W15, W-note, L7, L-note, B5, B25, B35 and B-notes were applied by the tale-compiler lane (all 7 tales compile with `--check` 0, `verify-tales` 0 faults). E1 and E1-record are PENDING OWNER and not applied.

## corpus/clean/water-of-ladi.boko.md

W1. Beat 1. Drop the stray period of the print token "Lādi." in `ha` only. The period is in the print (proofread report row 7), and the owner ruled it removed as a TTS stumble.
- old: `1: 1 -> ∅; tātsuniar -> tatsuniyar; Lādi -> Ladi; ruan`
- new: `1: 1 -> ∅; tātsuniar -> tatsuniyar; =Lādi. -> Ladi; ruan`
- Expected `ha`: `Wanan tatsuniyar ruwan Ladi ce. Wani mahalbi ya yi gida tsakar daji. Ya haifi diansa biyu.`
- Check: the beat has only one `Lādi` token, so the exact form replaces the old core pair.

W7. Beat 7.
- old: `gīwar -> giwar; shirū -> shiru; kāra -> kara`
- new: `gīwar -> giwar; shirū -> shiru; kāra -> kara; @tidy`

W13. Beat 13.
- old: `su-ka-wuche -> suka wuce; chiki -> ciki`
- new: `su-ka-wuche -> suka wuce; chiki -> ciki; @tidy`

W15. Beat 15.
- old: `chi -> ci; nā -> na; Shirū -> Shiru`
- new: `chi -> ci; nā -> na; Shirū -> Shiru; @tidy`

W-note. The heading line (Owner ruling 26 Nov 2026 notes).
- old: `Beat 1 che -> ce applied; the stray period before it ("Ladi. ce.") is NOT removed: a change list changes the core of a word only and cannot delete punctuation (the period belongs to the token "Lādi."). NOT APPLIED for the same reason (a space before ; ! ? is a separate token the matcher cannot join): beats 7 (shiru ;), 13 (zaa ki ?, Hab !) and 15 (ki ?, Shiru !). UNSURE`
- new: `Beat 1 che -> ce applied, and the stray period of the print token "Lādi." is dropped in ha with =Lādi. -> Ladi (owner ruling: a TTS stumble; the period stays in colonial1913), so it reads "ruwan Ladi ce." Spaces before ; ! ? closed with @tidy in beats 7, 13 and 15. UNSURE`

## corpus/clean/lion-leopard.boko.md

L7. Beat 7.
- old: `7: Zāki -> Zaki; dāmisa -> damisa; wāwa -> wawa; mahaukachi -> mahaukaci`
- new: `7: Zāki -> Zaki; dāmisa -> damisa; wāwa -> wawa; mahaukachi -> mahaukaci; @tidy`

L-note.
- old: ` NOT APPLIED (cannot be expressed in a change list): beat 7 the space before "?" and the printed spaced quotes are left as printed`
- new: ` Beat 7: the space before "?" is closed with @tidy (26 Nov 2026); the printed spaced quotes are left as printed`

## corpus/clean/baby-witch-town.boko.md

B5. Beat 5.
- old: `abinchi -> abinci; daia -> ɗaya`
- new: `abinchi -> abinci; daia -> ɗaya; @tidy`

B25. Beat 25.
- old: `kōmō -> komo; che -> ce; rūa -> rua`
- new: `kōmō -> komo; che -> ce; rūa -> rua; @tidy`

B35. Beat 35. This uses the prefix-join form the other beats use (`Ta-na -> Tana`). `@tidy` then drops the dangling hyphen and closes ` !`. `=che. -> ce` drops the stray period in `ta che. ' Gā`. The plain `che -> ce` still covers the other `che` tokens of the beat.
- old: `nāma -> nama; che -> ce; tafō -> tafo; chi -> ci; kōshi -> koshi; chinye -> cinye; Gā -> Ga; nāki -> naki; chainye -> cainye`
- new: `nāma -> nama; che -> ce; =che. -> ce; Ta-na -> Tana; tafō -> tafo; chi -> ci; kōshi -> koshi; chinye -> cinye; Gā -> Ga; nāki -> naki; chainye -> cainye; @tidy`
- Note: `Ta-na-` is the print token. Its core is `Ta-na` and its trailing `-` is edge punctuation, so the core pair yields `Tana-`, and `@tidy` drops the `-`.
- Expected fragment: `... ki koshi.' Tana ham! ham! har ta kusa cinye nama. Sai ta rage, ta ce ' Ga naki auta.' ...`

B32. Beat 32 is left as printed (`da da ji zafi`).

B-notes. Replace these two lines:
- old line 1: `# NOT APPLIED (cannot be expressed; reasons): beat 32 "da da ji zafi" -> ...` (the whole line, which begins with that text)
- old line 2: `# UNSURE (hyphen, not a pronoun+TAM prefix, kept as printed): beat 8 Aka-jima, ana-kwana; beat 20 Aka-ce; beat 26 ina-ce; beat 42 Aka-yi; beat 35 Ta-na- (see above). Compounds mai-riga, mai-ciki untouched.`
- new:
  ```
  # Applied 26 Nov 2026 with the exact-token form and @tidy: beat 35 "Ta-na- ham ! ham !" -> "Tana ham! ham!" and the stray period of "ce." dropped (ta ce ' Ga naki auta.'); beats 5 and 25 space before "?" closed.
  # UNSURE (print slip? da ta): beat 32 "da da ji zafi" kept as printed (the scan reads "da da", corpus/proofread/editorial-checks-2026-11-26.md row 5); for the Hausa reader.
  # UNSURE (hyphen, not a pronoun+TAM prefix, kept as printed): beat 8 Aka-jima, ana-kwana; beat 20 Aka-ce; beat 26 ina-ce; beat 42 Aka-yi. Compounds mai-riga, mai-ciki untouched.
  ```

## corpus/clean/baby-witch-town.json (English, OCR fault)

E1. Paragraph 5, beat 18. **PENDING OWNER: NOT APPLIED.** No agent lane can write `corpus/clean/baby-witch-town.json`. The tale file and the review pack still carry `right into . the town;`.
- old: `right into . the town;`
- new: `right into the town;`
- This is an OCR fault, agent-checked. The evidence is `corpus/proofread/editorial-checks-2026-11-26.md` row 1 (scan `hausafolklorecus01rattuoft/leaf-0199.jpg`, p. 170, EN line 1).

E1-record. Append this to the `changes` array, in the existing `{ lang, page, note, confidence }` format:
```json
{ "lang": "en", "page": "EN p. 170", "note": "agent-checked 2026-11-26 (agent-vision), not reviewed: OCR fault 'right into . the town;' -> 'right into the town;'; the scan (hausafolklorecus01rattuoft/leaf-0199.jpg, EN line 1) has only a speck between 'into' and 'the', no printed stop. Evidence: corpus/proofread/editorial-checks-2026-11-26.md row 1", "confidence": "certain" }
```

## After applying
Run these, in order:
1. `node scripts/compile-tales.mjs --tale <slug>` for water-of-ladi, lion-leopard and baby-witch-town.
2. The derived generators.
3. The rest of the s9 batch steps 6-10 (review packs, board, gates, stale-audio list, devlog, commit).
