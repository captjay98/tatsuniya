# Clean-file fixes, combined precheck for five tales (agent-checked)

by: agent-vision, date: 2026-11-25 (from `date`). Status: agent-checked. Nothing here is proofread, reviewed or signed. A Hausa reader must still check every row marked "check first". I edited no file in `corpus/clean`, no tale JSON and no transcript; someone applies this list after the owner confirms.

Tales: `lion-leopard`, `water-of-ladi`, `baby-witch-town` (Rattray, vol. 2 and vol. 1), `dodo-magic-door`, `cheated-death` (Tremearne). Files compared: `corpus/clean/<slug>.json` (`colonial1913` fields) against the scans in `.cache/scans/` (gitignored, not copied).

## What was and was not done in this session (read first)
- Re-read from the scan images in this session: lion-leopard leaves 15, 16, 17 (hausafolklorecus02rattuoft); water-of-ladi leaves 19, 21, 23, 25, 27, 29 (same book); baby-witch-town leaves 191, 193, 195, 197, 199, 201, 203, 205, 207, 209, 211, 213 (hausafolklorecus01rattuoft). That is the 22 Hausa paragraphs below.
- Not re-opened in this session: the Tremearne leaves of `dodo-magic-door` (246-249, 78, 79) and `cheated-death` (179-182, 492-498). Their page-field fixes (part 1) and the editorial notes (part 4) come from my earlier reports `corpus/proofread/dodo-magic-door.md` and `corpus/proofread/cheated-death.md`, which were written from those scans. Treat them as "confirmed in the earlier run, not re-confirmed today".
- Leaf identity: the image reader did not return the images in the order I asked for (for example leaf 21 came back before leaf 19). I therefore name each leaf by the printed page number I could read on its image, plus the existing offset in the provenance evidence, never by the order of return. Rattray vol. 2 leaf = printed page + 5 for these tales (p. 10 = leaf 15, p. 14 = leaf 19, p. 24 = leaf 29); the Ajami facsimile sits on the leaf between (leaf 16, 20, 22 ...). Rattray vol. 1: p. 162 = leaf 191, p. 164 = leaf 193 ... p. 184 = leaf 213.
- THE MACRON-STRIP COMPARISON WAS DONE BY EYE, NOT BY A PROGRAM. My shell is limited to `node scripts/fetch-scan.mjs`; a `node -e` comparison was refused by the profile, and I may write only this one file. I stripped each macron in my head, word by word, and compared with the `colonial1913` text I had read from `corpus/clean/<slug>.json`. A machine strip (NFD, delete U+0304, NFC) should be run by someone who can, as a second check. Result: see part 2.
- Image resolution limits: macron versus breve, and a macron on `o`/`u` at the edge of a line, can look alike at the size I viewed (about 1300 px wide on screen from a 2254 px file). Every mark is therefore "likely" at best; none is "certain".

## 1. Counts table and page-field fixes

### Counts (from the files read in this session)
| Tale | clean paragraphs | paragraphs on the scan | inline footnote digits in the Hausa | page-field fixes |
|---|---|---|---|---|
| lion-leopard | 4 | 4 (p. 10 once, p. 12 three times) | 8 (digits 1-8) | 4 `against` leaf fields, see below |
| water-of-ladi | 6 | 6 page blocks, pp. 14-24 (title and body of p. 14 are one clean paragraph) | 16 (digits 1-16) | none; all six leaf and page fields agree with the scan |
| baby-witch-town | 12 | 12 page blocks, pp. 162-184 | 32 (digits 1-32) | none; all twelve agree |
| dodo-magic-door | 5 | 5 (earlier report) | 0 in the Hausa; English markers (1)-(4) | paras 1, 3, 5 (below) |
| cheated-death | not re-counted today | 20 (earlier report; OCR had 19, OCR paragraph 9 merges scan 9 and 10) | 0 in the Hausa; English markers (1)-(9) | paras 2, 6, 10, 15 (below) |

