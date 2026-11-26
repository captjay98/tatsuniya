# water-of-ladi: modern Boko change list (agent-drafted, agent-checked, not reviewed)
#
# Format: one line per beat, "<n>: print -> modern; print -> modern". Spelling only; same words, same order.
# Beat split follows corpus/align/water-of-ladi.json (19 beats: paragraph 1 = beats 1-5, paragraph 2 = 6-7, paragraph 3 = 8-11, paragraph 4 = 12-13, paragraph 5 = 14-17, paragraph 6 = 18-19).
# Changes made (Hausa reader to confirm each): ch -> c (che -> ce, chi -> ci, wuche -> wuce, mache -> mace, itache -> itace, ma-chi -> ma-ci), hooked letters (kofa -> ƙofa, dauki -> ɗauki), rua/ruan -> ruwa/ruwan, daka -> daga, biu -> biyu.
# Print macrons (Rattray's length marks, owner ruling 24 Nov 2026) are kept in colonial1913 and the left side of every change is the print word exactly as printed, with its macrons. The compiler does not strip macrons by itself (src/lib/compile-tale.js has no macron handling), so every macron-bearing word has its own entry mapping it to the standard Modern Boko spelling without the mark (bīū -> biyu, kōfa -> ƙofa, the rest the same word with the macron removed). Nothing else is changed in those words.
# Footnote markers 1-16 removed from ha by owner ruling 26 Nov 2026; kept in colonial1913. Each is a per-beat "<digit> -> ∅" entry. The print's spaced quotation marks and the stray "che." under the title (beat 1) are left exactly as printed, in colonial1913 and in ha (no change is listed for it); it is open question 1 for the Hausa reader. Capital "Ruan" is listed separately from "ruan" (the matcher is case-sensitive).
# UNSURE, print form kept in ha (macron removed only), for the Hausa reader: diansa, mahalbi, tsakar, kaia, toshe, Fajimata, Majia, buje, gai, karbo, yamin, hadie, kara, kokari, goransa, alagidigua, zanen, kwanche (in shi-na-kwanche), shi-na-tafia, tafia, kwalfe, zamne, zaa (za a?), kafe, chiawa (ciyawa?), chiki, tunbi (tumbi?), tanbaya, saanan, daa, kua, bulbule, zaabura, ribibi, mainya, take, kankanana, dayawa, sabko, gaya, kwasa, kwache, Kungurus, kusu, yuan Yadi (print as is, the hyena's words), ma chi, kanwata.
# Not changed anywhere: no word was added, dropped, reordered or replaced by a different word.

1: 1 -> ∅; tātsuniar -> tatsuniar; Lādi -> Ladi; ruan -> ruwan; dāji -> daji; bīū -> biyu
2: 2 -> ∅; mache -> mace; tōshe -> toshe; bākin -> bakin; kōfa -> ƙofa; dauki -> ɗauki
3: tafō -> tafo; daka -> daga; dāji -> daji; che -> ce; Fātsimatan -> Fatsimatan; Māgira -> Magira; būde -> bude; kōfa -> ƙofa; kofa -> ƙofa; gīwar -> giwar; fitō -> fito
4: kūra -> kura; dāji -> daji
5: 3 -> ∅; 4 -> ∅; 5 -> ∅; kūra -> kura; zō -> zo; che -> ce; Fājimata -> Fajimata; būje -> buje; kōfa -> ƙofa; Mājia -> Majia; būde -> bude; gīwa -> giwa; yārinya -> yarinya; nā -> na
6: 6 -> ∅; kūra -> kura; kōma -> koma; zāki -> zaki; karbō -> karbo; māgani -> magani; yāmin -> yamin; bāki -> baki; zō -> zo; che -> ce; Fātsimatan -> Fatsimatan; Māgira -> Magira; būde -> bude; kōfa -> ƙofa; gīwar -> giwar; yārinya -> yarinya; kāme -> kame
7: yārinya -> yarinya; kōmō -> komo; daka -> daga; dāji -> daji; che -> ce; Fātsimatan -> Fatsimatan; Māgira -> Magira; būde -> bude; kōfa -> ƙofa; gīwar -> giwar; shirū -> shiru; kāra -> kara
8: kōkari -> kokari; būde -> bude; kōfa -> ƙofa; yārinya -> yarinya
9: 7 -> ∅; dauki -> ɗauki; gōransa -> goransa; bākin -> bakin; rāmen -> ramen; kūra -> kura; alāgidigūa -> alagidigua; dā -> da; yārinya -> yarinya; rāme -> rame; che -> ce; wuche -> wuce
10: 8 -> ∅; nāmun -> namun; dāji -> daji; rua -> ruwa; bābu -> babu; dauki -> ɗauki; gōransa -> goransa; māgani -> magani; kwālfe -> kwalfe; itāche -> itace
11: 9 -> ∅; 10 -> ∅; gīwa -> giwa; zō -> zo; che -> ce; rua -> ruwa; ruan -> ruwan; Ruan -> Ruwan; Lādi -> Ladi; yā -> ya
12: 11 -> ∅; Lādi -> Ladi; nā -> na; gīwa -> giwa; chīawa -> chiawa; chi -> ci; kā -> ka; gā -> ga; hāki -> haki; wuche -> wuce; ruan -> ruwan; ma-chi -> ma-ci
13: tafō -> tafo; yārō -> yaro; che -> ce; ruan -> ruwan; Lādi -> Ladi; Ruan -> Ruwan; yā -> ya; kafē -> kafe; ma-chi -> ma-ci; nā -> na; chi -> ci; kā -> ka; gā -> ga; Kōwane -> Kowane; nāmun -> namun; dāji -> daji; zō -> zo; wuche -> wuce; bākin -> bakin; rāfi -> rafi; su-na-hāki -> su-na-haki; su-ka-wuche -> su-ka-wuce
14: kūra -> kura; su-ka-tafō -> su-ka-tafo; chi -> ci; rua -> ruwa
15: che -> ce; kūra -> kura; Yādi -> Yadi; ruan -> ruwan; Ruan -> Ruwan; Lādi -> Ladi; yā -> ya; kafē -> kafe; chi -> ci; nā -> na; Shirū -> Shiru
16: 12 -> ∅; zāki -> zaki; kāma -> kama; tsāga -> tsaga; bīū -> biyu; yārinya -> yarinya; fitō -> fito; che -> ce; Gā -> Ga; rua -> ruwa; dōmin -> domin
17: 13 -> ∅; nāmun -> namun; dāji -> daji; rua -> ruwa; tākē -> take; kankanāna -> kankanana; yārō -> yaro; sabkō -> sabko; daka -> daga; su-ka-wātse -> su-ka-watse
18: 14 -> ∅; 15 -> ∅; kwāsa -> kwasa; nāma -> nama; gayā -> gaya; su-ka-kwāche -> su-ka-kwache
19: 16 -> ∅; kūsu -> kusu
