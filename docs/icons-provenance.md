# Icon provenance

The four PWA icons in `public/icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-192.png`, `icon-maskable-512.png`) are
drawn by `scripts/make-icons.mjs`. The script computes each pixel from a teardrop shape (a lamp flame) on the soot colour
`#09070a`, with a pale core, and writes plain PNG files with Node's own `zlib`. It reads no image, font or file and makes no
network request.

- Subject: a non-figurative lamp flame. No person, face, animal, letter, symbol of a faith or ethnicity, or culturally
  specific pattern.
- No stock art, no AI image tool, no third-party artwork. The only inputs are the numbers in the script.
- Colours: soot `#09070a`, flame `#d98a2b`, core `#f6d58a`. Maskable icons keep the flame inside the central safe zone.
- Reproduce: `node scripts/make-icons.mjs`. The output is deterministic; `scripts/tests/manifest.test.mjs` regenerates every icon
  in memory and fails if a committed file differs.
- Licence: MIT, with the rest of this repository (the script and its output). Not a plate: the AI-assisted plate label does
  not apply, because no AI tool made these.
- Date and author: written by the implementing agent in the 23 Nov 2026 session; a human has not reviewed the look. Judge the
  marks on a device (docs/evidence/device/) before submission.