### lion-leopard, page fields confirmed on the scan today
- Printed p. 10 (heading "No. 22", the whole of paragraph 1) is on **leaf 15**. The clean file's paragraph 1 `proofread.against` cites `leaf-0016.jpg`; leaf 16 is the Ajami facsimile (the next leaf, not a printed page). Correct to `.cache/scans/hausafolklorecus02rattuoft/leaf-0015.jpg (p. 10)`.
- Printed p. 12 (paragraphs 2, 3, 4) is on **leaf 17**; the three `against` fields citing `leaf-0017.jpg (p. 12)` are right.
- The `page` strings `p. 10` (para 1) and `p. 12` (paras 2-4) are right. Paragraphs 2-4 are the only text on p. 12; there is no p. 11 in the Roman text (the facsimile is leaf 16).
- Fix list: para 1 `against` leaf-0016 -> leaf-0015. Paras 2, 3, 4: no change. (The task's "paras 1-4" is satisfied by this: paras 2-4 were checked and need no change.)

### dodo-magic-door (from `corpus/proofread/dodo-magic-door.md`, line table; not re-opened today)
Current clean values: para 1 `HA p. 63 · EN p. 209`, para 3 `HA p. 63 · EN p. 210`, para 5 `HA p. 64 · EN p. 211`. The English of each of these crosses a page break:
| Para | Clean `page` now | Proposed `page` | Evidence in the earlier report |
|---|---|---|---|
| 1 | HA p. 63 · EN p. 209 | HA p. 63 · EN pp. 209-210 | EN p. 209 lines 1-3 to p. 210 lines 1-2 (break after "brought her to") |
| 3 | HA p. 63 · EN p. 210 | HA p. 63 · EN pp. 210-211 | EN p. 210 lines 24-34 and p. 211 lines 1-2 (two English paragraphs; break after "they had") |
| 5 | HA p. 64 · EN p. 211 | HA p. 64 · EN pp. 211-212 | EN p. 211 lines 15-17 to p. 212 lines 1-4 (break after "did not give") |
Also: the `against` fields for these paragraphs list only one English leaf in some cases; they should list leaves 246-247 (para 1), 247-248 (para 3), 248-249 (para 5). Paras 2 and 4 need no change (para 4 already reads `HA p. 63 to p. 64 · EN p. 211`).

### cheated-death (from `corpus/proofread/cheated-death.md`, line table; not re-opened today)
All Hausa of this tale starts on p. 164 (leaf 179) and ends on p. 166 (leaf 181); English runs pp. 441-446 (leaf = page + 51).
| Para | Clean `page` now | Proposed `page` | Evidence in the earlier report |
|---|---|---|---|
| 2 | HA p. 164 · EN p. 441 | HA p. 164 · EN pp. 441-442 | EN p. 441 lines 12-14 and p. 442 lines 1-5 (break after "said to the") |
| 6 | HA p. 164 · EN p. 442 | HA p. 164 · EN pp. 442-443 | EN p. 442 lines 30-34 and p. 443 lines 1-2 (break after "it will") |
| 10 | HA p. 165 · EN p. 443 | HA p. 165 · EN pp. 443-444 | EN p. 443 lines 30-34 and p. 444 lines 1-2 (break after "I must") |
| 15 | current value not re-read | HA p. 165 · EN pp. 444-445 | EN p. 444 line 34 and p. 445 lines 1-11 (break after "he") |
Other paragraphs whose pages the same table shows crossing a break, which you did not list: para 7 (HA pp. 164-165, break after `suka`), para 16 (HA pp. 165-166, break after `Da ya`). Check their `page` strings too.
These line numbers were counted by eye, plus or minus one (the earlier report says so).

## 2. The 22 Hausa paragraphs re-read from the scans, with print macrons

Convention: the proposed text is the print's letters, hyphens and quotation marks as in the clean file, plus the macrons I could see (ā ē ī ō ū). Line-end hyphens are joined as the clean file joins them (`Fā-` / `-tsimatan` = `Fātsimatan`). The footnote digit is written after a space, as the clean file does (the print sets it as a small raised figure tight to the next word). Superscript digits are written as plain digits. Confidence for every mark is "likely" (see limits above); the "check first" list names the marks I am least sure of.

Result of the macron-strip comparison (by eye): after removing every macron, **all 22 proposed paragraphs equal the current `colonial1913` of the clean file**, except for two kinds of whitespace point listed at the end of this part. No letter, word, hyphen, footnote digit or full stop differed. The list asked for ("every paragraph where anything other than macrons differs") is therefore: lion-leopard para 3 only, and only for quote spacing; all other 21 paragraphs differ from the clean file in macrons alone. The macron proposal changes no word.

### 2a. lion-leopard (4 paragraphs; Rattray vol. 2 No. 22)

**Para 1, scan leaf 15, printed p. 10, HA lines 1-11 under the heading:**
`Wanan tātsunīar zāki che da dāmisa. 1 Gātanan, gātanan, ta je, ta kōmō. Zāki, da shi, da dāmisa, su-ka-gamu wurin farauta. Zāki 2 ya kashe nāma, ya aje, ya tafi shi-na-bidan wani. Sai dāmisa ya tafō, ya ishe nāma, bābu kōwa. Shi kūa yā ji yunwa, sai ya tsuguna, shi-na-chi. Sai zāki ya tarda shi, shi-na-chi. Sai zāki ya kāma shi. Da kōkūa, su-na-kōkūa, sai kūra ta zō. Ta-na-wuchewa da hamzari. Ba ta che masu kōmi ba. Ashe fakara ta-na bisa itāche, 3 ta-na-ganin kūra, sai ta che, ' Ke kūra ki-na-gani mainya su-na-fada, ki-na-wuchewa, ba ki raba su.'`
Strip check: equals the clean text. Check first: `tātsunīar` (macron on the first a, none on the u; on the i; the title line); `tafō` (macron or breve); `yā` in `yā ji`; `kōkūa` (both marks).

**Para 2, scan leaf 17, printed p. 12, HA lines 1-3:**
`Sai ta 4 kyale, ta-na-5 tafia tata. Sai zāki ya daka mata tsāwa, ya che, ' Ke, kūra, kōmō.' Sai ta kōmō, ta che,`
Strip check: equals the clean text. Check first: `tsāwa`; `kōmō` (two marks).

**Para 3, scan leaf 17, printed p. 12, HA lines 4-5 (the chant):**
`' Zāki bari, dāmisa bari, fadanku na mainya, wa shi ke shiga, sai wāwa, sai mahaukachi ? '`
Strip check: equals the clean text in letters. Whitespace only: the clean text writes `' Zaki` (space after the opening quote) and `? '` (space before the closing quote); on the scan the opening quote looks tight to `Zāki` (`'Zāki`) and the closing quote follows `? ` with a thin space. This is a spacing point, not a letter; the print's own spacing inside quotes is uneven elsewhere (`' Ke kūra` has a space on p. 10). Not resolved; recorded.
Print line break kept in the clean file as one string; the print sets `sai wāwa, sai mahaukachi ? '` on its own centred line.

**Para 4, scan leaf 17, printed p. 12, HA lines 6-10:**
`Sai zāki ya ji dādi, sai ya 6 kwāshi rawa, ya tafi da nīsa. Dāmisa shi kuma ya ji dādi, ya kwāshi rawa, ya tafi da nīsa. Ba su kōmō maza ba. Sai 7 kūra ta gudu. Shi ke nan. 8 Kungurus kan kūsu.`
Strip check: equals the clean text. Check first: `kwāshi` (it breaks `kwā-` / `-shi` at the line end, so the mark sits at the line end); `nīsa`; `kūsu`.

### 2b. water-of-ladi (6 paragraphs; Rattray vol. 2 No. 23). Each paragraph is one printed page's Hausa.

**Para 1, scan leaf 19, printed p. 14:**
`Wanan tātsuniar ruan Lādi. che. Wani mahalbi 1 ya yi gida tsakar dāji. Ya haifi diansa bīū. Ya mutu, ya bar su, da mache da namiji. Su-na nan, kulum namiji shi tafi farauta, shi bar kanwa tasa a-gida, shi dauki kaia, shi 2 tōshe bākin kōfa. Idan ya tafō daka dāji sai shi che, ' Fātsimatan, Fātsimatan, Māgira, būde mani kōfa in shiga Māgira, būde mani kofa in shiga, in fita, gīwar gari.' Kulum idan ya fitō daka dāji, hakanan shi ke yi. Ashe kūra ta ji. Ranan ya tafi dāji. Sai 3 kūra ta zō, ta che, ' 4 Fājimata, Fājimata, Majia, būje mani kōfa in shiga Mājia, būde mani kōfa in shiga, gīwa gai.' Sai yārinya ta che, ' Ai 5 nā san ki`
Strip check: equals the clean text. Check first: `tātsuniar` (here the macron is on the first a only); `bīū` (two marks); `kofa` in `būde mani kofa in shiga, in fita` has **no** mark on the scan (second refrain line), against `kōfa` in the first line; `Majia` (no mark) then `Mājia` (mark) in the same call; `gīwar` and `gīwa`.

**Para 2, scan leaf 21, printed p. 16:**
`ke che kūra,' Sai kūra ta kōma, ta tafi wurin zāki, ta karbō māgani wurin zāki, na 6 yāmin bāki, ta zō, ta che, ' Fātsimatan, Fātsimatan, Māgira, būde mani kōfa in shiga Māgira, būde mani kōfa in shiga, in fita, gīwar gari.' Sai yārinya ta būde kōfa, sai kūra ta kāme ta, ta hadie. Sai wan yārinya ya kōmō daka dāji, ya che, ' Fātsimatan, Fātsimatan, Māgira, būde mani kōfa Māgira, būde mani kōfa in shiga, in fita, gīwar gari.' Sai ya ji shirū ; ya kāra, bai ji ta amsa ba,`
Strip check: equals the clean text. Check first: `kōma` (the first `kōma` has one mark, `ta kōma`); `karbō`; `kāme ta`; `shirū`.

**Para 3, scan leaf 23, printed p. 18:**
`har sau uku, sai ya yi kōkari, ya būde kōfa. Ya shiga, bai gani yārinya ba. Sai ya fita, ya dauki gōransa, shi-na-tafia har ya kai bākin rāmen kūra, ya gani 7 alāgidigūa dā zanen yārinya, shi-na-kwanche bākin rāme. Sai ya che, ' Abin nan kūra ta yi shi.' Sai ya wuche. Akwai wani tabki da nāmun dāji duka nan 8 su-ke-shan rua. Sai ya je nan, bābu wani rua kuma, ya dauki gōransa na māgani, ya kwālfe rua nan duka. Ya je, ya hau bisa itāche, shi-na-zamne. Sai garken gīwa ya zō, 9 zaa su shan rua. Sai ya che, ' Ke giwa ina zaa ki ? ' Ta che, ' Zaa ni ruan Lādi.' Sai ya che, ' Ruan Lādi 10 yā kafe.`
Strip check: equals the clean text. Check first: `nāmun` (the print breaks `nā-` / `-mun`); `dā zanen` (the `dā` mark); `alāgidigūa`; `kwālfe`; `Ke giwa` (no mark here).

**Para 4, scan leaf 25, printed p. 20:**
`11 Daa kin ba ni ma-chi kanwana, daa nā ba ki ruan Lādi.' Sai gīwa ta yi amai chīawa da ta chi, ' Hab ! kā gā abinda na chi, hab ! abin chiki sai tunbi.' Sai gīwa ta wuche, ta je, ta kwanta, ta na hāki. Garken bauna ya tafō, sai yārō ya che, ' Ke bauna ina zaa ki ? ' Ta che, ' Zaa ni ruan Lādi.' Ya che, ' Ruan Lādi yā kafē, daa kin ba ni ma-chi kanwana, daa nā ba ki ruan Lādi.' Sai bauna ta che, ' Hab ! kā gā abinda na chi, abin chiki sai tunbi.' Kōwane garken nāmun dāji ya zō, hakanan shi ke tanbaya su, su kuma hakanan su ke amsa masa, saanan su wuche, su je bākin rāfi, su kwanta, su-na-hāki, har nāmun dāji duka su-ka-wuche. Sauran`
Strip check: equals the clean text. Check first: `kafē` (mark on the final e, line 7 only; the p. 18 `yā kafe.` has none); `chīawa`; `kā gā` (twice); `rāfi` (it has a mark; clean `rafi`).

**Para 5, scan leaf 27, printed p. 22:**
`garken kūra. Sai su-ka-tafō, kūra wada ta chi kanwa tasa ta-na-gaba, ta-na-hamzari, ta je, ta sha rua. Sai ya che, ' Ke kūra ina zaa ki ? ' Ta che, ' Zaa ni yuan Yādi.' Ya che, ' Ruan Lādi yā kafē, daa kin ba ni ma chi kanwata daa nā ba ki ruan Lādi.' Shirū ! har sau uku, ba ta tanka ba. Sai zāki ya ji haushi, sai ya zaabura, ya kāma ta, ya tsāga ta bīū, sai yārinya ta fitō. Sai zāki ya che, ' Gā kanwarka.' Shi kua ya 12 bulbule masu rua, dōmin da ya gani kanwa tasa da rai. Sai nāmun dāji su-ka-rika 13 ribibi shan rua, mainya mainya su ka tākē kankanāna, su-ka-mutu dayawa. Sai yārō ya sabkō daka bisa, da su-ka-wātse ;`
Strip check: equals the clean text. Check first: `yuan Yādi` (the hyena's words; the `Yādi` has a mark); `tākē` (two marks); `kankanāna`; `yārō` (the print breaks `yā-` / `-rō`, so the first mark is at a line end); `wātse`; `Gā kanwarka`.

**Para 6, scan leaf 29, printed p. 24:**
`ya yi 14 ta kwāsa nāma, har ya gaji. Ya tafi wani gari ya yi 15 gayā. Su ma su-ka-kwāche nāma, har su-ka-bar shi nan. Shi ke nan. 16 Kungurus kan kūsu.`
Strip check: equals the clean text. Check first: `gayā` (final macron); `kwāche`.

### 2c. baby-witch-town (12 paragraphs; Rattray vol. 1 No. 8)

**Para 1, scan leaf 191, printed p. 162 (heading "No. 8"):**
`Wanan tātsūnīar 1 mayā che. 2 Gātanan, gātanan, ta je, ta kōmō. Wata tsōfūa ta ke da yāyanta, budūri tara, sai 3 ta je dōka dāji ta zamna. Sai wadansu yāra, samāri, su tara, su-ka-tāshi daka garinsu, su-ka-tafi gidan mayā, wurin budūri. Su-ka-je. Budūri su-ka-ba su rūa, kōwa budūransa ta ba shi rūa ya sha. Sai karaminsu, karamar budūri ta kāwō rua, ta ba shi, sai ya ki sha. Dare ya yi, kōwa budūransa ta yi tūō, ta ba shi. Su-ka-chi. Autan budūri ta yi tūō, ta kāwō ma autan samāri, sai ya ki chi. Aka che, ' Kāka, da ka zō kōwa ya chi abinchi, sai kai daia ka ki chi ? ' Ya che, ' Idan`
Strip: equals the clean text (`garinsu` joined from `gari-` / `-nsu`). Check first: `tātsūnīar` (ū and ī both); `tsōfūa`; `rūa` (marked twice, then `rua` unmarked in `kāwō rua`); `tūō`.

**Para 2, scan leaf 193, printed p. 164:**
`samāri su-ka zō gidan budūri, su-na-chin abinchi, saanan sun zama samārin banza.' Aka che, ' Gaskīa ne.' 4 Wakatin kwāna ya zō, sai kōwa duka budrua tasa ta yi masa shinfida, su-ka-kwanta, su-na-kwāna. Autan samāri 5 ya tāshi, ya 6 kunche bantu nan waninsu, ya damra ma budūri. Ya fida rigunansu, ya sainya ma budūri, ya dauki fatalōli budūri, ya damra ma 7 mazan, ya dauki zannuan 8 mātan, ya damra masu. Aka-jima, ana-kwāna, sai tsōfūa nan ta zō. Idan ta lālaba, ta gani mai-rīga da bante. Sai ta yanke, hakanan har ta yanke dīanta duka, ta kōma, ta kwanta. Sai auta kūa shi-na-ganinta, bai yi kwāna ba. Ya tāshi, ya gina`
Strip: equals the clean text. Check first: `fatalōli`; `lālaba`; `dīanta` (marked here, unmarked at p. 176 `dianta`); `mazan` (unmarked) against `mātan`.

**Para 3, scan leaf 195, printed p. 166:**
`rāmē tun daga 9 dākin da su ke kunche har dākin uwansu. Sai auta ya tāda waninsa daga kwāna. Su-ka-shiga chikin rāme, su-ka-tafi gida, su-ka-bar dīanta kunche, 10 yankaki. Da gari ya wāye, tsōfūa ta zō. Ta na murna, 11 zaa ta chin nāma, sai ta iske dīanta yankaki. Sai ta chizi hannu, dōmin haushi, sai ta 12 kyale, ta che, ' Naa rāma.' Wata rāna sai ta tafi chikin garin. Ta zama 13 magarīa, sai yāra, mutun gōma sha bīar su-ka-hau, su-na-zamne. Sai ta chire da su, ta tafi gidanta da su. Uwayen yāra su-na-kūka. Auta ya zō ya che, ' Ku bar kūka, naa kāwō maku dīanku.' Ya tafi dāji, ya gani sāniar tsōfūa nan, sai ya shiga chikin chikinta.`
Strip: equals the clean text. Check first: `rāmē` (the first `rāmē` has a mark on the final e; the later `rāme` does not); `magarīa`; `bīar`; `sāniar`.

**Para 4, scan leaf 197, printed p. 168:**
`Da sānia ta kōmō gida, ta yi kamar mai-chiki. Sai tsōfūa ta che sāniar nan tāwa, ' Idan ki haifu namiji, 14 naa yanka ki, idan ki haifi mache, naa bar ki.' Ananan, ranan, sai ta haifi mache. Ashe auta ne, ya zama dan sānia. Su-na nan, sai auta, idan tsōfūa tā yi wanke kōrai, sai ya tuma, shi fāda achiki, shi farfasa. Ranan ta wanke kōrainta, ta shainya, sai 15 maraki sānia ta tuma, ta fāda achiki, ta farfasa. Sai tsōfūa ta yi fushi, ta che yāra nan su duka su tāshi, su tafi, su kāmō shi, su yanka. Sai yāra su-ka-tāshi, su ka bi maraka. Maraka ta shēka`
Strip: equals the clean text. Check first: `tāwa`; `tā yi` (the `tā` before `yi`); `shēka` (the mark on the e); `maraki` (print spelling kept).

**Para 5, scan leaf 199, printed p. 170:**
`har chikin gari, yāra su-ka-bi ta. Sai maraka ta zama mutun, ashe auta ne. Sai ya che, ' Kōwa shi zō shi kāma dansa.' Sai kōwa ya fitō, ya kāma dansa, auta kūa sai ya tafi gidansu. Sai ta che, ' Naa kāma shi kuma.' Sai ta zama Bihilāta, ta dauki nōnō, ta kāwō chikin gari. Aka-che, kar kōwa shi dūba chikin nōnō, sai baban wan auta ya dūba, sai idānunsa ya fāda. Sai ta dauki nōnō ta, ta zama gūgūa, ta tafi da shi. Sai ya zō da wuri, ba shi gida. Aka che, ' Wata Bihilāta ta zō da nōnō, ta dauki idānu wanmu, ta tafi da su.' Sai auta ya che,`
Strip: equals the clean text. Check first: `gūgūa`; `idānunsa`; `Bihilāta`; `nōnō` (four occurrences).

**Para 6, scan leaf 201, printed p. 172:**
`' Naa karbō su.' Sai ya damra zane da fatala, ya tafi gidan tsōfūa. Da ta gane shi, ya yi kama da auta dīanta, sai ta che, ' Marhabi, marhabi.' Da auta shi kūa sai ya rika kūka, shi-na-kūka, shi-na-fadi, ' Laalātatu samāri sun zō, sun yi mani zanba, sun kashe mani wani.' Tsōfūa kūa ta-na-che autan dīanta ne, sai ta che, ' Bari kūka auta, ai mu ma, 16 muu rāma.' Ta che, ' Ai ni ma, ga idānu babansu, 17 nā kāwō.' Sai auta ta che, ' Ba ni in gani 18 uma nāma in yi wāsa da su.' Sai tsōfūa ta dauki, ta ba shi, ba ta san shi ba ne. Shi-na-wāsa da su sai ta che, ' Zamna ki dūba gida, zaa ni raafi in kōmō.' Ta dauki tūlū, ta bāda bāya.`
Strip: equals the clean text (the leaked word `back.` is the English, removed already). Check first: `Laalātatu`; `tsōfūa` (the print writes it once as `tsōfuā` at line 7, the macron over the last a: the line `Sai tsōfūa ta dau-`; I read `tsōfūā` on that line, uncertain); `tūlū`; `bāda bāya`.

**Para 7, scan leaf 203, printed p. 174:**
`Sai auta ya tāshi, ya shēka da idānun wansu, ya tafi da shi, ya bai wansu. Sai tsōfūa ta kōmō, ta che, ' Ina auta ? ' Ba ta gani auta ba, sai ta sabke rūa. Aka jima, sai yārinya ta zō, tsōfūa ta che, ' Kāwō idānu, mu dafa.' Yārinya ta che, ' Ai ba ki ba ni idānu ba.' Sai ta che, ' 19 La ila autansu ne ya zō ya rūde ni, ina-che ke che, ama bābu laifi naa kāma shi.' Ta kyale. Wata rāna auta ya tafi dāji, shi-na-farauta, sai ya gamu da tsōfūa. Ta kāma shi, ta kai gidanta, ta sainya rāme, ta rufe sai ta tafi raafi. Ta bar dīanta karama, ta che ta jiran auta kada shi gudu.`
Strip: equals the clean text. Check first: `rūde`; `rūa`; `Kāwō`; `dīanta`.

**Para 8, scan leaf 205, printed p. 176:**
`Sai ta tafi raafi. Sai auta dianta ta je wurin auta wanda ke chikin rāme, ta che, ' Auta me ka ke chi ? ' Sai shi kua ya che, ' Mīkō 20 hannu(n)ki in ba ki, abinda ni ke chi.' Sai ta mīka hannu. Sai auta ya kāma hannunta ya ja ta, ya nasa rāme. Ta-na-chiki, ta-na-kūka. Auta ya rufe ta, kaman da uw(a)nta ta rufe shi, ya dauki zane da fatala, ya damra. Shi-na nan, shi-na-wāsa, har tsōfūa ta zō. Ta che, ' In ji auta bai gudu ba.' Sai ya che, ' Shi-na-nan, bai gudu ba.' Ta dafa ruan zāfi, ya tafasa ta dauki ta che, ' Dan nema yau 21 shii gani.' Sai ta je wurin rāme, ta zuba, sai yārinya, da da ji zāfi`
Strip: equals the clean text. Check first: `Mīkō` and `mīka`; `dianta` has **no** mark here (against `dīanta` elsewhere); `ruan zāfi`; `uw(a)nta` (the print breaks `uw(a)-` / `-nta`).

**Para 9, scan leaf 207, printed p. 178:**
`ta-na-kūwa, ta-na-fadi, ' Uma ni che, uma ni che.' Auta shi-na-fadi, ' Karīa ka ke yi. Ala shi tsari uma ta haife ka, Ala tsare ta ta haife ka.' Hakanan har ta mutu. Ta dauko, ta 22 sasāre, ta nasa tukunia, ta dafa. Yārinya ta nina, ta sainya daudawa da gishiri, ta shīde tukunia, ta tsāme nāma, ta che, ' Auta tafō, kedai mu chi dan nema.' Sai ya che, ' Aa ni ba ni chi, yanzu kedai chi, ki kōshi.' Ta-na- ham ! ham ! har ta kusa chinye nāma. Sai ta rage, ta che. ' Gā nāki auta.' Auta ya che, ' Uma, idan ba ki kōshi ba, ki chainye duka,' sai ta dauki saura, ta chi. Ta rage kankane, ta aje, ta che, ' Gā nāki.'`
Strip: equals the clean text (the clean file keeps `Ta-na- ham ! ham !` with the line-end hyphen and space as printed; `kōshi` joined from `kō-` / `-shi`). Check first: `sasāre`; `shīde`; `tsāme`; `Karīa`.

**Para 10, scan leaf 209, printed p. 180:**
`Sai auta ya che, ' Yau kin chainye dīanki duka, sauran ki chi kainki.' Sai ya yāda zane, ya che, ' Kin gane ni, ni ne auta, ba ki chi na.' Sai ya shēka, ya tafō gida, ya gaya ma mutānen gidansu, ya che, ' Mu gudu.' Sai garin duka 23 ya tāshi, su-ka-gudu. Da su-ka-tafi, sai baban wansu 24 ya che yā yāda tākalminsa, ya che shi kōma, shi 25 daukō. Auta ya che, kar ka kōma. 26 Ya che, yaa kōma . Auta ya che, ' Bari ni in kōma.' Auta ya kōma, ya je, ya shiga dāki. Sai ta rufe shi, ya hau bisan dāki, ya kāma tanka. Sai ya che mata, ' Idan ki-na-sō ki chainye ni, sai ki būde mani idānu, in ji tsōrō, in fādō, ki kāma ni.' Sai ta tāda kainta bisa, ta bubūde`
Strip: equals the clean text, including the space before the full stop in `yaa kōma .` (as the clean file has it). Check first: `mutānen` (the print has `mutānen`; the clean file `mutanen`); `tākalminsa`; `tsōrō`; `bubūde`.

**Para 11, scan leaf 211, printed p. 182:**
`masa idānū. Shi kūa, akwai 27 tunka wurinsa nikake, sai ya wātsa mata ga idānu, sai ta rufe idānu. Ya sabkō, zāa shi fita, sai ta kāma kafansa, sai ya che, ' Wāwa, kin kāma itāche, ki-na-che kafa na.' Sai ta sake kafafunsa, ta kāma itāche. Sai ya fita ya kāma 28 kyaure, ya 29 kuble ya chūna ma dāki wuta. Tsōfūa ta kōne. Sai ya je, ya gaya ma sarki, kaman da su ka yi da tsōfūa, ya che, ' Mu kōma gida.' Sai su-ka-kōma gida. Sarki ya che, 'Ayi gangami birni da kauye su tāru.' Aka-yi gangami birni da kauye, duka su-ka-tāru. Sarki ya kāwō rīga dari, wandō dari, sānia dari, dōki dari,`
Strip: equals the clean text. Check first: `idānū` (the first word, final macron); `chūna`; `wandō`; `sānia`.

**Para 12, scan leaf 213, printed p. 184:**
`kōmi duka na dūnīa dari dari. 30 Ya che yā ba shi rabin gari, abin nan da aka tāra duka sarki ya che yā baiwa auta. Sai auta ya che, ' Sarki, gari, idan ba shi da 31 tsari, banza ne, ka bari agina birni, tun mutāne ba su wātse ba.' Sarki ya che, ' Bābu wanda ya iya ginin birni.' Auta ya che, ' Ni naa gina, kai kadai ka taimake ni da mutāne.' Sarki ya amsa, sai auta ya gina birni. Mafārin ginin birni ke nan, auta ya fāra, kōwa ya gani. 32 Kungurus kan kūsu.`
Strip: equals the clean text. Check first: `dūnīa`; `Mafārin`; `yā baiwa`; `tāra`.

### Whitespace and convention points found by the comparison (no letters involved)
1. lion-leopard para 3: quote spacing (above). Not corrected; the owner/reader decides whether `colonial1913` follows the print's uneven spacing or the clean file's regular `' X ... ? '`.
2. Footnote digits: the clean file writes `word 3 word` (spaces both sides); the print sets the digit raised and tight to the next word (`³ta`). Same in every tale; a convention of the clean file, not a fault.
3. Line-end hyphens: the clean file joins `Fā-` / `-tsimatan` and keeps hyphens that are part of the word. I followed it. Only `Ta-na- ham ! ham !` (baby-witch-town para 9) and `uw(a)nta` keep the print's oddity.
No paragraph differs from the clean file in a letter, hyphen, digit or full stop once macrons are removed (comparison by eye; recommend a machine run).

### Marks to check first (the ones I am least sure of)
1. `ō` versus `ŏ` or a plain `o` at line ends and after `f`/`t`: `tafō` (p. 10 l. 4; p. 170), `zō`, `kōmō`.
2. Marks on the final letter of a line: `idānū` (p. 182), `kwā-` (p. 12), `yā-` / `-rō` (p. 22), `nā-` (p. 18), `kō-` (p. 178).
3. Words that are marked in one place and not in another in the same paragraph (kept as printed, probably print inconsistency, reader to judge): `kōfa` / `kofa` (water p. 14 l. 7); `Majia` / `Mājia` (p. 14); `dīanta` / `dianta` (baby-witch-town pp. 166, 172, 174 against p. 176); `kafē` (water pp. 20, 22) against `kafe` (p. 18); `rāmē` / `rāme` (baby-witch-town p. 166); `ēnd` marks on `shēka`, `tākē`, `rāmē`, `kafē`.
4. `tsōfūā` (baby-witch-town p. 172, line 7, `Sai tsōfūā ta dau-`): the last a may carry a mark; the clean file has none.
5. `ū` inside `rūa` against `rua` and `tūō`, where the print varies by the line.

## 3. Inline footnote digits per paragraph (Hausa text)

| Tale | Para | Digits in the Hausa, in order | Where (print) |
|---|---|---|---|
| lion-leopard | 1 | 1, 2, 3 | 1 before `Gātanan`; 2 before `ya kashe`; 3 before `ta-na-ganin` |
| | 2 | 4, 5 | 4 before `kyale`; 5 before `tafia` |
| | 3 | none | |
| | 4 | 6, 7, 8 | 6 before `kwāshi`; 7 before `kūra`; 8 before `Kungurus` |
| water-of-ladi | 1 | 1, 2, 3, 4, 5 | `mahalbi 1`; `shi 2 tōshe`; `Sai 3 kūra`; `' 4 Fājimata`; `Ai 5 nā san` |
| | 2 | 6 | `na 6 yāmin` |
| | 3 | 7, 8, 9, 10 | `gani 7 alāgidigūa`; `nan 8 su-ke-shan`; `zō, 9 zaa su`; `Lādi 10 yā kafe` |
| | 4 | 11 | opens the paragraph before `Daa kin ba ni` |
| | 5 | 12, 13 | `ya 12 bulbule`; `su-ka-rika 13 ribibi` |
| | 6 | 14, 15, 16 | `yi 14 ta kwāsa`; `yi 15 gayā`; `16 Kungurus` |
| baby-witch-town | 1 | 1, 2, 3 | `tātsūnīar 1 mayā`; `2 Gātanan`; `sai 3 ta je` |
| | 2 | 4, 5, 6, 7, 8 | `4 Wakatin`; `samāri 5 ya tāshi`; `ya 6 kunche`; `ma 7 mazan`; `zannuan 8 mātan` |
| | 3 | 9, 10, 11, 12, 13 | `daga 9 dākin`; `kunche, 10 yankaki`; `11 zaa ta chin`; `ta 12 kyale`; `zama 13 magarīa` |
| | 4 | 14, 15 | `14 naa yanka ki`; `sai 15 maraki` |
| | 5 | none | |
| | 6 | 16, 17, 18 | `ma, 16 muu rāma`; `17 nā kāwō`; `gani 18 uma nāma` |
| | 7 | 19 | `' 19 La ila` |
| | 8 | 20, 21 | `Mīkō 20 hannu(n)ki`; `yau 21 shii gani` |
| | 9 | 22 | `ta 22 sasāre` |
| | 10 | 23, 24, 25, 26 | `duka 23 ya tāshi`; `wansu 24 ya che`; `shi 25 daukō`; `26 Ya che` |
| | 11 | 27, 28, 29 | `akwai 27 tunka`; `kāma 28 kyaure`; `ya 29 kuble` |
| | 12 | 30, 31, 32 | `30 Ya che`; `da 31 tsari`; `32 Kungurus` |
| dodo-magic-door | 1-5 | none in the Hausa | English markers (1)-(4) are in the English column |
| cheated-death | 1-20 | none in the Hausa | English markers (1)-(9) are in the English column (the earlier report names (1), (2) in EN 3, (3) in EN 4, (4) in EN 12, (5) at `the Rago`, (7) at `my Father's door`; the other three were not mapped) |
All digits in the three Rattray tales match the clean file's digits and positions (checked against the clean text read today). The footnote texts themselves are not printed on these pages as scanned; where they sit was not found.

## 4. Proposed editorial-note prose (replacing the code-string `editorialNotes` entries)

All three are labelled as ours or as attributed to the editor, and none is part of the telling. Wording of the quoted notes is the print's, after the OCR corrections in the earlier reports.

### dodo-magic-door
Current entry: a Python-style dict string (`{'kind': 'comparative note ...', 'leaf': 249, ...}`). Proposed `editorialNotes` entry (one string):
"Comparative note by A. J. N. Tremearne, Hausa Superstitions and Customs (1913), p. 212, lines 5-20, printed under a rule after the end of the tale. It is the editor's note, not part of the telling, and is shown as an attributed note. Printed text: 'In a variant (L.T.H. ii, 16) a Man and his Wife and Children have to go to the forest and eat herbs because they are so poor. The Wife finds a way of catching Guinea-Fowls, but the Husband ruins it. She then tricks Elephants into supplying her with Fish, but the Husband again interferes with disastrous results. Then she finds Dodo's house, and sees him come up, and say " Baram," and the door opens. When he has entered, he says " Zarga gungun," and the door closes again. She does the same for a week, and steals Dodo's food, but when the Husband goes, he is caught. Dodo makes him show him where his Family is, and he takes all of them to his house, intending to eat them, but the Wife hides herself and her Family in a Mouse-hole, and saves their lives, the end of the tale resembling that of F.-L. 24.' Reading notes (agent-checked, not reviewed): '16' was read as 'i6' by the OCR; the last letter of 'F.-L.' is damaged in the scan and reads as L (likely); the abbreviations are Tremearne's."
Scan: `.cache/scans/cu31924026472278/leaf-0249.jpg` (EN p. 212).

### cheated-death
Current entry: a Python-style dict string (`{'printedPage': 'EN p. 446', 'lines': '25-35', 'leaf': '497', ...}`). Proposed:
"Comparative note by A. J. N. Tremearne, Hausa Superstitions and Customs (1913), p. 446, lines 25-35, printed after the end of the tale. It is the editor's note, not part of the telling, and is shown as an attributed note. Printed text: 'In a Sierra Leone story (Cronise and Ward, page 292) a Girl and her Dog go with the Ghosts to their country—which was far away on the other side of a big, big valley—and the Ghosts disappear one by one, until she is left alone with the one whom she has followed, and his house is furthest away. The Ghosts come and try to kill her, but she is saved by her Dog—which can see " dem die pusson "—on condition that she never calls him " Dog " again. All goes well for a time after their return, but one day she uses the word in a fit of anger, and falls dead.' Reading notes (agent-checked, not reviewed): the dashes are printed unspaced; a stray mark before 'which' is a speck; the running head 'THE CANNIBAL KING 447' that follows in the OCR is the head of p. 447 and is not text. The Sierra Leone dialect ('dem die pusson') is the print's own; it is quoted, not our wording."
Scan: `.cache/scans/cu31924026472278/leaf-0497.jpg` (EN p. 446). Line range 25-35 as in the earlier report; the dash lines I counted as 27-33 (plus or minus one).

### water-of-ladi (the stale note)
Current `editorialNotes[0]` says "asPrinted keeps the print's macrons, superscript markers and the shape of the quotation marks as seen ... line breaks are shown as ' | '. These are the only fields in this file that carry macrons ...". It is stale for two reasons I can see: it describes an `asPrinted` field and `refrains` array that live in `corpus/proofread/water-of-ladi.proposals.json` (`refrains`, `refrainNote`) and are not in the clean file; and it says only those fields carry macrons, which stops being true if the macron proposal in part 2 is applied to `colonial1913` (the domain steering file already says to preserve Rattray's print macrons in `colonial1913`).
Proposed replacement (one string):
"Print marks: the Hausa of this tale (Rattray, Hausa Folk-Lore, 1913, vol. 2, No. 23, pp. 14-24) marks long vowels with macrons, as the other Rattray tales do. Whether `colonial1913` carries them follows the owner's decision on the macron list in corpus/proofread/clean-file-fixes-2026-11-25.md (the domain steering file says Rattray's print macrons are kept in colonial1913 and normalised only in `ha`). The refrain lines as printed, with macrons and line breaks, are kept in the proofread proposals file, not here. The pages do not say whether the refrain ('Fātsimatan, Fātsimatan, Māgira ...') is sung; whether it is a chant (`isChant`) is for the tale compiler and the Hausa reader to decide. This note is ours, not part of the telling."
If the owner rejects the macrons, drop the second sentence and the "as the other Rattray tales do" clause; the rest stays true.

## Open points for the owner / Hausa reader (not decided here)
1. Macrons in `colonial1913` for the three Rattray tales: steering says keep; this file proposes the text; the clean file has none today. Record any decision in `docs/spec-issues.md` (I cannot write there).
2. A machine run of the macron strip over this file's 22 paragraphs against the clean file, to confirm the by-eye result.
3. Page-field and `against` fixes in part 1 (lion-leopard para 1 leaf; dodo-magic-door 1, 3, 5; cheated-death 2, 6, 10, 15, plus 7 and 16 which I noticed).
4. Every "check first" mark in part 2.

Commands run in this session: none that fetched (the images were already in `.cache/scans/`); I used only the file tools to read images and files. `node -e` was refused by the profile and not retried.
