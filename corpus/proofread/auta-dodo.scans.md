# auta-dodo: scan pages fetched (agent-checked)

by: agent-vision, date: Sun Nov 22 2026 (from `date`). Status: agent-checked, not reviewed.

Leaf numbers come from `docs/evidence/provenance/auta-dodo.json` (EN 408 = leaf 455, 409 = leaf 456, 410 = leaf 457; HA 151 = leaf 166). HA p. 152 = leaf 167 is the next leaf after 166; the image confirms it.

| Cached file (gitignored) | Archive id | Leaf | Printed page | Passage visible |
|---|---|---|---|---|
| .cache/scans/cu31924026472278/leaf-0455.jpg | cu31924026472278 | 455 | 408 | Yes. Lower half: "86 / How Auta killed Dodo", opening "A certain Dodo came to the town..." to "Who is my equal in this". Upper half is the end of the previous story. |
| .cache/scans/cu31924026472278/leaf-0457.jpg | cu31924026472278 | 457 | 410 | Yes. Top: end of No. 86 ("...he chose a house and gave it to him. That is all."). Below the rule: the variant (Barra and Auta), which is a note, not the telling. |
| .cache/scans/cu31924026919518/leaf-0167.jpg | cu31924026919518 | 167 | 152 | Yes. Top paragraph is the end of No. 86 in Hausa, ending "Wannan ya kare." Then No. 87 and No. 88 begin (not ours). |

Existing files not re-fetched: p. 409 (leaf 456, public/scans/auta-dodo/tremearne-p409.webp) and p. 151 (leaf 166, hausa-folk-tales-p151.webp).

Notes
- p. 152 is the Hausa leaf (1914 book, Hausa Folk-Tales). Its running head reads "HAUSA SUPERSTITIONS" as printed. Print as is; do not correct.
- Image widths: 1489 and 1530 px, above the 1000 px floor. No page BLOCKED.
- Only the Hausa tail of No. 86 on p. 152 is ours (top paragraph); Nos. 87 and 88 on the same page are other tales and must not leak into the transcript.
- No word-level proofreading was done in this task. A Hausa reader must still check the transcript.

Commands run: `node scripts/fetch-scan.mjs --archive cu31924026472278 --leaf 455` (exit 0), `--leaf 457` (exit 0), `--archive cu31924026919518 --leaf 167` (exit 0). A first attempt with a quoted "id leaf" string exited 2 (bad archive id, my shell mistake); no file written.
