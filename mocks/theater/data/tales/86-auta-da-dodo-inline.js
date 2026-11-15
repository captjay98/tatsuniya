window.TATSUNIYA_INITIAL_TALE = {
  "schemaVersion": 2,
  "id": "auta-dodo",
  "slug": "auta-dodo",
  "number": 86,
  "shortId": "86",
  "roman": "LXXXVI",
  "night": 3,
  "status": "retelling-draft",
  "title": {
    "ha": "Yadda Auta Ya Kashe Dodo",
    "en": "How Auta Killed Dodo"
  },
  "source": {
    "collection": "tremearne-1913-1914",
    "work": "Hausa Superstitions and Customs (1913) & Hausa Folk-Tales (1914)",
    "author": "Hausa oral tradition (recorded in Northern Nigeria)",
    "collectorTranslator": "A. J. N. Tremearne",
    "year": 1913,
    "hausaYear": 1914,
    "story": 86,
    "pages": "EN pp. 408–410 · HA p. 151",
    "hasAjami": false,
    "scans": {
      "primary": "https://archive.org/details/cu31924026472278/page/n435/mode/1up",
      "hausa": "https://archive.org/details/cu31924026919518/page/n165/mode/1up"
    }
  },
  "narrator": {
    "name": "Lead Human Narrator (recording pending · text cadence preview)",
    "dialect": "Kano",
    "year": 2026
  },
  "review": {
    "status": "retelling-draft",
    "by": null,
    "date": null,
    "haSha256": "e1e08c81afa2459b4fc4719518dac75b0a6ff7afc7097ca50b5fa53700fa5db8",
    "needsNativeReview": true,
    "linguistToneReviewed": false,
    "note": "Unabridged 6-paragraph main telling from Tremearne Story 86 (1914 Hausa p. 151; 1913 English pp. 408–410, variant appendix stripped). Modern Kano Boko spelling is a draft awaiting native reviewer sign-off."
  },
  "contentNotes": [
    "killing",
    "monster threat (Dodo)",
    "historical references to slavery and royal marriage in the reward closing"
  ],
  "fright": {
    "level": "full-dark",
    "dread": [
      0.22,
      0.45,
      0.75,
      0.94,
      0.28,
      0.06
    ],
    "silenceBefore": [
      3,
      4
    ],
    "interactive": "seven-stones",
    "shock": {
      "beat": 4,
      "once": true
    }
  },
  "scenes": {
    "courtyard": {
      "id": "courtyard",
      "label": "Scene 1 · Old Woman's Compound & Grain-Bins",
      "src": "./art/tale-29-cow.jpg",
      "artSize": {
        "w": 1376,
        "h": 768
      },
      "layers": [
        {
          "role": "bg",
          "src": "./art/tale-29-cow.jpg",
          "depth": 0.35
        },
        {
          "role": "mid",
          "id": "svg-courtyard-mid",
          "depth": 0.75
        },
        {
          "role": "fg",
          "id": "plane-fg",
          "depth": 1.25
        }
      ],
      "alt": "Dusk Hausa mud-walled compound with grain-bins (rumbu) and an earthen lamp burning in the doorway"
    },
    "lair": {
      "id": "lair",
      "label": "Scene 2 · The Zaure Porch & Dodo in the Dark",
      "src": "./art/tale-29-dodo.jpg",
      "artSize": {
        "w": 1376,
        "h": 768
      },
      "layers": [
        {
          "role": "bg",
          "src": "./art/tale-29-dodo.jpg",
          "depth": 0.35
        },
        {
          "role": "mid-threat",
          "id": "dodo-threat-plane",
          "depth": 0.75,
          "revealInDark": true
        },
        {
          "role": "fg",
          "id": "plane-fg",
          "depth": 1.25
        }
      ],
      "alt": "Darkened mud ruin and thorn trees at night where the horned Dodo stoops toward the entrance porch"
    },
    "dawn": {
      "id": "dawn",
      "label": "Scene 3 · Hearth Embers & Dawn Assembly",
      "src": "./art/tale-29-ember.jpg",
      "artSize": {
        "w": 1376,
        "h": 768
      },
      "layers": [
        {
          "role": "bg",
          "src": "./art/tale-29-ember.jpg",
          "depth": 0.35
        },
        {
          "role": "fg",
          "id": "plane-fg",
          "depth": 1.25
        }
      ],
      "alt": "Seven glowing hearthstones in the compound fire as dawn light breaks over the town"
    }
  },
  "beats": [
    {
      "n": 1,
      "sceneId": "courtyard",
      "artFocus": [
        0.44,
        0.5
      ],
      "artZoom": 1.04,
      "monster": false,
      "isChant": false,
      "isHikima": false,
      "ha": "Wani Dodo ya zo gari, yana kuka, yana cewa: ‘A garin nan wane ne ni?’ Duk gari sun ɓuya. Sai dare ya yi kuma, su duka sun ɓuya a cikin rumbu.",
      "colonial1913": "Wanni Dodo ya zo gari, yana kuka, yana chewa “A garin nan wane ni?” Duk gari sun boya. Sai dare ya yi kuma, su duk sun boya achikkin rafoniya.",
      "en": "A certain Dodo came to the town, and began calling out \"In this town who is able to fight with me?\" And the whole of the People hid, and at night they even lay in the grain-binns.",
      "sourcePage": "HA p. 151 · EN p. 409",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (Hausa)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, p. 409 (English)",
        "ajamiBox": {
          "left": 10,
          "top": 12,
          "width": 80,
          "height": 11
        },
        "textBox": {
          "left": 10,
          "top": 8,
          "width": 80,
          "height": 12
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Wani",
          "t0": 0,
          "t1": 0.22
        },
        {
          "w": "Dodo",
          "t0": 0.22,
          "t1": 0.44
        },
        {
          "w": "ya",
          "t0": 0.44,
          "t1": 0.66
        },
        {
          "w": "zo",
          "t0": 0.66,
          "t1": 0.88
        },
        {
          "w": "gari,",
          "t0": 0.88,
          "t1": 1.16
        },
        {
          "w": "yana",
          "t0": 1.16,
          "t1": 1.38
        },
        {
          "w": "kuka,",
          "t0": 1.38,
          "t1": 1.65
        },
        {
          "w": "yana",
          "t0": 1.65,
          "t1": 1.87
        },
        {
          "w": "cewa:",
          "t0": 1.87,
          "t1": 2.15
        },
        {
          "w": "‘A",
          "t0": 2.15,
          "t1": 2.37
        },
        {
          "w": "garin",
          "t0": 2.37,
          "t1": 2.65
        },
        {
          "w": "nan",
          "t0": 2.65,
          "t1": 2.87
        },
        {
          "w": "wane",
          "t0": 2.87,
          "t1": 3.09
        },
        {
          "w": "ne",
          "t0": 3.09,
          "t1": 3.31
        },
        {
          "w": "ni?’",
          "t0": 3.31,
          "t1": 3.53
        },
        {
          "w": "Duk",
          "t0": 3.53,
          "t1": 3.75
        },
        {
          "w": "gari",
          "t0": 3.75,
          "t1": 3.97
        },
        {
          "w": "sun",
          "t0": 3.97,
          "t1": 4.19
        },
        {
          "w": "ɓuya.",
          "t0": 4.19,
          "t1": 4.47
        },
        {
          "w": "Sai",
          "t0": 4.47,
          "t1": 4.69
        },
        {
          "w": "dare",
          "t0": 4.69,
          "t1": 4.91
        },
        {
          "w": "ya",
          "t0": 4.91,
          "t1": 5.13
        },
        {
          "w": "yi",
          "t0": 5.13,
          "t1": 5.35
        },
        {
          "w": "kuma,",
          "t0": 5.35,
          "t1": 5.63
        },
        {
          "w": "su",
          "t0": 5.63,
          "t1": 5.85
        },
        {
          "w": "duka",
          "t0": 5.85,
          "t1": 6.07
        },
        {
          "w": "sun",
          "t0": 6.07,
          "t1": 6.29
        },
        {
          "w": "ɓuya",
          "t0": 6.29,
          "t1": 6.51
        },
        {
          "w": "a",
          "t0": 6.51,
          "t1": 6.73
        },
        {
          "w": "cikin",
          "t0": 6.73,
          "t1": 7.01
        },
        {
          "w": "rumbu.",
          "t0": 7.01,
          "t1": 7.34
        }
      ],
      "notes": [
        {
          "w": "Dodo",
          "pos": "noun",
          "gloss": "Man-eating bush monster or ogre of Hausa night tales.",
          "diff1913": "1914 'Wanni Dodo' -> modern 'Wani Dodo' (single n)."
        },
        {
          "w": "ɓuya.",
          "pos": "verb",
          "gloss": "Hid themselves away in terror.",
          "diff1913": "1914 'boya' -> modern 'ɓuya' (implosive hooked ɓ)."
        },
        {
          "w": "rumbu.",
          "pos": "noun",
          "gloss": "Earthen compound grain-bins (1914 dialect: rafoniya).",
          "diff1913": "1914 'achikkin rafoniya' -> modern 'a cikin rumbu / rufauniya'."
        }
      ],
      "hotspots": [
        {
          "id": "granary-bins",
          "x": 0.44,
          "y": 0.42,
          "r": 0.14,
          "label": {
            "ha": "Rumbu (Rafoniya)",
            "en": "Earthen Grain-Bins"
          },
          "note": "Townspeople hid inside the mud-walled grain-bins (rafoniya / rumbu) when Dodo roared through the night."
        },
        {
          "id": "compound-lamp",
          "x": 0.16,
          "y": 0.72,
          "r": 0.14,
          "label": {
            "ha": "Fitilar Tsohuwa",
            "en": "Old Woman's Hearth Lamp"
          },
          "note": "Only the Old Woman's doorway lamp remained lit when young Auta arrived in the town."
        }
      ]
    },
    {
      "n": 2,
      "sceneId": "dawn",
      "artFocus": [
        0.54,
        0.56
      ],
      "artZoom": 1.12,
      "monster": false,
      "isChant": false,
      "isHikima": false,
      "ha": "Sai wani yaro, wai shi Auta, ya ji labari, ya zo, ya kwanta a gidan wata tsohuwa. Dare ya yi, Dodo ya ce: ‘Wane ne kamana a garin nan?’ Yaro ya ce: ‘Ni ne kamanka.’ Tsohuwa ta ce: ‘Kai yaro, ka haukace ne? Shiga ɗaki ka ɓuya, ga Dodo ya zo.’ Ya ce mata: ‘Ki yi barci abinki.’ Ya tsinci dutse guda bakwai, ya sa a wuta. Dodo na magana, yaro na amsa, har Dodo ya zo kusa da ƙofar zaure.",
      "colonial1913": "Sai wanni yaro, wai shi Auta, ya ji labari, ya 20, ya kwanta a gidan wota tsofuwa. Dare ya yi, Dodo ya che “Wane kamana a gari nan?” Yaro ya che “Ni ne kamanka.” Kamacha ta che “Kai yaro, ka hauka ne? Shiga daki ka boya, ga Dodo ya zo.” Ya che mata “ Ki yi barchi abinki.” Ya tsinsti dutsi guda bakwai, ya sa wuta. Dodo na magana, yaro na amsa, har Dodo ya zo kussa ga kofan zaure.",
      "en": "Now a certain boy called Auta [Little Mite] heard about this, and he came and stopped at the house of an Old Woman in the town. And when night came, and Dodo was calling out \"Who is my equal in this town?\" Auta said \"I am.\" But the Old Woman said \"Are you mad, Boy? Come into the house quickly, Dodo is coming.\" But Auta said \"You go to sleep in peace.\" Then he picked up seven stones, and put them in the fire, and Dodo was calling out, and Auta answering back, until at last Dodo came up close to the door!",
      "sourcePage": "HA p. 151 · EN p. 409",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (lines 4–12)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, p. 409 (para. 2)",
        "ajamiBox": {
          "left": 10,
          "top": 22,
          "width": 80,
          "height": 18
        },
        "textBox": {
          "left": 10,
          "top": 19,
          "width": 80,
          "height": 22
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Sai",
          "t0": 0,
          "t1": 0.22
        },
        {
          "w": "wani",
          "t0": 0.22,
          "t1": 0.44
        },
        {
          "w": "yaro,",
          "t0": 0.44,
          "t1": 0.72
        },
        {
          "w": "wai",
          "t0": 0.72,
          "t1": 0.94
        },
        {
          "w": "shi",
          "t0": 0.94,
          "t1": 1.16
        },
        {
          "w": "Auta,",
          "t0": 1.16,
          "t1": 1.44
        },
        {
          "w": "ya",
          "t0": 1.44,
          "t1": 1.66
        },
        {
          "w": "ji",
          "t0": 1.66,
          "t1": 1.88
        },
        {
          "w": "labari,",
          "t0": 1.88,
          "t1": 2.26
        },
        {
          "w": "ya",
          "t0": 2.26,
          "t1": 2.48
        },
        {
          "w": "zo,",
          "t0": 2.48,
          "t1": 2.7
        },
        {
          "w": "ya",
          "t0": 2.7,
          "t1": 2.92
        },
        {
          "w": "kwanta",
          "t0": 2.92,
          "t1": 3.25
        },
        {
          "w": "a",
          "t0": 3.25,
          "t1": 3.47
        },
        {
          "w": "gidan",
          "t0": 3.47,
          "t1": 3.75
        },
        {
          "w": "wata",
          "t0": 3.75,
          "t1": 3.97
        },
        {
          "w": "tsohuwa.",
          "t0": 3.97,
          "t1": 4.41
        },
        {
          "w": "Dare",
          "t0": 4.41,
          "t1": 4.63
        },
        {
          "w": "ya",
          "t0": 4.63,
          "t1": 4.85
        },
        {
          "w": "yi,",
          "t0": 4.85,
          "t1": 5.07
        },
        {
          "w": "Dodo",
          "t0": 5.07,
          "t1": 5.29
        },
        {
          "w": "ya",
          "t0": 5.29,
          "t1": 5.51
        },
        {
          "w": "ce:",
          "t0": 5.51,
          "t1": 5.73
        },
        {
          "w": "‘Wane",
          "t0": 5.73,
          "t1": 6.01
        },
        {
          "w": "ne",
          "t0": 6.01,
          "t1": 6.23
        },
        {
          "w": "kamana",
          "t0": 6.23,
          "t1": 6.56
        },
        {
          "w": "a",
          "t0": 6.56,
          "t1": 6.78
        },
        {
          "w": "garin",
          "t0": 6.78,
          "t1": 7.06
        },
        {
          "w": "nan?’",
          "t0": 7.06,
          "t1": 7.33
        },
        {
          "w": "Yaro",
          "t0": 7.33,
          "t1": 7.55
        },
        {
          "w": "ya",
          "t0": 7.55,
          "t1": 7.77
        },
        {
          "w": "ce:",
          "t0": 7.77,
          "t1": 7.99
        },
        {
          "w": "‘Ni",
          "t0": 7.99,
          "t1": 8.21
        },
        {
          "w": "ne",
          "t0": 8.21,
          "t1": 8.43
        },
        {
          "w": "kamanka.’",
          "t0": 8.43,
          "t1": 8.92
        },
        {
          "w": "Tsohuwa",
          "t0": 8.92,
          "t1": 9.3
        },
        {
          "w": "ta",
          "t0": 9.3,
          "t1": 9.52
        },
        {
          "w": "ce:",
          "t0": 9.52,
          "t1": 9.74
        },
        {
          "w": "‘Kai",
          "t0": 9.74,
          "t1": 9.96
        },
        {
          "w": "yaro,",
          "t0": 9.96,
          "t1": 10.24
        },
        {
          "w": "ka",
          "t0": 10.24,
          "t1": 10.46
        },
        {
          "w": "haukace",
          "t0": 10.46,
          "t1": 10.85
        },
        {
          "w": "ne?",
          "t0": 10.85,
          "t1": 11.07
        },
        {
          "w": "Shiga",
          "t0": 11.07,
          "t1": 11.35
        },
        {
          "w": "ɗaki",
          "t0": 11.35,
          "t1": 11.57
        },
        {
          "w": "ka",
          "t0": 11.57,
          "t1": 11.79
        },
        {
          "w": "ɓuya,",
          "t0": 11.79,
          "t1": 12.06
        },
        {
          "w": "ga",
          "t0": 12.06,
          "t1": 12.28
        },
        {
          "w": "Dodo",
          "t0": 12.28,
          "t1": 12.5
        },
        {
          "w": "ya",
          "t0": 12.5,
          "t1": 12.72
        },
        {
          "w": "zo.’",
          "t0": 12.72,
          "t1": 12.94
        },
        {
          "w": "Ya",
          "t0": 12.94,
          "t1": 13.16
        },
        {
          "w": "ce",
          "t0": 13.16,
          "t1": 13.38
        },
        {
          "w": "mata:",
          "t0": 13.38,
          "t1": 13.66
        },
        {
          "w": "‘Ki",
          "t0": 13.66,
          "t1": 13.88
        },
        {
          "w": "yi",
          "t0": 13.88,
          "t1": 14.1
        },
        {
          "w": "barci",
          "t0": 14.1,
          "t1": 14.38
        },
        {
          "w": "abinki.’",
          "t0": 14.38,
          "t1": 14.82
        },
        {
          "w": "Ya",
          "t0": 14.82,
          "t1": 15.04
        },
        {
          "w": "tsinci",
          "t0": 15.04,
          "t1": 15.37
        },
        {
          "w": "dutse",
          "t0": 15.37,
          "t1": 15.64
        },
        {
          "w": "guda",
          "t0": 15.64,
          "t1": 15.86
        },
        {
          "w": "bakwai,",
          "t0": 15.86,
          "t1": 16.25
        },
        {
          "w": "ya",
          "t0": 16.25,
          "t1": 16.47
        },
        {
          "w": "sa",
          "t0": 16.47,
          "t1": 16.69
        },
        {
          "w": "a",
          "t0": 16.69,
          "t1": 16.91
        },
        {
          "w": "wuta.",
          "t0": 16.91,
          "t1": 17.18
        },
        {
          "w": "Dodo",
          "t0": 17.18,
          "t1": 17.4
        },
        {
          "w": "na",
          "t0": 17.4,
          "t1": 17.62
        },
        {
          "w": "magana,",
          "t0": 17.62,
          "t1": 18.01
        },
        {
          "w": "yaro",
          "t0": 18.01,
          "t1": 18.23
        },
        {
          "w": "na",
          "t0": 18.23,
          "t1": 18.45
        },
        {
          "w": "amsa,",
          "t0": 18.45,
          "t1": 18.72
        },
        {
          "w": "har",
          "t0": 18.72,
          "t1": 18.94
        },
        {
          "w": "Dodo",
          "t0": 18.94,
          "t1": 19.16
        },
        {
          "w": "ya",
          "t0": 19.16,
          "t1": 19.38
        },
        {
          "w": "zo",
          "t0": 19.38,
          "t1": 19.6
        },
        {
          "w": "kusa",
          "t0": 19.6,
          "t1": 19.82
        },
        {
          "w": "da",
          "t0": 19.82,
          "t1": 20.04
        },
        {
          "w": "ƙofar",
          "t0": 20.04,
          "t1": 20.31
        },
        {
          "w": "zaure.",
          "t0": 20.31,
          "t1": 20.64
        }
      ],
      "notes": [
        {
          "w": "Auta,",
          "pos": "proper noun",
          "gloss": "The youngest-born child ('Little Mite'), traditional fearless hero of Hausa tales.",
          "diff1913": "1914 OCR 'ya 20' -> corrected to 'ya zo' from the 1914 page scan."
        },
        {
          "w": "dutse",
          "pos": "noun",
          "gloss": "Stone; Auta places seven stones into the hearth fire to heat red-hot.",
          "diff1913": "1914 'Ya tsinsti dutsi guda bakwai' -> modern 'Ya tsinci dutse guda bakwai'."
        },
        {
          "w": "wuta.",
          "pos": "noun",
          "gloss": "Fire; hearth embers where the seven stones glow red-hot.",
          "diff1913": "1914 'kussa ga kofan zaure' -> modern 'kusa da ƙofar zaure' (hooked ƙ)."
        }
      ],
      "hotspots": [
        {
          "id": "seven-hearthstones",
          "x": 0.48,
          "y": 0.62,
          "r": 0.16,
          "label": {
            "ha": "Dutse Bakwai a Wuta",
            "en": "Seven Stones in the Fire"
          },
          "note": "Auta gathers seven stones and sets them in the hearth fire while answering Dodo's challenge across the dark town."
        },
        {
          "id": "zaure-threshold",
          "x": 0.76,
          "y": 0.44,
          "r": 0.15,
          "label": {
            "ha": "Ƙofar Zaure",
            "en": "The Zaure Porch Door"
          },
          "note": "Dodo follows Auta's voice through the night until he stands directly outside the compound entrance porch (zaure)."
        }
      ]
    },
    {
      "n": 3,
      "sceneId": "lair",
      "artFocus": [
        0.68,
        0.36
      ],
      "artZoom": 1.12,
      "monster": true,
      "isChant": false,
      "isHikima": false,
      "ha": "Dodo ya ce: ‘Wane ne ni?’ Yaro ya ce: ‘Ga ni.’ Dodo ya sunkuya, zai shiga zaure ya kama yaro. Yaro ya ɗauki dutse ɗaya ya jefa masa a baki. Dodo ya haɗiye, ya koma a waje ya tsaya.",
      "colonial1913": "Dodo ya che “ Wane ni?” Yaro ya che “Ga ni.” Dodo ya sunkwiya, zaya shiga zaure kaman yaro. Yaro ya dauke dutsi daya ya jefa mashi a baki. Dodo ya hadiye, ya koma awoje ya tsaya.",
      "en": "Then Dodo said \"Where is he who is equal to me?\" And Auta replied \"See me.\" Then Dodo stooped down, so that he might enter the porch to seize Auta, but Auta took one of the stones and threw it into his mouth, and when Dodo had swallowed it, he went outside again and stood up.",
      "sourcePage": "HA p. 151 · EN p. 409",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (lines 13–16)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, p. 409 (para. 3)",
        "ajamiBox": {
          "left": 10,
          "top": 40,
          "width": 80,
          "height": 11
        },
        "textBox": {
          "left": 10,
          "top": 41,
          "width": 80,
          "height": 13
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Dodo",
          "t0": 0,
          "t1": 0.22
        },
        {
          "w": "ya",
          "t0": 0.22,
          "t1": 0.44
        },
        {
          "w": "ce:",
          "t0": 0.44,
          "t1": 0.66
        },
        {
          "w": "‘Wane",
          "t0": 0.66,
          "t1": 0.94
        },
        {
          "w": "ne",
          "t0": 0.94,
          "t1": 1.16
        },
        {
          "w": "ni?’",
          "t0": 1.16,
          "t1": 1.38
        },
        {
          "w": "Yaro",
          "t0": 1.38,
          "t1": 1.6
        },
        {
          "w": "ya",
          "t0": 1.6,
          "t1": 1.82
        },
        {
          "w": "ce:",
          "t0": 1.82,
          "t1": 2.04
        },
        {
          "w": "‘Ga",
          "t0": 2.04,
          "t1": 2.26
        },
        {
          "w": "ni.’",
          "t0": 2.26,
          "t1": 2.48
        },
        {
          "w": "Dodo",
          "t0": 2.48,
          "t1": 2.7
        },
        {
          "w": "ya",
          "t0": 2.7,
          "t1": 2.92
        },
        {
          "w": "sunkuya,",
          "t0": 2.92,
          "t1": 3.36
        },
        {
          "w": "zai",
          "t0": 3.36,
          "t1": 3.58
        },
        {
          "w": "shiga",
          "t0": 3.58,
          "t1": 3.85
        },
        {
          "w": "zaure",
          "t0": 3.85,
          "t1": 4.13
        },
        {
          "w": "ya",
          "t0": 4.13,
          "t1": 4.35
        },
        {
          "w": "kama",
          "t0": 4.35,
          "t1": 4.57
        },
        {
          "w": "yaro.",
          "t0": 4.57,
          "t1": 4.85
        },
        {
          "w": "Yaro",
          "t0": 4.85,
          "t1": 5.07
        },
        {
          "w": "ya",
          "t0": 5.07,
          "t1": 5.29
        },
        {
          "w": "ɗauki",
          "t0": 5.29,
          "t1": 5.57
        },
        {
          "w": "dutse",
          "t0": 5.57,
          "t1": 5.85
        },
        {
          "w": "ɗaya",
          "t0": 5.85,
          "t1": 6.07
        },
        {
          "w": "ya",
          "t0": 6.07,
          "t1": 6.29
        },
        {
          "w": "jefa",
          "t0": 6.29,
          "t1": 6.51
        },
        {
          "w": "masa",
          "t0": 6.51,
          "t1": 6.73
        },
        {
          "w": "a",
          "t0": 6.73,
          "t1": 6.95
        },
        {
          "w": "baki.",
          "t0": 6.95,
          "t1": 7.23
        },
        {
          "w": "Dodo",
          "t0": 7.23,
          "t1": 7.45
        },
        {
          "w": "ya",
          "t0": 7.45,
          "t1": 7.67
        },
        {
          "w": "haɗiye,",
          "t0": 7.67,
          "t1": 8.05
        },
        {
          "w": "ya",
          "t0": 8.05,
          "t1": 8.27
        },
        {
          "w": "koma",
          "t0": 8.27,
          "t1": 8.49
        },
        {
          "w": "a",
          "t0": 8.49,
          "t1": 8.71
        },
        {
          "w": "waje",
          "t0": 8.71,
          "t1": 8.93
        },
        {
          "w": "ya",
          "t0": 8.93,
          "t1": 9.15
        },
        {
          "w": "tsaya.",
          "t0": 9.15,
          "t1": 9.48
        }
      ],
      "notes": [
        {
          "w": "sunkuya,",
          "pos": "verb",
          "gloss": "Stooped down low to force his huge frame through the zaure porch.",
          "diff1913": "1914 'sunkwiya, zaya shiga' -> modern 'sunkuya, zai shiga'."
        },
        {
          "w": "haɗiye,",
          "pos": "verb",
          "gloss": "Swallowed whole at a gulp.",
          "diff1913": "1914 'hadiye, ya koma awoje' -> modern 'haɗiye, ya koma a waje' (hooked ɗ)."
        }
      ],
      "hotspots": [
        {
          "id": "dodo-shadow",
          "x": 0.755,
          "y": 0.21,
          "r": 0.17,
          "monster": true,
          "label": {
            "ha": "Dodo a Bakin Zaure",
            "en": "Dodo Stoops at the Porch"
          },
          "note": "Dodo bends down at the entrance porch (zaure) with open jaws as Auta hurls the first red-hot stone into his mouth."
        }
      ]
    },
    {
      "n": 4,
      "sceneId": "lair",
      "artFocus": [
        0.72,
        0.34
      ],
      "artZoom": 1.16,
      "monster": true,
      "interactive": "seven-stones",
      "isChant": false,
      "isHikima": false,
      "ha": "Ya ce: ‘Wane ne ni?’ Yaro ya ce: ‘Ni ne kamanka.’ Dodo ya sake shiga zaure, yaro ya ɗauki wani dutse kuma, ya jefa, Dodo ya haɗiye, ya koma waje. Dodo ya sake zuwa, yaro ya sake jefawa, har duwatsu bakwai suka ƙare. Dodo ya koma waje, ya zauna har gari ya waye, ya mutu.",
      "colonial1913": "Ya che “Wane ni?” Yaro ya che “Nine ka.” Dodo ya sake shiga zaure, yaro ya dauke wanni dutsi kuma, ya jefa, Dodo ya hadiye, ya koma woje. Dodo ya sake zuwa, yaro ya sake jefawa, har dutsi bakwai sun kare. Dodo ya koma woje, ya zamma har gari ya waye, ya mutu.",
      "en": "Then again Dodo said \"Who is equal to me?\" And Auta replied \"I am equal to you.\" So Dodo again tried to enter the porch, but Auta took another stone, and threw it, and Dodo swallowed it, and went outside again. And Dodo kept on coming, and Auta kept on throwing stones until the seven were finished. Then Dodo went outside again, and stayed until the dawn, when he died. [But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]",
      "sourcePage": "HA p. 151 · EN p. 409",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (seven stones passage)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, p. 409 (seven stones passage)",
        "ajamiBox": {
          "left": 10,
          "top": 51,
          "width": 80,
          "height": 15
        },
        "textBox": {
          "left": 10,
          "top": 54,
          "width": 80,
          "height": 17
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Ya",
          "t0": 0,
          "t1": 0.22
        },
        {
          "w": "ce:",
          "t0": 0.22,
          "t1": 0.44
        },
        {
          "w": "‘Wane",
          "t0": 0.44,
          "t1": 0.72
        },
        {
          "w": "ne",
          "t0": 0.72,
          "t1": 0.94
        },
        {
          "w": "ni?’",
          "t0": 0.94,
          "t1": 1.16
        },
        {
          "w": "Yaro",
          "t0": 1.16,
          "t1": 1.38
        },
        {
          "w": "ya",
          "t0": 1.38,
          "t1": 1.6
        },
        {
          "w": "ce:",
          "t0": 1.6,
          "t1": 1.82
        },
        {
          "w": "‘Ni",
          "t0": 1.82,
          "t1": 2.04
        },
        {
          "w": "ne",
          "t0": 2.04,
          "t1": 2.26
        },
        {
          "w": "kamanka.’",
          "t0": 2.26,
          "t1": 2.75
        },
        {
          "w": "Dodo",
          "t0": 2.75,
          "t1": 2.97
        },
        {
          "w": "ya",
          "t0": 2.97,
          "t1": 3.19
        },
        {
          "w": "sake",
          "t0": 3.19,
          "t1": 3.41
        },
        {
          "w": "shiga",
          "t0": 3.41,
          "t1": 3.69
        },
        {
          "w": "zaure,",
          "t0": 3.69,
          "t1": 4.02
        },
        {
          "w": "yaro",
          "t0": 4.02,
          "t1": 4.24
        },
        {
          "w": "ya",
          "t0": 4.24,
          "t1": 4.46
        },
        {
          "w": "ɗauki",
          "t0": 4.46,
          "t1": 4.74
        },
        {
          "w": "wani",
          "t0": 4.74,
          "t1": 4.96
        },
        {
          "w": "dutse",
          "t0": 4.96,
          "t1": 5.24
        },
        {
          "w": "kuma,",
          "t0": 5.24,
          "t1": 5.52
        },
        {
          "w": "ya",
          "t0": 5.52,
          "t1": 5.74
        },
        {
          "w": "jefa,",
          "t0": 5.74,
          "t1": 6.02
        },
        {
          "w": "Dodo",
          "t0": 6.02,
          "t1": 6.24
        },
        {
          "w": "ya",
          "t0": 6.24,
          "t1": 6.46
        },
        {
          "w": "haɗiye,",
          "t0": 6.46,
          "t1": 6.84
        },
        {
          "w": "ya",
          "t0": 6.84,
          "t1": 7.06
        },
        {
          "w": "koma",
          "t0": 7.06,
          "t1": 7.28
        },
        {
          "w": "waje.",
          "t0": 7.28,
          "t1": 7.56
        },
        {
          "w": "Dodo",
          "t0": 7.56,
          "t1": 7.78
        },
        {
          "w": "ya",
          "t0": 7.78,
          "t1": 8
        },
        {
          "w": "sake",
          "t0": 8,
          "t1": 8.22
        },
        {
          "w": "zuwa,",
          "t0": 8.22,
          "t1": 8.5
        },
        {
          "w": "yaro",
          "t0": 8.5,
          "t1": 8.72
        },
        {
          "w": "ya",
          "t0": 8.72,
          "t1": 8.94
        },
        {
          "w": "sake",
          "t0": 8.94,
          "t1": 9.16
        },
        {
          "w": "jefawa,",
          "t0": 9.16,
          "t1": 9.54
        },
        {
          "w": "har",
          "t0": 9.54,
          "t1": 9.76
        },
        {
          "w": "duwatsu",
          "t0": 9.76,
          "t1": 10.14
        },
        {
          "w": "bakwai",
          "t0": 10.14,
          "t1": 10.47
        },
        {
          "w": "suka",
          "t0": 10.47,
          "t1": 10.69
        },
        {
          "w": "ƙare.",
          "t0": 10.69,
          "t1": 10.96
        },
        {
          "w": "Dodo",
          "t0": 10.96,
          "t1": 11.18
        },
        {
          "w": "ya",
          "t0": 11.18,
          "t1": 11.4
        },
        {
          "w": "koma",
          "t0": 11.4,
          "t1": 11.62
        },
        {
          "w": "waje,",
          "t0": 11.62,
          "t1": 11.89
        },
        {
          "w": "ya",
          "t0": 11.89,
          "t1": 12.11
        },
        {
          "w": "zauna",
          "t0": 12.11,
          "t1": 12.38
        },
        {
          "w": "har",
          "t0": 12.38,
          "t1": 12.6
        },
        {
          "w": "gari",
          "t0": 12.6,
          "t1": 12.82
        },
        {
          "w": "ya",
          "t0": 12.82,
          "t1": 13.04
        },
        {
          "w": "waye,",
          "t0": 13.04,
          "t1": 13.31
        },
        {
          "w": "ya",
          "t0": 13.31,
          "t1": 13.53
        },
        {
          "w": "mutu.",
          "t0": 13.53,
          "t1": 13.8
        }
      ],
      "notes": [
        {
          "w": "jefawa,",
          "pos": "verbal noun",
          "gloss": "Throwing repeatedly; Auta hurls each red-hot stone into Dodo's jaws.",
          "diff1913": "1914 'dutsi bakwai sun kare' -> modern 'duwatsu bakwai suka ƙare' (hooked ƙ)."
        },
        {
          "w": "waye,",
          "pos": "verb",
          "gloss": "Dawned (`har gari ya waye` — until day broke).",
          "diff1913": "1914 'ya zamma har gari ya waye' -> modern 'ya zauna har gari ya waye'."
        },
        {
          "w": "wutsiyar",
          "pos": "noun + link",
          "gloss": "Tail of (Dodo), kept by Auta as silent proof of the deed.",
          "diff1913": "1914 'wuchiyar Dodo' -> modern 'wutsiyar Dodo'."
        }
      ],
      "hotspots": [
        {
          "id": "dodo-shadow",
          "x": 0.755,
          "y": 0.21,
          "r": 0.17,
          "monster": true,
          "label": {
            "ha": "Dodo (Jefa Dutse Bakwai)",
            "en": "Dodo Rises in the Dark"
          },
          "note": "Sweep your lamp onto Dodo in the dark and throw all seven heated hearthstones (jefa dutse) before he reaches the porch."
        },
        {
          "id": "zaure-hearth",
          "x": 0.18,
          "y": 0.78,
          "r": 0.14,
          "label": {
            "ha": "Wutsiyar Dodo",
            "en": "Dodo's Severed Tail"
          },
          "note": "Before daybreak, Auta slips outside, cuts off Dodo's tail (wutsiyar Dodo), and hides it inside the Old Woman's house."
        }
      ]
    },
    {
      "n": 5,
      "sceneId": "dawn",
      "artFocus": [
        0.46,
        0.5
      ],
      "artZoom": 1.08,
      "monster": false,
      "isChant": true,
      "isHikima": false,
      "ha": "Mata suka fita da safe za su rafi, suka tafi, suka ga Dodo ya mutu. Suka sa hannu suka yi kururuwa: ‘U, u, u!’ Yaro ya tashi da dare ya yanke wutsiyar Dodo, ya zo ya ɓoye ta a gida. Sarkin gari da safe ya sa masu ganga su yi kiɗi gari duka su taru. Ya ce da masu yaƙinsa: ‘Ku tafi wurin Dodo, ku duba ko yana da rai, wanda ya kashe shi, in ba shi bayi goma.’ Kowanne ya zo, dokinsa da ya ga Dodo sai ya koma a guje. Sai Sarkin Karma, mai takobi, ya zo, ya duba, ya ga Dodo babu rai, sai ya tafi ya ce da mutanen gari: ‘Ku zo, ga shi ya mutu.’ Sa’annan suka tashi duka da dawakansu, suka tafi wurin Dodo.",
      "colonial1913": "Mata suka fitta da safi zasu rafi, suka taffi, suka ga Dodo ya mutu. Suka sa hanu suka yi kururuwa “U, U, U.” Yaro ya tashi da da dare ya yanke wuchiyar Dodo, ya zo ya boye ta a ida. . Sarikin gari da safi ya sa masu-ganga su yi kiddi gari duk su taru. Ya che da masu-yakinshi “ Ku tafii wurin Dodo, ku duba ko shina da rai, wanda ya kissa shi, em ba shi bawa goma.” Kowanni ya zo dokinsa da ya ga Dodo sai ya koma aguje. Sai sarikin karma, mai-takobi, ya zo, ya duba, ya gaDodo ba rai, sai ya taffi ya che da mutanen gari “ Ku zo, ga shi ya mutu.” Sa’anan suka tashi duk da dokinsu, suka taffi wurin Dodo.",
      "en": "Now in the morning, the Women came out of their houses to go to the stream, but, as they were going, they saw Dodo lying where he had died. Then they put their hands to their mouths and gave the alarm, calling out \"U, U, U.\" Then the King told the Drummers to beat the assembly, and said to his Soldiers \"Go to where Dodo is, and see if he be alive or not, to him who has killed him I will give ten Slaves.\" But as each one came near, his Horse saw Dodo, and at once bolted, until at last the Sarikin Karma, the Swordsman, came, and when he had examined Dodo, he saw that he was lifeless, so he went and said to the Townsmen \"Come, look, he is dead.\" So then they all arose, and their Horses also, and went to where Dodo was.",
      "sourcePage": "HA p. 151 · EN pp. 409–410",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (morning alarm)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, pp. 409–410",
        "ajamiBox": {
          "left": 10,
          "top": 66,
          "width": 80,
          "height": 18
        },
        "textBox": {
          "left": 10,
          "top": 71,
          "width": 80,
          "height": 22
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Mata",
          "t0": 0,
          "t1": 0.22
        },
        {
          "w": "suka",
          "t0": 0.22,
          "t1": 0.44
        },
        {
          "w": "fita",
          "t0": 0.44,
          "t1": 0.66
        },
        {
          "w": "da",
          "t0": 0.66,
          "t1": 0.88
        },
        {
          "w": "safe",
          "t0": 0.88,
          "t1": 1.1
        },
        {
          "w": "za",
          "t0": 1.1,
          "t1": 1.32
        },
        {
          "w": "su",
          "t0": 1.32,
          "t1": 1.54
        },
        {
          "w": "rafi,",
          "t0": 1.54,
          "t1": 1.81
        },
        {
          "w": "suka",
          "t0": 1.81,
          "t1": 2.03
        },
        {
          "w": "tafi,",
          "t0": 2.03,
          "t1": 2.3
        },
        {
          "w": "suka",
          "t0": 2.3,
          "t1": 2.52
        },
        {
          "w": "ga",
          "t0": 2.52,
          "t1": 2.74
        },
        {
          "w": "Dodo",
          "t0": 2.74,
          "t1": 2.96
        },
        {
          "w": "ya",
          "t0": 2.96,
          "t1": 3.18
        },
        {
          "w": "mutu.",
          "t0": 3.18,
          "t1": 3.46
        },
        {
          "w": "Suka",
          "t0": 3.46,
          "t1": 3.68
        },
        {
          "w": "sa",
          "t0": 3.68,
          "t1": 3.9
        },
        {
          "w": "hannu",
          "t0": 3.9,
          "t1": 4.17
        },
        {
          "w": "suka",
          "t0": 4.17,
          "t1": 4.39
        },
        {
          "w": "yi",
          "t0": 4.39,
          "t1": 4.61
        },
        {
          "w": "kururuwa:",
          "t0": 4.61,
          "t1": 5.11
        },
        {
          "w": "‘U,",
          "t0": 5.11,
          "t1": 5.33
        },
        {
          "w": "u,",
          "t0": 5.33,
          "t1": 5.55
        },
        {
          "w": "u!’",
          "t0": 5.55,
          "t1": 5.77
        },
        {
          "w": "Yaro",
          "t0": 5.77,
          "t1": 5.99
        },
        {
          "w": "ya",
          "t0": 5.99,
          "t1": 6.21
        },
        {
          "w": "tashi",
          "t0": 6.21,
          "t1": 6.49
        },
        {
          "w": "da",
          "t0": 6.49,
          "t1": 6.71
        },
        {
          "w": "dare",
          "t0": 6.71,
          "t1": 6.93
        },
        {
          "w": "ya",
          "t0": 6.93,
          "t1": 7.15
        },
        {
          "w": "yanke",
          "t0": 7.15,
          "t1": 7.43
        },
        {
          "w": "wutsiyar",
          "t0": 7.43,
          "t1": 7.87
        },
        {
          "w": "Dodo,",
          "t0": 7.87,
          "t1": 8.14
        },
        {
          "w": "ya",
          "t0": 8.14,
          "t1": 8.36
        },
        {
          "w": "zo",
          "t0": 8.36,
          "t1": 8.58
        },
        {
          "w": "ya",
          "t0": 8.58,
          "t1": 8.8
        },
        {
          "w": "ɓoye",
          "t0": 8.8,
          "t1": 9.02
        },
        {
          "w": "ta",
          "t0": 9.02,
          "t1": 9.24
        },
        {
          "w": "a",
          "t0": 9.24,
          "t1": 9.46
        },
        {
          "w": "gida.",
          "t0": 9.46,
          "t1": 9.74
        },
        {
          "w": "Sarkin",
          "t0": 9.74,
          "t1": 10.07
        },
        {
          "w": "gari",
          "t0": 10.07,
          "t1": 10.29
        },
        {
          "w": "da",
          "t0": 10.29,
          "t1": 10.51
        },
        {
          "w": "safe",
          "t0": 10.51,
          "t1": 10.73
        },
        {
          "w": "ya",
          "t0": 10.73,
          "t1": 10.95
        },
        {
          "w": "sa",
          "t0": 10.95,
          "t1": 11.17
        },
        {
          "w": "masu",
          "t0": 11.17,
          "t1": 11.39
        },
        {
          "w": "ganga",
          "t0": 11.39,
          "t1": 11.67
        },
        {
          "w": "su",
          "t0": 11.67,
          "t1": 11.89
        },
        {
          "w": "yi",
          "t0": 11.89,
          "t1": 12.11
        },
        {
          "w": "kiɗi",
          "t0": 12.11,
          "t1": 12.33
        },
        {
          "w": "gari",
          "t0": 12.33,
          "t1": 12.55
        },
        {
          "w": "duka",
          "t0": 12.55,
          "t1": 12.77
        },
        {
          "w": "su",
          "t0": 12.77,
          "t1": 12.99
        },
        {
          "w": "taru.",
          "t0": 12.99,
          "t1": 13.27
        },
        {
          "w": "Ya",
          "t0": 13.27,
          "t1": 13.49
        },
        {
          "w": "ce",
          "t0": 13.49,
          "t1": 13.71
        },
        {
          "w": "da",
          "t0": 13.71,
          "t1": 13.93
        },
        {
          "w": "masu",
          "t0": 13.93,
          "t1": 14.15
        },
        {
          "w": "yaƙinsa:",
          "t0": 14.15,
          "t1": 14.59
        },
        {
          "w": "‘Ku",
          "t0": 14.59,
          "t1": 14.81
        },
        {
          "w": "tafi",
          "t0": 14.81,
          "t1": 15.03
        },
        {
          "w": "wurin",
          "t0": 15.03,
          "t1": 15.3
        },
        {
          "w": "Dodo,",
          "t0": 15.3,
          "t1": 15.58
        },
        {
          "w": "ku",
          "t0": 15.58,
          "t1": 15.8
        },
        {
          "w": "duba",
          "t0": 15.8,
          "t1": 16.02
        },
        {
          "w": "ko",
          "t0": 16.02,
          "t1": 16.24
        },
        {
          "w": "yana",
          "t0": 16.24,
          "t1": 16.46
        },
        {
          "w": "da",
          "t0": 16.46,
          "t1": 16.68
        },
        {
          "w": "rai,",
          "t0": 16.68,
          "t1": 16.9
        },
        {
          "w": "wanda",
          "t0": 16.9,
          "t1": 17.17
        },
        {
          "w": "ya",
          "t0": 17.17,
          "t1": 17.39
        },
        {
          "w": "kashe",
          "t0": 17.39,
          "t1": 17.66
        },
        {
          "w": "shi,",
          "t0": 17.66,
          "t1": 17.88
        },
        {
          "w": "in",
          "t0": 17.88,
          "t1": 18.1
        },
        {
          "w": "ba",
          "t0": 18.1,
          "t1": 18.32
        },
        {
          "w": "shi",
          "t0": 18.32,
          "t1": 18.54
        },
        {
          "w": "bayi",
          "t0": 18.54,
          "t1": 18.76
        },
        {
          "w": "goma.’",
          "t0": 18.76,
          "t1": 19.09
        },
        {
          "w": "Kowanne",
          "t0": 19.09,
          "t1": 19.48
        },
        {
          "w": "ya",
          "t0": 19.48,
          "t1": 19.7
        },
        {
          "w": "zo,",
          "t0": 19.7,
          "t1": 19.92
        },
        {
          "w": "dokinsa",
          "t0": 19.92,
          "t1": 20.31
        },
        {
          "w": "da",
          "t0": 20.31,
          "t1": 20.53
        },
        {
          "w": "ya",
          "t0": 20.53,
          "t1": 20.75
        },
        {
          "w": "ga",
          "t0": 20.75,
          "t1": 20.97
        },
        {
          "w": "Dodo",
          "t0": 20.97,
          "t1": 21.19
        },
        {
          "w": "sai",
          "t0": 21.19,
          "t1": 21.41
        },
        {
          "w": "ya",
          "t0": 21.41,
          "t1": 21.63
        },
        {
          "w": "koma",
          "t0": 21.63,
          "t1": 21.85
        },
        {
          "w": "a",
          "t0": 21.85,
          "t1": 22.07
        },
        {
          "w": "guje.",
          "t0": 22.07,
          "t1": 22.34
        },
        {
          "w": "Sai",
          "t0": 22.34,
          "t1": 22.56
        },
        {
          "w": "Sarkin",
          "t0": 22.56,
          "t1": 22.89
        },
        {
          "w": "Karma,",
          "t0": 22.89,
          "t1": 23.22
        },
        {
          "w": "mai",
          "t0": 23.22,
          "t1": 23.44
        },
        {
          "w": "takobi,",
          "t0": 23.44,
          "t1": 23.83
        },
        {
          "w": "ya",
          "t0": 23.83,
          "t1": 24.05
        },
        {
          "w": "zo,",
          "t0": 24.05,
          "t1": 24.27
        },
        {
          "w": "ya",
          "t0": 24.27,
          "t1": 24.49
        },
        {
          "w": "duba,",
          "t0": 24.49,
          "t1": 24.76
        },
        {
          "w": "ya",
          "t0": 24.76,
          "t1": 24.98
        },
        {
          "w": "ga",
          "t0": 24.98,
          "t1": 25.2
        },
        {
          "w": "Dodo",
          "t0": 25.2,
          "t1": 25.42
        },
        {
          "w": "babu",
          "t0": 25.42,
          "t1": 25.64
        },
        {
          "w": "rai,",
          "t0": 25.64,
          "t1": 25.86
        },
        {
          "w": "sai",
          "t0": 25.86,
          "t1": 26.08
        },
        {
          "w": "ya",
          "t0": 26.08,
          "t1": 26.3
        },
        {
          "w": "tafi",
          "t0": 26.3,
          "t1": 26.52
        },
        {
          "w": "ya",
          "t0": 26.52,
          "t1": 26.74
        },
        {
          "w": "ce",
          "t0": 26.74,
          "t1": 26.96
        },
        {
          "w": "da",
          "t0": 26.96,
          "t1": 27.18
        },
        {
          "w": "mutanen",
          "t0": 27.18,
          "t1": 27.57
        },
        {
          "w": "gari:",
          "t0": 27.57,
          "t1": 27.84
        },
        {
          "w": "‘Ku",
          "t0": 27.84,
          "t1": 28.06
        },
        {
          "w": "zo,",
          "t0": 28.06,
          "t1": 28.28
        },
        {
          "w": "ga",
          "t0": 28.28,
          "t1": 28.5
        },
        {
          "w": "shi",
          "t0": 28.5,
          "t1": 28.72
        },
        {
          "w": "ya",
          "t0": 28.72,
          "t1": 28.94
        },
        {
          "w": "mutu.’",
          "t0": 28.94,
          "t1": 29.27
        },
        {
          "w": "Sa’annan",
          "t0": 29.27,
          "t1": 29.71
        },
        {
          "w": "suka",
          "t0": 29.71,
          "t1": 29.93
        },
        {
          "w": "tashi",
          "t0": 29.93,
          "t1": 30.2
        },
        {
          "w": "duka",
          "t0": 30.2,
          "t1": 30.42
        },
        {
          "w": "da",
          "t0": 30.42,
          "t1": 30.64
        },
        {
          "w": "dawakansu,",
          "t0": 30.64,
          "t1": 31.16
        },
        {
          "w": "suka",
          "t0": 31.16,
          "t1": 31.38
        },
        {
          "w": "tafi",
          "t0": 31.38,
          "t1": 31.6
        },
        {
          "w": "wurin",
          "t0": 31.6,
          "t1": 31.88
        },
        {
          "w": "Dodo.",
          "t0": 31.88,
          "t1": 32.16
        }
      ],
      "notes": [
        {
          "w": "kururuwa:",
          "pos": "noun",
          "gloss": "High-pitched alarm cry or ululation ('U, u, u!') raised with hands to the mouth.",
          "diff1913": "1914 'fitta da safi... hanu' -> modern 'fita da safe... hannu'."
        },
        {
          "w": "Karma,",
          "pos": "title",
          "gloss": "Sarkin Karma (mai takobi): Captain of the foot-soldiers / swordsman.",
          "diff1913": "1914 'sarikin karma, mai-takobi' -> modern 'Sarkin Karma, mai takobi'."
        }
      ],
      "hotspots": [
        {
          "id": "dawn-embers",
          "x": 0.5,
          "y": 0.58,
          "r": 0.16,
          "label": {
            "ha": "Gari Ya Waye",
            "en": "Dawn Over the Town"
          },
          "note": "As morning light breaks, the women going to the stream discover Dodo dead outside the compound and raise the cry 'U, u, u!'"
        }
      ]
    },
    {
      "n": 6,
      "sceneId": "courtyard",
      "artFocus": [
        0.28,
        0.58
      ],
      "artZoom": 1.05,
      "monster": false,
      "isChant": false,
      "isHikima": true,
      "ha": "Sa’annan Sarki ya nema a cikin gari duka, ba ya samu mai kisa ba. Sa’annan wani ya ce: ‘Ina ji wani yaro yana amsa wa Dodo magana a gidan tsohuwa.’ Ya ce: ‘To, ka tafi gidan, ka duba, idan yaro na nan, a zo da shi.’ Aka tafi, aka zo da yaron. Sa’annan yaro ya zo da wutsiyar Dodo. Ya miƙa wa Sarki. Sarki ya kama bayi goma ya ba shi, ya kawo ’yarsa ya ba shi, ya nema gida ya ba shi. Wannan ya ƙare.",
      "colonial1913": "Sa’anan sariki ya nema achikkin gari duk, ba ya samu maikissa ba. Sa’anan wanni ya che “Ina ji wanni yaro shina amsa ma Dodo magana a gidan kamacha.” Ya che “To, ka taffi gidan, ka duba, idan yaro na nan, azo da shi.” Aka tafii, akazo da yaron. Sa’anan yaro ya zo da wuchiar Dodo. Ya mika ma sariki. Sariki ya kama bawa goma ya ba shi, ya kawo yarshi ya ba shi, ya nema gida ya ba shi. Wannan ya kare.",
      "en": "Then the King sought all over the city, but could not find his Slayer, until one Man said \"I heard a certain Boy answering Dodo back from the Old Woman's house.\" So the King said \"Is that so? Go to the house, and see, and if the Boy is there bring him.\" So they went and brought Auta, and he brought Dodo's tail, and showed it to the King. Then the King chose ten Slaves and gave them to him, he brought his Daughter and married her to him, and he chose a house and gave it to him. That is all.",
      "sourcePage": "HA p. 151 · EN p. 410",
      "sourceSpread": {
        "ajamiImg": "./scans/hausa-folk-tales-p151.jpg",
        "textImg": "./scans/tremearne-p409.jpg",
        "leftCaption": "Tremearne · Hausa Folk-Tales (1914) · No. 86, p. 151 (closing lines)",
        "rightCaption": "Tremearne · Hausa Superstitions (1913) · No. 86, p. 410 (closing lines)",
        "ajamiBox": {
          "left": 10,
          "top": 83,
          "width": 80,
          "height": 14
        },
        "textBox": {
          "left": 10,
          "top": 82,
          "width": 80,
          "height": 15
        }
      },
      "audio": null,
      "words": [
        {
          "w": "Sa’annan",
          "t0": 0,
          "t1": 0.44
        },
        {
          "w": "Sarki",
          "t0": 0.44,
          "t1": 0.72
        },
        {
          "w": "ya",
          "t0": 0.72,
          "t1": 0.94
        },
        {
          "w": "nema",
          "t0": 0.94,
          "t1": 1.16
        },
        {
          "w": "a",
          "t0": 1.16,
          "t1": 1.38
        },
        {
          "w": "cikin",
          "t0": 1.38,
          "t1": 1.65
        },
        {
          "w": "gari",
          "t0": 1.65,
          "t1": 1.87
        },
        {
          "w": "duka,",
          "t0": 1.87,
          "t1": 2.15
        },
        {
          "w": "ba",
          "t0": 2.15,
          "t1": 2.37
        },
        {
          "w": "ya",
          "t0": 2.37,
          "t1": 2.59
        },
        {
          "w": "samu",
          "t0": 2.59,
          "t1": 2.81
        },
        {
          "w": "mai",
          "t0": 2.81,
          "t1": 3.03
        },
        {
          "w": "kisa",
          "t0": 3.03,
          "t1": 3.25
        },
        {
          "w": "ba.",
          "t0": 3.25,
          "t1": 3.47
        },
        {
          "w": "Sa’annan",
          "t0": 3.47,
          "t1": 3.91
        },
        {
          "w": "wani",
          "t0": 3.91,
          "t1": 4.13
        },
        {
          "w": "ya",
          "t0": 4.13,
          "t1": 4.35
        },
        {
          "w": "ce:",
          "t0": 4.35,
          "t1": 4.57
        },
        {
          "w": "‘Ina",
          "t0": 4.57,
          "t1": 4.79
        },
        {
          "w": "ji",
          "t0": 4.79,
          "t1": 5.01
        },
        {
          "w": "wani",
          "t0": 5.01,
          "t1": 5.23
        },
        {
          "w": "yaro",
          "t0": 5.23,
          "t1": 5.45
        },
        {
          "w": "yana",
          "t0": 5.45,
          "t1": 5.67
        },
        {
          "w": "amsa",
          "t0": 5.67,
          "t1": 5.89
        },
        {
          "w": "wa",
          "t0": 5.89,
          "t1": 6.11
        },
        {
          "w": "Dodo",
          "t0": 6.11,
          "t1": 6.33
        },
        {
          "w": "magana",
          "t0": 6.33,
          "t1": 6.66
        },
        {
          "w": "a",
          "t0": 6.66,
          "t1": 6.88
        },
        {
          "w": "gidan",
          "t0": 6.88,
          "t1": 7.16
        },
        {
          "w": "tsohuwa.’",
          "t0": 7.16,
          "t1": 7.66
        },
        {
          "w": "Ya",
          "t0": 7.66,
          "t1": 7.88
        },
        {
          "w": "ce:",
          "t0": 7.88,
          "t1": 8.1
        },
        {
          "w": "‘To,",
          "t0": 8.1,
          "t1": 8.32
        },
        {
          "w": "ka",
          "t0": 8.32,
          "t1": 8.54
        },
        {
          "w": "tafi",
          "t0": 8.54,
          "t1": 8.76
        },
        {
          "w": "gidan,",
          "t0": 8.76,
          "t1": 9.09
        },
        {
          "w": "ka",
          "t0": 9.09,
          "t1": 9.31
        },
        {
          "w": "duba,",
          "t0": 9.31,
          "t1": 9.59
        },
        {
          "w": "idan",
          "t0": 9.59,
          "t1": 9.81
        },
        {
          "w": "yaro",
          "t0": 9.81,
          "t1": 10.03
        },
        {
          "w": "na",
          "t0": 10.03,
          "t1": 10.25
        },
        {
          "w": "nan,",
          "t0": 10.25,
          "t1": 10.47
        },
        {
          "w": "a",
          "t0": 10.47,
          "t1": 10.69
        },
        {
          "w": "zo",
          "t0": 10.69,
          "t1": 10.91
        },
        {
          "w": "da",
          "t0": 10.91,
          "t1": 11.13
        },
        {
          "w": "shi.’",
          "t0": 11.13,
          "t1": 11.41
        },
        {
          "w": "Aka",
          "t0": 11.41,
          "t1": 11.63
        },
        {
          "w": "tafi,",
          "t0": 11.63,
          "t1": 11.91
        },
        {
          "w": "aka",
          "t0": 11.91,
          "t1": 12.13
        },
        {
          "w": "zo",
          "t0": 12.13,
          "t1": 12.35
        },
        {
          "w": "da",
          "t0": 12.35,
          "t1": 12.57
        },
        {
          "w": "yaron.",
          "t0": 12.57,
          "t1": 12.9
        },
        {
          "w": "Sa’annan",
          "t0": 12.9,
          "t1": 13.34
        },
        {
          "w": "yaro",
          "t0": 13.34,
          "t1": 13.56
        },
        {
          "w": "ya",
          "t0": 13.56,
          "t1": 13.78
        },
        {
          "w": "zo",
          "t0": 13.78,
          "t1": 14
        },
        {
          "w": "da",
          "t0": 14,
          "t1": 14.22
        },
        {
          "w": "wutsiyar",
          "t0": 14.22,
          "t1": 14.66
        },
        {
          "w": "Dodo.",
          "t0": 14.66,
          "t1": 14.94
        },
        {
          "w": "Ya",
          "t0": 14.94,
          "t1": 15.16
        },
        {
          "w": "miƙa",
          "t0": 15.16,
          "t1": 15.38
        },
        {
          "w": "wa",
          "t0": 15.38,
          "t1": 15.6
        },
        {
          "w": "Sarki.",
          "t0": 15.6,
          "t1": 15.93
        },
        {
          "w": "Sarki",
          "t0": 15.93,
          "t1": 16.2
        },
        {
          "w": "ya",
          "t0": 16.2,
          "t1": 16.42
        },
        {
          "w": "kama",
          "t0": 16.42,
          "t1": 16.64
        },
        {
          "w": "bayi",
          "t0": 16.64,
          "t1": 16.86
        },
        {
          "w": "goma",
          "t0": 16.86,
          "t1": 17.08
        },
        {
          "w": "ya",
          "t0": 17.08,
          "t1": 17.3
        },
        {
          "w": "ba",
          "t0": 17.3,
          "t1": 17.52
        },
        {
          "w": "shi,",
          "t0": 17.52,
          "t1": 17.74
        },
        {
          "w": "ya",
          "t0": 17.74,
          "t1": 17.96
        },
        {
          "w": "kawo",
          "t0": 17.96,
          "t1": 18.18
        },
        {
          "w": "’yarsa",
          "t0": 18.18,
          "t1": 18.51
        },
        {
          "w": "ya",
          "t0": 18.51,
          "t1": 18.73
        },
        {
          "w": "ba",
          "t0": 18.73,
          "t1": 18.95
        },
        {
          "w": "shi,",
          "t0": 18.95,
          "t1": 19.17
        },
        {
          "w": "ya",
          "t0": 19.17,
          "t1": 19.39
        },
        {
          "w": "nema",
          "t0": 19.39,
          "t1": 19.61
        },
        {
          "w": "gida",
          "t0": 19.61,
          "t1": 19.83
        },
        {
          "w": "ya",
          "t0": 19.83,
          "t1": 20.05
        },
        {
          "w": "ba",
          "t0": 20.05,
          "t1": 20.27
        },
        {
          "w": "shi.",
          "t0": 20.27,
          "t1": 20.49
        },
        {
          "w": "Wannan",
          "t0": 20.49,
          "t1": 20.82
        },
        {
          "w": "ya",
          "t0": 20.82,
          "t1": 21.04
        },
        {
          "w": "ƙare.",
          "t0": 21.04,
          "t1": 21.31
        }
      ],
      "notes": [
        {
          "w": "miƙa",
          "pos": "verb",
          "gloss": "Handed over, presented (Dodo's tail to the King).",
          "diff1913": "1914 'Ya mika ma sariki' -> modern 'ya miƙa wa Sarki' (hooked ƙ)."
        },
        {
          "w": "ƙare.",
          "pos": "verb",
          "gloss": "Ended, finished ('Wannan ya ƙare' — That is all).",
          "diff1913": "1914 'Wannan ya kare' -> modern 'Wannan ya ƙare'."
        }
      ],
      "hotspots": [
        {
          "id": "auta-reward",
          "x": 0.24,
          "y": 0.68,
          "r": 0.15,
          "label": {
            "ha": "Wutsiyar Dodo",
            "en": "Proof of the Slayer"
          },
          "note": "While the horsemen fled, young Auta presented Dodo's severed tail to the King."
        }
      ]
    }
  ],
  "hikima": {
    "ha": "Yaro ya zo da wutsiyar Dodo, ya miƙa wa Sarki. Wannan ya ƙare.",
    "en": "Little Auta stood when the whole city hid — and brought Dodo's tail at dawn. That is all.",
    "provenance": "Tremearne 1913 (p. 410) & 1914 (p. 151), Story 86 (unabridged main telling)"
  }
};
