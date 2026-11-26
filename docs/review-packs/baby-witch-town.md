# Review pack: baby-witch-town (Hausa native reader)

Agent-prepared. Not reviewed. Nothing below has been looked at by a Hausa reader.

- Tale id: `baby-witch-town`
- Collection and number: Rattray, *Hausa Folk-Lore, Customs, Proverbs, Etc.* (1913), vol. 1, story 8 (`public/data/tales/baby-witch-town.json`, `source.story`). Teller: Malam Shaihu. EN pp. 162-184 · HA pp. 162-184. One paragraph per printed page; beats 1, 5, 10 (and others) begin or end at the print's own page foot, mid-sentence.
- Pack rebuilt by hand: 2026-11-26 (from `date`), after the owner-ruled modernization of 26 Nov 2026 (Jamal Ibrahim Umar).
- Built against `review.haSha256`: `861500913ad603af9fe193f93a77396d3aa51793dfa154f422f35a1f8d66395d` (copied from the tale file; not recomputed or set by hand).
- Status in the tale file: `retelling-draft`, `needsNativeReview: true`, `review.by: null`, `review.date: null`.
- Print transcript: agent-checked against the scan (agent-vision), not human-proofread. `colonial1913` is unchanged by the modernization.
- Narrator credit in the file: "Synthetic voice (AI)"; the audio manifest says synthetic voice (Gemini). Reader label until signed: "Modern Boko draft".
- Content notes the reader shows before the tale: killing, beating, eating people, death (from the tale's own flags). The violence is told in words, darkness and sound only; no plate, silhouette, clip or hotspot draws it.

How to fill this in: write `ok`, `fix: <spelling only>` or `unsure` in the verdict cell. A fix that asks for a different word is a content decision for the owner and is not applied as a spelling fix.

The fright patch and the sound cue sheet that earlier versions of this pack carried are not review material for a Hausa reader and are not repeated; they are in git history (`git show HEAD:docs/review-packs/baby-witch-town.md`).

## What changed on 26 Nov 2026 (owner ruling)

The owner ruled that the mechanical 1913 orthography is modernized in `ha`: the ch -> c set (che -> ce, chi -> ci, abinchi -> abinci, chikin -> cikin, kunche -> kunce, itāche -> itace), verb-prefix hyphens joined (su-ka-tafi -> suka tafi, su-na-kūka -> suna kuka, shi-na-wāsa -> shina wasa, ki-na-sō -> kina so), the listed spellings (tātsūnīar -> tatsuniyar, tsōfūa -> tsohuwa, kūa -> kuwa), macrons dropped in `ha` (kept in the print) and footnote markers 1 to 32 deleted from `ha` (kept in the print). Punctuation and typo fixes on the same ruling:
- Beats 5 and 25: the space before `?` is closed (`@tidy`). The print's spaced quotation marks stay as printed.
- Beat 35: `Ta-na- ham ! ham !` -> `Tana ham! ham!` (the prefix joined, the dangling hyphen dropped, the space before `!` closed with `@tidy`), and the stray period of the print token `che.` is dropped in `ha` (`=che. -> ce`), so it reads `ta ce ' Ga naki auta.'`. The period stays in `colonial1913`.
- Beats 30 and 31: `hannu(n)ki -> hannunki` and `uw(a)nta -> uwanta` (the print's bracketed letters).
- Beat 32: `da da ji zafi` is left as printed (see UNSURE below).

## UNSURE: print slips left for the Hausa reader

- Beat 32, `da da ji zafi`. The scan reads `da da`, two separate words, with no `ta` (corpus/proofread/editorial-checks-2026-11-26.md row 5, scan `hausafolklorecus01rattuoft/leaf-0205.jpg`, p. 176, last Hausa line). The English beneath it is "when she felt the heat", so the word is probably a printer's slip for `da ta`, but that is a reading question for the Hausa reader, not an OCR fault. It stays `da da` in both `colonial1913` and `ha`. Verdict wanted: `ok` (keep `da da`) or `fix: da ta`. A `da ta` fix changes a word, so it is a content decision for the owner, not a spelling fix.
- Beats 8, 20, 26, 42: `Aka-jima`, `ana-kwana`, `Aka-ce`, `ina-ce`, `Aka-yi` keep their hyphen (it is not a pronoun-and-tense-marker prefix); `mai-riga`, `mai-ciki` untouched. Join or leave?

## Pending owner: English OCR fault E1 (not applied)

Beat 18, English (`en`) and the same sentence in `corpus/clean/baby-witch-town.json`: the transcript reads `right into . the town;`. This is an OCR fault, agent-checked, not reviewed: the scan (`hausafolklorecus01rattuoft/leaf-0199.jpg`, p. 170, EN line 1) has only a speck between "into" and "the", no printed stop (evidence: corpus/proofread/editorial-checks-2026-11-26.md row 1, "likely", not "certain", because of image resolution). The fix is `right into the town;`. No agent lane can write `corpus/clean/baby-witch-town.json`, so it is NOT applied and the tale file still carries the stray full stop. The edit is staged in `docs/drafts/s9-corpus-editorial-clean-edits.md` (item E1), marked pending owner. Not a Hausa-reader question (the English is Rattray's, not ours).

## Beats

Change list = print form (`colonial1913`) to modern form (`ha`), from `corpus/clean/baby-witch-town.boko.md`. `X -> ∅` means a footnote marker deleted from `ha`.

### Beat 1 · HA p. 162 · EN p. 162
- Print: Wanan tātsūnīar 1 mayā che. 2 Gātanan, gātanan, ta je, ta kōmō. Wata tsōfūa ta ke da yāyanta, budūri tara, sai 3 ta je dōka dāji ta zamna.
- Modern: Wanan tatsuniyar maya ce. Gatanan, gatanan, ta je, ta komo. Wata tsohuwa ta ke da yayanta, buduri tara, sai ta je doka daji ta zamna.
- Changes: 1 -> ∅; 2 -> ∅; 3 -> ∅; tātsūnīar -> tatsuniyar; mayā -> maya; che -> ce; Gātanan -> Gatanan; gātanan -> gatanan; kōmō -> komo; tsōfūa -> tsohuwa; yāyanta -> yayanta; budūri -> buduri; dōka -> doka; dāji -> daji
- Verdict: 

### Beat 2 · HA p. 162 · EN p. 162
- Print: Sai wadansu yāra, samāri, su tara, su-ka-tāshi daka garinsu, su-ka-tafi gidan mayā, wurin budūri. Su-ka-je.
- Modern: Sai wadansu yara, samari, su tara, suka tashi daka garinsu, suka tafi gidan maya, wurin buduri. Suka je.
- Changes: yāra -> yara; samāri -> samari; su-ka-tāshi -> suka tashi; mayā -> maya; budūri -> buduri; su-ka-tafi -> suka tafi; Su-ka-je -> Suka je
- Verdict: 

### Beat 3 · HA p. 162 · EN p. 162
- Print: Budūri su-ka-ba su rūa, kōwa budūransa ta ba shi rūa ya sha. Sai karaminsu, karamar budūri ta kāwō rua, ta ba shi, sai ya ki sha.
- Modern: Buduri suka ba su rua, kowa buduransa ta ba shi rua ya sha. Sai karaminsu, karamar buduri ta kawo rua, ta ba shi, sai ya ki sha.
- Changes: Budūri -> Buduri; rūa -> rua; kōwa -> kowa; budūransa -> buduransa; budūri -> buduri; kāwō -> kawo; su-ka-ba -> suka ba
- Verdict: 

### Beat 4 · HA p. 162 · EN p. 162
- Print: Dare ya yi, kōwa budūransa ta yi tūō, ta ba shi. Su-ka-chi. Autan budūri ta yi tūō, ta kāwō ma autan samāri, sai ya ki chi.
- Modern: Dare ya yi, kowa buduransa ta yi tuo, ta ba shi. Suka ci. Autan buduri ta yi tuo, ta kawo ma autan samari, sai ya ki ci.
- Changes: kōwa -> kowa; budūransa -> buduransa; tūō -> tuo; Su-ka-chi -> Suka ci; budūri -> buduri; kāwō -> kawo; samāri -> samari; chi -> ci
- Verdict: 

### Beat 5 · HA p. 162 · EN p. 162
- Print: Aka che, ' Kāka, da ka zō kōwa ya chi abinchi, sai kai daia ka ki chi ? ' Ya che, ' Idan
- Modern: Aka ce, ' Kaka, da ka zo kowa ya ci abinci, sai kai ɗaya ka ki ci? ' Ya ce, ' Idan
- Changes: che -> ce; Kāka -> Kaka; zō -> zo; kōwa -> kowa; chi -> ci; abinchi -> abinci; daia -> ɗaya; @tidy
- Verdict: 

### Beat 6 · HA p. 164 · EN p. 164
- Print: samāri su-ka zō gidan budūri, su-na-chin abinchi, saanan sun zama samārin banza.' Aka che, ' Gaskīa ne.' 4 Wakatin kwāna ya zō, sai kōwa duka budrua tasa ta yi masa shinfida, su-ka-kwanta, su-na-kwāna.
- Modern: samari suka zo gidan buduri, suna cin abinci, saanan sun zama samarin banza.' Aka ce, ' Gaskia ne.' Wakatin kwana ya zo, sai kowa duka budrua tasa ta yi masa shinfida, suka kwanta, suna kwana.
- Changes: 4 -> ∅; samāri -> samari; zō -> zo; budūri -> buduri; su-na-chin -> suna cin; abinchi -> abinci; samārin -> samarin; che -> ce; Gaskīa -> Gaskia; kwāna -> kwana; kōwa -> kowa; su-na-kwāna -> suna kwana; su-ka -> suka; su-ka-kwanta -> suka kwanta
- Verdict: 

### Beat 7 · HA p. 164 · EN p. 164
- Print: Autan samāri 5 ya tāshi, ya 6 kunche bantu nan waninsu, ya damra ma budūri. Ya fida rigunansu, ya sainya ma budūri, ya dauki fatalōli budūri, ya damra ma 7 mazan, ya dauki zannuan 8 mātan, ya damra masu.
- Modern: Autan samari ya tashi, ya kunce bantu nan waninsu, ya damra ma buduri. Ya fida rigunansu, ya sainya ma buduri, ya dauki fataloli buduri, ya damra ma mazan, ya dauki zannuan matan, ya damra masu.
- Changes: 5 -> ∅; 6 -> ∅; 7 -> ∅; 8 -> ∅; samāri -> samari; tāshi -> tashi; kunche -> kunce; budūri -> buduri; fatalōli -> fataloli; mātan -> matan
- Verdict: 

### Beat 8 · HA p. 164 · EN p. 164
- Print: Aka-jima, ana-kwāna, sai tsōfūa nan ta zō. Idan ta lālaba, ta gani mai-rīga da bante.
- Modern: Aka-jima, ana-kwana, sai tsohuwa nan ta zo. Idan ta lalaba, ta gani mai-riga da bante.
- Changes: ana-kwāna -> ana-kwana; tsōfūa -> tsohuwa; zō -> zo; lālaba -> lalaba; mai-rīga -> mai-riga
- Verdict: 

### Beat 9 · HA p. 164 · EN p. 164
- Print: Sai ta yanke, hakanan har ta yanke dīanta duka, ta kōma, ta kwanta.
- Modern: Sai ta yanke, hakanan har ta yanke dianta duka, ta koma, ta kwanta.
- Changes: dīanta -> dianta; kōma -> koma
- Verdict: 

### Beat 10 · HA p. 164 · EN p. 164
- Print: Sai auta kūa shi-na-ganinta, bai yi kwāna ba. Ya tāshi, ya gina
- Modern: Sai auta kuwa shina ganinta, bai yi kwana ba. Ya tashi, ya gina
- Changes: kūa -> kuwa; kwāna -> kwana; tāshi -> tashi; shi-na-ganinta -> shina ganinta
- Verdict: 

### Beat 11 · HA p. 166 · EN p. 166
- Print: rāmē tun daga 9 dākin da su ke kunche har dākin uwansu. Sai auta ya tāda waninsa daga kwāna.
- Modern: rame tun daga dakin da su ke kunce har dakin uwansu. Sai auta ya tada waninsa daga kwana.
- Changes: 9 -> ∅; rāmē -> rame; dākin -> dakin; kunche -> kunce; tāda -> tada; kwāna -> kwana
- Verdict: 

### Beat 12 · HA p. 166 · EN p. 166
- Print: Su-ka-shiga chikin rāme, su-ka-tafi gida, su-ka-bar dīanta kunche, 10 yankaki. Da gari ya wāye, tsōfūa ta zō. Ta na murna, 11 zaa ta chin nāma, sai ta iske dīanta yankaki.
- Modern: Suka shiga cikin rame, suka tafi gida, suka bar dianta kunce, yankaki. Da gari ya waye, tsohuwa ta zo. Ta na murna, zaa ta cin nama, sai ta iske dianta yankaki.
- Changes: 10 -> ∅; 11 -> ∅; chikin -> cikin; rāme -> rame; dīanta -> dianta; kunche -> kunce; wāye -> waye; tsōfūa -> tsohuwa; zō -> zo; chin -> cin; nāma -> nama; Su-ka-shiga -> Suka shiga; su-ka-tafi -> suka tafi; su-ka-bar -> suka bar
- Verdict: 

### Beat 13 · HA p. 166 · EN p. 166
- Print: Sai ta chizi hannu, dōmin haushi, sai ta 12 kyale, ta che, ' Naa rāma.' Wata rāna sai ta tafi chikin garin. Ta zama 13 magarīa, sai yāra, mutun gōma sha bīar su-ka-hau, su-na-zamne.
- Modern: Sai ta cizi hannu, domin haushi, sai ta kyale, ta ce, ' Naa rama.' Wata rana sai ta tafi cikin garin. Ta zama magaria, sai yara, mutun goma sha biar suka hau, suna zamne.
- Changes: 12 -> ∅; 13 -> ∅; chizi -> cizi; dōmin -> domin; che -> ce; rāma -> rama; rāna -> rana; chikin -> cikin; magarīa -> magaria; yāra -> yara; gōma -> goma; bīar -> biar; su-ka-hau -> suka hau; su-na-zamne -> suna zamne
- Verdict: 

### Beat 14 · HA p. 166 · EN p. 166
- Print: Sai ta chire da su, ta tafi gidanta da su. Uwayen yāra su-na-kūka. Auta ya zō ya che, ' Ku bar kūka, naa kāwō maku dīanku.' Ya tafi dāji, ya gani sāniar tsōfūa nan, sai ya shiga chikin chikinta.
- Modern: Sai ta cire da su, ta tafi gidanta da su. Uwayen yara suna kuka. Auta ya zo ya ce, ' Ku bar kuka, naa kawo maku dianku.' Ya tafi daji, ya gani saniar tsohuwa nan, sai ya shiga cikin cikinta.
- Changes: chire -> cire; yāra -> yara; su-na-kūka -> suna kuka; zō -> zo; che -> ce; kūka -> kuka; kāwō -> kawo; dīanku -> dianku; dāji -> daji; sāniar -> saniar; tsōfūa -> tsohuwa; chikin -> cikin; chikinta -> cikinta
- Verdict: 

### Beat 15 · HA p. 168 · EN p. 168
- Print: Da sānia ta kōmō gida, ta yi kamar mai-chiki. Sai tsōfūa ta che sāniar nan tāwa, ' Idan ki haifu namiji, 14 naa yanka ki, idan ki haifi mache, naa bar ki.' Ananan, ranan, sai ta haifi mache. Ashe auta ne, ya zama dan sānia.
- Modern: Da sania ta komo gida, ta yi kamar mai-ciki. Sai tsohuwa ta ce saniar nan tawa, ' Idan ki haifu namiji, naa yanka ki, idan ki haifi mace, naa bar ki.' Ananan, ranan, sai ta haifi mace. Ashe auta ne, ya zama dan sania.
- Changes: 14 -> ∅; sānia -> sania; kōmō -> komo; mai-chiki -> mai-ciki; tsōfūa -> tsohuwa; che -> ce; sāniar -> saniar; tāwa -> tawa; mache -> mace
- Verdict: 

### Beat 16 · HA p. 168 · EN p. 168
- Print: Su-na nan, sai auta, idan tsōfūa tā yi wanke kōrai, sai ya tuma, shi fāda achiki, shi farfasa. Ranan ta wanke kōrainta, ta shainya, sai 15 maraki sānia ta tuma, ta fāda achiki, ta farfasa.
- Modern: Suna nan, sai auta, idan tsohuwa ta yi wanke korai, sai ya tuma, shi fada aciki, shi farfasa. Ranan ta wanke korainta, ta shainya, sai maraki sania ta tuma, ta fada aciki, ta farfasa.
- Changes: 15 -> ∅; tsōfūa -> tsohuwa; tā -> ta; kōrai -> korai; fāda -> fada; achiki -> aciki; kōrainta -> korainta; sānia -> sania; Su-na -> Suna
- Verdict: 

### Beat 17 · HA p. 168 · EN p. 168
- Print: Sai tsōfūa ta yi fushi, ta che yāra nan su duka su tāshi, su tafi, su kāmō shi, su yanka. Sai yāra su-ka-tāshi, su ka bi maraka. Maraka ta shēka
- Modern: Sai tsohuwa ta yi fushi, ta ce yara nan su duka su tashi, su tafi, su kamo shi, su yanka. Sai yara suka tashi, su ka bi maraka. Maraka ta sheka
- Changes: tsōfūa -> tsohuwa; che -> ce; yāra -> yara; tāshi -> tashi; kāmō -> kamo; su-ka-tāshi -> suka tashi; shēka -> sheka
- Verdict: 

### Beat 18 · HA p. 170 · EN p. 170 (English OCR fault E1 pending owner, see above)
- Print: har chikin gari, yāra su-ka-bi ta. Sai maraka ta zama mutun, ashe auta ne. Sai ya che, ' Kōwa shi zō shi kāma dansa.' Sai kōwa ya fitō, ya kāma dansa, auta kūa sai ya tafi gidansu.
- Modern: har cikin gari, yara suka bi ta. Sai maraka ta zama mutun, ashe auta ne. Sai ya ce, ' Kowa shi zo shi kama dansa.' Sai kowa ya fito, ya kama dansa, auta kuwa sai ya tafi gidansu.
- Changes: chikin -> cikin; yāra -> yara; che -> ce; Kōwa -> Kowa; zō -> zo; kāma -> kama; kōwa -> kowa; fitō -> fito; kūa -> kuwa; su-ka-bi -> suka bi
- Verdict: 

### Beat 19 · HA p. 170 · EN p. 170
- Print: Sai ta che, ' Naa kāma shi kuma.' Sai ta zama Bihilāta, ta dauki nōnō, ta kāwō chikin gari.
- Modern: Sai ta ce, ' Naa kama shi kuma.' Sai ta zama Bihilata, ta dauki nono, ta kawo cikin gari.
- Changes: che -> ce; kāma -> kama; Bihilāta -> Bihilata; nōnō -> nono; kāwō -> kawo; chikin -> cikin
- Verdict: 

### Beat 20 · HA p. 170 · EN p. 170
- Print: Aka-che, kar kōwa shi dūba chikin nōnō, sai baban wan auta ya dūba, sai idānunsa ya fāda.
- Modern: Aka-ce, kar kowa shi duba cikin nono, sai baban wan auta ya duba, sai idanunsa ya fada.
- Changes: Aka-che -> Aka-ce; kōwa -> kowa; dūba -> duba; chikin -> cikin; nōnō -> nono; idānunsa -> idanunsa; fāda -> fada
- Verdict: 

### Beat 21 · HA p. 170 · EN p. 170
- Print: Sai ta dauki nōnō ta, ta zama gūgūa, ta tafi da shi. Sai ya zō da wuri, ba shi gida. Aka che, ' Wata Bihilāta ta zō da nōnō, ta dauki idānu wanmu, ta tafi da su.' Sai auta ya che,
- Modern: Sai ta dauki nono ta, ta zama guguwa, ta tafi da shi. Sai ya zo da wuri, ba shi gida. Aka ce, ' Wata Bihilata ta zo da nono, ta dauki idanu wanmu, ta tafi da su.' Sai auta ya ce,
- Changes: nōnō -> nono; gūgūa -> guguwa; zō -> zo; che -> ce; Bihilāta -> Bihilata; idānu -> idanu
- Verdict: 

### Beat 22 · HA p. 172 · EN p. 172
- Print: ' Naa karbō su.' Sai ya damra zane da fatala, ya tafi gidan tsōfūa.
- Modern: ' Naa karbo su.' Sai ya damra zane da fatala, ya tafi gidan tsohuwa.
- Changes: karbō -> karbo; tsōfūa -> tsohuwa
- Verdict: 

### Beat 23 · HA p. 172 · EN p. 172
- Print: Da ta gane shi, ya yi kama da auta dīanta, sai ta che, ' Marhabi, marhabi.' Da auta shi kūa sai ya rika kūka, shi-na-kūka, shi-na-fadi, ' Laalātatu samāri sun zō, sun yi mani zanba, sun kashe mani wani.' Tsōfūa kūa ta-na-che autan dīanta ne, sai ta che, ' Bari kūka auta, ai mu ma, 16 muu rāma.' Ta che, ' Ai ni ma, ga idānu babansu, 17 nā kāwō.' Sai auta ta che, ' Ba ni in gani 18 uma nāma in yi wāsa da su.' Sai tsōfūa ta dauki, ta ba shi, ba ta san shi ba ne.
- Modern: Da ta gane shi, ya yi kama da auta dianta, sai ta ce, ' Marhabi, marhabi.' Da auta shi kuwa sai ya rika kuka, shina kuka, shina fadi, ' Laalatatu samari sun zo, sun yi mani zanba, sun kashe mani wani.' Tsohuwa kuwa tana ce autan dianta ne, sai ta ce, ' Bari kuka auta, ai mu ma, muu rama.' Ta ce, ' Ai ni ma, ga idanu babansu, na kawo.' Sai auta ta ce, ' Ba ni in gani uma nama in yi wasa da su.' Sai tsohuwa ta dauki, ta ba shi, ba ta san shi ba ne.
- Changes: 16 -> ∅; 17 -> ∅; 18 -> ∅; dīanta -> dianta; che -> ce; kūa -> kuwa; kūka -> kuka; shi-na-kūka -> shina kuka; Laalātatu -> Laalatatu; samāri -> samari; zō -> zo; Tsōfūa -> Tsohuwa; ta-na-che -> tana ce; rāma -> rama; idānu -> idanu; nā -> na; kāwō -> kawo; nāma -> nama; wāsa -> wasa; tsōfūa -> tsohuwa; shi-na-fadi -> shina fadi
- Verdict: 

### Beat 24 · HA p. 172 · EN p. 172
- Print: Shi-na-wāsa da su sai ta che, ' Zamna ki dūba gida, zaa ni raafi in kōmō.' Ta dauki tūlū, ta bāda bāya.
- Modern: Shina wasa da su sai ta ce, ' Zamna ki duba gida, zaa ni raafi in komo.' Ta dauki tulu, ta bada baya.
- Changes: Shi-na-wāsa -> Shina wasa; che -> ce; dūba -> duba; kōmō -> komo; tūlū -> tulu; bāda -> bada; bāya -> baya
- Verdict: 

### Beat 25 · HA p. 174 · EN p. 174
- Print: Sai auta ya tāshi, ya shēka da idānun wansu, ya tafi da shi, ya bai wansu. Sai tsōfūa ta kōmō, ta che, ' Ina auta ? ' Ba ta gani auta ba, sai ta sabke rūa.
- Modern: Sai auta ya tashi, ya sheka da idanun wansu, ya tafi da shi, ya bai wansu. Sai tsohuwa ta komo, ta ce, ' Ina auta? ' Ba ta gani auta ba, sai ta sabke rua.
- Changes: tāshi -> tashi; shēka -> sheka; idānun -> idanun; tsōfūa -> tsohuwa; kōmō -> komo; che -> ce; rūa -> rua; @tidy
- Verdict: 

### Beat 26 · HA p. 174 · EN p. 174
- Print: Aka jima, sai yārinya ta zō, tsōfūa ta che, ' Kāwō idānu, mu dafa.' Yārinya ta che, ' Ai ba ki ba ni idānu ba.' Sai ta che, ' 19 La ila autansu ne ya zō ya rūde ni, ina-che ke che, ama bābu laifi naa kāma shi.' Ta kyale.
- Modern: Aka jima, sai yarinya ta zo, tsohuwa ta ce, ' Kawo idanu, mu dafa.' Yarinya ta ce, ' Ai ba ki ba ni idanu ba.' Sai ta ce, ' La ila autansu ne ya zo ya rude ni, ina-ce ke ce, ama babu laifi naa kama shi.' Ta kyale.
- Changes: 19 -> ∅; yārinya -> yarinya; zō -> zo; tsōfūa -> tsohuwa; che -> ce; Kāwō -> Kawo; idānu -> idanu; Yārinya -> Yarinya; rūde -> rude; ina-che -> ina-ce; bābu -> babu; kāma -> kama
- Verdict: 

### Beat 27 · HA p. 174 · EN p. 174
- Print: Wata rāna auta ya tafi dāji, shi-na-farauta, sai ya gamu da tsōfūa. Ta kāma shi, ta kai gidanta, ta sainya rāme, ta rufe sai ta tafi raafi.
- Modern: Wata rana auta ya tafi daji, shina farauta, sai ya gamu da tsohuwa. Ta kama shi, ta kai gidanta, ta sainya rame, ta rufe sai ta tafi raafi.
- Changes: rāna -> rana; dāji -> daji; tsōfūa -> tsohuwa; kāma -> kama; rāme -> rame; shi-na-farauta -> shina farauta
- Verdict: 

### Beat 28 · HA p. 174 · EN p. 174
- Print: Ta bar dīanta karama, ta che ta jiran auta kada shi gudu.
- Modern: Ta bar dianta karama, ta ce ta jiran auta kada shi gudu.
- Changes: dīanta -> dianta; che -> ce
- Verdict: 

### Beat 29 · HA p. 176 · EN p. 176
- Print: Sai ta tafi raafi.
- Modern: Sai ta tafi raafi.
- Changes: (none)
- Verdict: 

### Beat 30 · HA p. 176 · EN p. 176
- Print: Sai auta dianta ta je wurin auta wanda ke chikin rāme, ta che, ' Auta me ka ke chi ? ' Sai shi kua ya che, ' Mīkō 20 hannu(n)ki in ba ki, abinda ni ke chi.' Sai ta mīka hannu. Sai auta ya kāma hannunta ya ja ta, ya nasa rāme. Ta-na-chiki, ta-na-kūka.
- Modern: Sai auta dianta ta je wurin auta wanda ke cikin rame, ta ce, ' Auta me ka ke ci? ' Sai shi kuwa ya ce, ' Miko hannunki in ba ki, abinda ni ke ci.' Sai ta mika hannu. Sai auta ya kama hannunta ya ja ta, ya nasa rame. Tana ciki, tana kuka.
- Changes: 20 -> ∅; chikin -> cikin; rāme -> rame; che -> ce; chi -> ci; Mīkō -> Miko; mīka -> mika; kāma -> kama; Ta-na-chiki -> Tana ciki; ta-na-kūka -> tana kuka; kua -> kuwa; hannu(n)ki -> hannunki
- Verdict: 

### Beat 31 · HA p. 176 · EN p. 176
- Print: Auta ya rufe ta, kaman da uw(a)nta ta rufe shi, ya dauki zane da fatala, ya damra. Shi-na nan, shi-na-wāsa, har tsōfūa ta zō.
- Modern: Auta ya rufe ta, kaman da uwanta ta rufe shi, ya dauki zane da fatala, ya damra. Shina nan, shina wasa, har tsohuwa ta zo.
- Changes: shi-na-wāsa -> shina wasa; tsōfūa -> tsohuwa; zō -> zo; uw(a)nta -> uwanta; Shi-na -> Shina
- Verdict: 

### Beat 32 · HA p. 176 · EN p. 176 (UNSURE: `da da`, see above)
- Print: Ta che, ' In ji auta bai gudu ba.' Sai ya che, ' Shi-na-nan, bai gudu ba.' Ta dafa ruan zāfi, ya tafasa ta dauki ta che, ' Dan nema yau 21 shii gani.' Sai ta je wurin rāme, ta zuba, sai yārinya, da da ji zāfi
- Modern: Ta ce, ' In ji auta bai gudu ba.' Sai ya ce, ' Shina nan, bai gudu ba.' Ta dafa ruan zafi, ya tafasa ta dauki ta ce, ' Dan nema yau shii gani.' Sai ta je wurin rame, ta zuba, sai yarinya, da da ji zafi
- Changes: 21 -> ∅; che -> ce; zāfi -> zafi; rāme -> rame; yārinya -> yarinya; Shi-na-nan -> Shina nan
- Verdict: 

### Beat 33 · HA p. 178 · EN p. 178
- Print: ta-na-kūwa, ta-na-fadi, ' Uma ni che, uma ni che.' Auta shi-na-fadi, ' Karīa ka ke yi. Ala shi tsari uma ta haife ka, Ala tsare ta ta haife ka.' Hakanan har ta mutu.
- Modern: tana kuwa, tana fadi, ' Uma ni ce, uma ni ce.' Auta shina fadi, ' Karia ka ke yi. Ala shi tsari uma ta haife ka, Ala tsare ta ta haife ka.' Hakanan har ta mutu.
- Changes: ta-na-kūwa -> tana kuwa; che -> ce; Karīa -> Karia; ta-na-fadi -> tana fadi; shi-na-fadi -> shina fadi
- Verdict: 

### Beat 34 · HA p. 178 · EN p. 178
- Print: Ta dauko, ta 22 sasāre, ta nasa tukunia, ta dafa.
- Modern: Ta dauko, ta sasare, ta nasa tukunia, ta dafa.
- Changes: 22 -> ∅; sasāre -> sasare
- Verdict: 

### Beat 35 · HA p. 178 · EN p. 178
- Print: Yārinya ta nina, ta sainya daudawa da gishiri, ta shīde tukunia, ta tsāme nāma, ta che, ' Auta tafō, kedai mu chi dan nema.' Sai ya che, ' Aa ni ba ni chi, yanzu kedai chi, ki kōshi.' Ta-na- ham ! ham ! har ta kusa chinye nāma. Sai ta rage, ta che. ' Gā nāki auta.' Auta ya che, ' Uma, idan ba ki kōshi ba, ki chainye duka,' sai ta dauki saura, ta chi. Ta rage kankane, ta aje, ta che, ' Gā nāki.'
- Modern: Yarinya ta nina, ta sainya daudawa da gishiri, ta shide tukunia, ta tsame nama, ta ce, ' Auta tafo, kedai mu ci dan nema.' Sai ya ce, ' Aa ni ba ni ci, yanzu kedai ci, ki koshi.' Tana ham! ham! har ta kusa cinye nama. Sai ta rage, ta ce ' Ga naki auta.' Auta ya ce, ' Uma, idan ba ki koshi ba, ki cainye duka,' sai ta dauki saura, ta ci. Ta rage kankane, ta aje, ta ce, ' Ga naki.'
- Changes: Yārinya -> Yarinya; shīde -> shide; tsāme -> tsame; nāma -> nama; che -> ce; =che. -> ce; Ta-na -> Tana; tafō -> tafo; chi -> ci; kōshi -> koshi; chinye -> cinye; Gā -> Ga; nāki -> naki; chainye -> cainye; @tidy
- Verdict: 

### Beat 36 · HA p. 180 · EN p. 180
- Print: Sai auta ya che, ' Yau kin chainye dīanki duka, sauran ki chi kainki.' Sai ya yāda zane, ya che, ' Kin gane ni, ni ne auta, ba ki chi na.' Sai ya shēka, ya tafō gida, ya gaya ma mutānen gidansu, ya che, ' Mu gudu.' Sai garin duka 23 ya tāshi, su-ka-gudu.
- Modern: Sai auta ya ce, ' Yau kin cainye dianki duka, sauran ki ci kainki.' Sai ya yada zane, ya ce, ' Kin gane ni, ni ne auta, ba ki ci na.' Sai ya sheka, ya tafo gida, ya gaya ma mutanen gidansu, ya ce, ' Mu gudu.' Sai garin duka ya tashi, suka gudu.
- Changes: 23 -> ∅; che -> ce; chainye -> cainye; dīanki -> dianki; chi -> ci; yāda -> yada; shēka -> sheka; tafō -> tafo; mutānen -> mutanen; tāshi -> tashi; su-ka-gudu -> suka gudu
- Verdict: 

### Beat 37 · HA p. 180 · EN p. 180
- Print: Da su-ka-tafi, sai baban wansu 24 ya che yā yāda tākalminsa, ya che shi kōma, shi 25 daukō. Auta ya che, kar ka kōma. 26 Ya che, yaa kōma . Auta ya che, ' Bari ni in kōma.' Auta ya kōma, ya je, ya shiga dāki.
- Modern: Da suka tafi, sai baban wansu ya ce ya yada takalminsa, ya ce shi koma, shi dauko. Auta ya ce, kar ka koma. Ya ce, yaa koma. Auta ya ce, ' Bari ni in koma.' Auta ya koma, ya je, ya shiga daki.
- Changes: 24 -> ∅; 25 -> ∅; 26 -> ∅; che -> ce; yā -> ya; yāda -> yada; tākalminsa -> takalminsa; kōma -> koma; daukō -> dauko; dāki -> daki; su-ka-tafi -> suka tafi
- Verdict: 

### Beat 38 · HA p. 180 · EN p. 180
- Print: Sai ta rufe shi, ya hau bisan dāki, ya kāma tanka. Sai ya che mata, ' Idan ki-na-sō ki chainye ni, sai ki būde mani idānu, in ji tsōrō, in fādō, ki kāma ni.' Sai ta tāda kainta bisa, ta bubūde
- Modern: Sai ta rufe shi, ya hau bisan daki, ya kama tanka. Sai ya ce mata, ' Idan kina so ki cainye ni, sai ki bude mani idanu, in ji tsoro, in fado, ki kama ni.' Sai ta tada kainta bisa, ta bubude
- Changes: dāki -> daki; kāma -> kama; che -> ce; ki-na-sō -> kina so; chainye -> cainye; būde -> bude; idānu -> idanu; tsōrō -> tsoro; fādō -> fado; tāda -> tada; bubūde -> bubude
- Verdict: 

### Beat 39 · HA p. 182 · EN p. 182
- Print: masa idānū. Shi kūa, akwai 27 tunka wurinsa nikake, sai ya wātsa mata ga idānu, sai ta rufe idānu.
- Modern: masa idanu. Shi kuwa, akwai tunka wurinsa nikake, sai ya watsa mata ga idanu, sai ta rufe idanu.
- Changes: 27 -> ∅; idānū -> idanu; kūa -> kuwa; wātsa -> watsa; idānu -> idanu
- Verdict: 

### Beat 40 · HA p. 182 · EN p. 182
- Print: Ya sabkō, zāa shi fita, sai ta kāma kafansa, sai ya che, ' Wāwa, kin kāma itāche, ki-na-che kafa na.' Sai ta sake kafafunsa, ta kāma itāche. Sai ya fita ya kāma 28 kyaure, ya 29 kuble ya chūna ma dāki wuta.
- Modern: Ya sabko, zaa shi fita, sai ta kama kafansa, sai ya ce, ' Wawa, kin kama itace, kina ce kafa na.' Sai ta sake kafafunsa, ta kama itace. Sai ya fita ya kama kyaure, ya kuble ya cuna ma daki wuta.
- Changes: 28 -> ∅; 29 -> ∅; sabkō -> sabko; zāa -> zaa; kāma -> kama; che -> ce; Wāwa -> Wawa; itāche -> itace; ki-na-che -> kina ce; chūna -> cuna; dāki -> daki
- Verdict: 

### Beat 41 · HA p. 182 · EN p. 182
- Print: Tsōfūa ta kōne.
- Modern: Tsohuwa ta kone.
- Changes: Tsōfūa -> Tsohuwa; kōne -> kone
- Verdict: 

### Beat 42 · HA p. 182 · EN p. 182
- Print: Sai ya je, ya gaya ma sarki, kaman da su ka yi da tsōfūa, ya che, ' Mu kōma gida.' Sai su-ka-kōma gida. Sarki ya che, 'Ayi gangami birni da kauye su tāru.' Aka-yi gangami birni da kauye, duka su-ka-tāru. Sarki ya kāwō rīga dari, wandō dari, sānia dari, dōki dari,
- Modern: Sai ya je, ya gaya ma sarki, kaman da su ka yi da tsohuwa, ya ce, ' Mu koma gida.' Sai suka koma gida. Sarki ya ce, 'Ayi gangami birni da kauye su taru.' Aka-yi gangami birni da kauye, duka suka taru. Sarki ya kawo riga dari, wando dari, sania dari, doki dari,
- Changes: tsōfūa -> tsohuwa; che -> ce; kōma -> koma; su-ka-kōma -> suka koma; tāru -> taru; su-ka-tāru -> suka taru; kāwō -> kawo; rīga -> riga; wandō -> wando; sānia -> sania; dōki -> doki
- Verdict: 

### Beat 43 · HA p. 184 · EN p. 184
- Print: kōmi duka na dūnīa dari dari. 30 Ya che yā ba shi rabin gari, abin nan da aka tāra duka sarki ya che yā baiwa auta.
- Modern: komi duka na dunia dari dari. Ya ce ya ba shi rabin gari, abin nan da aka tara duka sarki ya ce ya baiwa auta.
- Changes: 30 -> ∅; kōmi -> komi; dūnīa -> dunia; che -> ce; yā -> ya; tāra -> tara
- Verdict: 

### Beat 44 · HA p. 184 · EN p. 184
- Print: Sai auta ya che, ' Sarki, gari, idan ba shi da 31 tsari, banza ne, ka bari agina birni, tun mutāne ba su wātse ba.' Sarki ya che, ' Bābu wanda ya iya ginin birni.' Auta ya che, ' Ni naa gina, kai kadai ka taimake ni da mutāne.' Sarki ya amsa, sai auta ya gina birni.
- Modern: Sai auta ya ce, ' Sarki, gari, idan ba shi da tsari, banza ne, ka bari agina birni, tun mutane ba su watse ba.' Sarki ya ce, ' Babu wanda ya iya ginin birni.' Auta ya ce, ' Ni naa gina, kai kadai ka taimake ni da mutane.' Sarki ya amsa, sai auta ya gina birni.
- Changes: 31 -> ∅; che -> ce; mutāne -> mutane; wātse -> watse; Bābu -> Babu
- Verdict: 

### Beat 45 · HA p. 184 · EN p. 184
- Print: Mafārin ginin birni ke nan, auta ya fāra, kōwa ya gani. 32 Kungurus kan kūsu.
- Modern: Mafarin ginin birni ke nan, auta ya fara, kowa ya gani. Kungurus kan kusu.
- Changes: 32 -> ∅; Mafārin -> Mafarin; fāra -> fara; kōwa -> kowa; kūsu -> kusu
- Verdict: 

## Word notes

The tale file carries no word notes (`notes: []` on every beat). Nothing below is a gloss we wrote. `unverified` means no one has checked it; the English is Rattray's own translation, shown only to point at the word.

| Word | Modern form | 1913 form | Gloss |
|---|---|---|---|
| maya | maya | mayā | unverified (Rattray: "witch") |
| auta | auta | auta | unverified (Rattray: "the baby of the family") |
| tsohuwa | tsohuwa (owner-ruled) | tsōfūa | unverified (Rattray: "old woman") |
| Bihilata | Bihilata | Bihilāta | unverified (the name the witch takes in beat 19) |
| Laalatatu | Laalatatu | Laalātatu | unverified (a name spoken by auta in beat 23) |
| maraka | maraka | maraka | unverified (Rattray: "calf") |
| kungurus kan kusu | Kungurus kan kusu | Kungurus kan kūsu | unverified (the closing formula) |

Other words with no gloss from us: yayanta, buduri, samari, fataloli, bantu, damra, fida, sainya, lalaba, bante, magaria, kyale, zanba, raafi, tulu, sabke, la ila, rude, nikake, tunka, kyaure, kuble, cuna, gangami, kauye, agina. Gloss: `unverified`.

## Questions for the reader

1. Owner-ruled joins and spellings: `suka`, `suna`, `shina`, `tana`, `kina so`, `tsohuwa`, `kuwa`, `tatsuniyar`. Right as words?
2. Beat 32: `da da ji zafi` (UNSURE, above): keep as printed, or `da ta`? (A word change: the owner decides.)
3. Beat 35: `Tana ham! ham!` and `ta ce ' Ga naki auta.'`: is this the sentence you would write? (`Ga naki`: `na ki`?)
4. Beat 32: `ruan zafi` (print `ruan`): `ruwan zafi`? Not in the owner ruling, so kept as printed.
5. Hyphens kept because they are not a pronoun-and-tense-marker prefix: `Aka-jima`, `ana-kwana` (beat 8), `Aka-ce` (beat 20), `ina-ce` (beat 26), `Aka-yi` (beat 42), `mai-riga`, `mai-ciki`. Join, split or leave?
6. `dan`/`dia` (`ɗa`, `ƴaƴa`?), `yayanta` (`ƴaƴanta`?), `dianta`, `dianku`, `dianki`, `dansa`: kept as printed. Which should carry hooked letters?
7. Spellings kept as printed (macron dropped only): `budrua` (beat 6), `magaria`, `zannuan`, `kyale`, `zanba`, `raafi`, `uma` (beats 23, 33, 35), `ham! ham!`, `daudawa`, `tukunia`, `kafansa`, `kauye` (`ƙauye`?), `tsoro`, `mafari`, `sasare`, `shide`, `tsame`, `rude`, `nono`, `kusu`. Which should be re-spelled?
8. Hooked letters: only `ɗaya` (beat 5) was applied. Should `faɗa` (`fada` in beats 16, 20, 23, 33), `ƙyale`, `ɗan`, `ƙauye` be hooked?
9. Quotation marks: the print's spaced quotes (`' Kaka, ... ? '`) are left as printed. Tidy them?
10. The narrator voice for this tale is synthetic. Beat 45 ends on the closing formula `Kungurus kan kusu`; right as printed?
11. Tone and vowel length are not marked and `linguistToneReviewed` is `false`. Acceptable for the launch text?

## Audio

Synthetic voice (Gemini) is attached to all 45 beats. On the 26 Nov 2026 dry-run, 40 clips no longer match the current `ha` (beats 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 26, 27, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45) and await re-narration (owner runs it); beats 9, 19, 20, 28, 29 match. Nothing here has been heard by a Hausa reader.

---
Agent-prepared. Not reviewed. Nothing signed.
