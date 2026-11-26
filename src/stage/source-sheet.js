// Source sheet helpers (READ-R7.2, READ-R7.3). Pure; ported from syncSourceDialog() in mocks/theater/motion-theater.js.

const css = (b) => (b ? { top: `${b.top}%`, left: `${b.left}%`, width: `${b.width}%`, height: `${b.height}%` } : null);

/**
 * Style for the <mark> over the current beat's box on each leaf, from the beat's sourceSpread percentages.
 * A leaf with no box gets null (no mark), never a default box.
 * @param {{ajamiBox?: object, textBox?: object, boxMeasured?: boolean} | undefined} spread
 */
export function markBox(spread) {
  // R-4: a box that was never measured on the scan would mark the wrong passage, so no mark at all.
  if (spread?.boxMeasured !== true) return { ajami: null, text: null };
  return { ajami: css(spread?.ajamiBox), text: css(spread?.textBox) };
}

const words = (s) => (s || "").trim().split(/\s+/).filter(Boolean);

/**
 * Word diff of the proofread print against the modern spelling, by longest common subsequence.
 * Segments are { type: "same" | "del" | "ins", text }. Joining same+del gives the print, same+ins the modern line.
 * @param {string} colonial
 * @param {string} modern
 * @returns {{type: "same" | "del" | "ins", text: string}[]}
 */
export function diffLine(colonial, modern) {
  const a = words(colonial);
  const b = words(modern);
  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) out.push({ type: "same", text: a[i++] }), j++;
    else if (i < n && (j >= m || lcs[i + 1][j] >= lcs[i][j + 1])) out.push({ type: "del", text: a[i++] });
    else out.push({ type: "ins", text: b[j++] });
  }
  return out;
}

// ---- The sheet itself (READ 3.5: READ-R7.1, READ-R7.4, READ-R7.5, READ-R7.6) ----

/** The mock's page-relative scan path to the allowed local path (docs/interfaces.md section 7). */
export function scanPath(p, slug) {
  if (typeof p !== "string" || !p) return p;
  const m = /^(?:\.\/|\/)?scans\/(?:[a-z0-9-]+\/)?([a-z0-9-]+)\.(?:jpg|jpeg|png|webp)$/i.exec(p);
  return m ? `/scans/${slug}/${m[1]}.webp` : p;
}

const isRattray = (tale) => /rattray/i.test(tale?.source?.collection ?? "");

const rangeOf = (text, tag) => {
  const m = new RegExp(`${tag} (pp?)\\. (\\d+)(?:\\s*[–-]\\s*(\\d+))?`).exec(text ?? "");
  return m ? { label: m[3] ? `pp. ${m[2]}–${m[3]}` : `p. ${m[2]}` } : null;
};

/** The header credit, built from the tale's own source block (d41-reader-r1 F1). */
export function brandCredit(tale) {
  const s = tale?.source ?? {};
  const who = String(s.collectorTranslator || "").trim();
  const years = s.year && s.hausaYear && s.year !== s.hausaYear ? `${Math.min(s.year, s.hausaYear)}–${Math.max(s.year, s.hausaYear)}` : String(s.year || s.hausaYear || "");
  const tail = isRattray(tale) && s.author ? `${s.author} (author), ${who} (translator)` : `${who} (collector & translator)`;
  return `Hausa oral tradition · ${tail}${years ? `, ${years}` : ""}`;
}

/** The Source sheet title (d41-reader-r1 F1). */
export function sourceTitle(tale) {
  const s = tale?.source ?? {};
  const who = String(s.collectorTranslator || "").trim();
  const two = s.year && s.hausaYear && s.year !== s.hausaYear;
  if (isRattray(tale)) return `${s.author ? `${s.author} · ` : ""}${who} · ${s.year} Edition`;
  return two ? `${who} · ${Math.min(s.year, s.hausaYear)} & ${Math.max(s.year, s.hausaYear)} Editions` : `${who} · ${s.year || s.hausaYear} Edition`;
}

/** True when both sides of the spread are the same page image (a Rattray tale with no separate Ajami leaf scanned). */
const onePage = (beat) => {
  const sp = beat?.sourceSpread || beat?.sourceImages || {};
  const a = sp.ajamiImg || sp.ajami, b = sp.textImg || sp.text;
  return Boolean(a && a === b);
};

/** The heading over the print-to-Boko diff (d41-reader-r1 F3). */
export function printHeading(tale) {
  const rat = isRattray(tale);
  const year = rat ? tale?.source?.year : tale?.source?.hausaYear ?? tale?.source?.year;
  return `${year} ${rat ? "Romanised" : "Printed"} Hausa → Modern Kano Boko (Draft · needsNativeReview)`;
}

/**
 * The two-up spread label (READ-R7.1). It names the edition's page ranges from source.pages (the beat's own page is on the
 * "This beat" line), and never a placeholder.
 */
export function spreadLabel(tale, beat) {
  const pages = tale?.source?.pages ?? "";
  const ha = rangeOf(pages, "HA") ?? rangeOf(beat?.sourcePage, "HA");
  const en = rangeOf(pages, "EN") ?? rangeOf(beat?.sourcePage, "EN");
  if (isRattray(tale)) {
    if (onePage(beat)) return ["1913 Romanised Hausa and English", en && `EN ${en.label}`, ha && `HA ${ha.label}`].filter(Boolean).join(" · ");
    return "Facing Ajami leaf | 1913 Romanised + English";
  }
  const left = ha ? `1914 Hausa ${ha.label}` : "1914 Hausa";
  const right = en ? `1913 English ${en.label}` : "1913 English";
  return `${left} | ${right}`;
}

/**
 * The scan leaf says what happened to its image: `data-scan-state` is loading, ok or failed, and a failed scan shows a plain line
 * beside the Internet Archive link (PACK-R6.2 error state). Driven by the image's own load and error events.
 */
function watchScan(doc, img) {
  const leaf = img.closest(".scan-leaf");
  if (!leaf) return;
  let note = leaf.querySelector(".scan-fail");
  if (!note) {
    note = doc.createElement("p");
    note.className = "scan-fail";
    note.setAttribute("role", "status");
    leaf.appendChild(note);
  }
  const set = (state) => {
    leaf.setAttribute("data-scan-state", state);
    note.hidden = state !== "failed";
    note.textContent = state === "failed" ? "This scan could not be loaded here. Open the page on the Internet Archive." : "";
  };
  img.onload = () => set("ok");
  img.onerror = () => set("failed");
  set(img.complete ? (img.naturalWidth > 0 ? "ok" : "failed") : "loading");
}

function place(el, box) {
  if (!el) return;
  el.hidden = !box;
  if (box) Object.assign(el.style, box);
}

/** Fill the source dialog for one beat. The engine calls it before showModal. */
export function renderSourceSheet(doc, tale, beat) {
  const q = (id) => doc.getElementById(id);
  const dialog = q("source-dialog");
  const sp = beat.sourceSpread || beat.sourceImages || {};
  const slug = tale.slug || tale.id;
  const left = scanPath(sp.ajamiImg || sp.ajami, slug) || `/scans/${slug}/hausa-folk-tales-p151.webp`;
  const right = scanPath(sp.textImg || sp.text, slug) || `/scans/${slug}/tremearne-p409.webp`;
  q("src-ajami-img").setAttribute("src", left);
  q("src-text-img").setAttribute("src", right);
  watchScan(doc, q("src-ajami-img"));
  watchScan(doc, q("src-text-img"));

  const boxes = markBox(sp);
  place(q("src-ajami-box"), boxes.ajami);
  place(q("src-text-box"), boxes.text);

  // F3: one scan carries both texts, so it is shown once under one caption, never as a "Hausa" and an "English" page.
  const single = isRattray(tale) && onePage(beat);
  const secondLeaf = q("src-text-img").closest(".scan-leaf");
  if (secondLeaf) secondLeaf.hidden = single;
  const leftCap = single ? `1913 Romanised Hausa and English page · ${beat.sourcePage}` : sp.leftCaption || `Hausa page · ${beat.sourcePage}`;
  const rightCap = sp.rightCaption || `English page · ${beat.sourcePage}`;
  q("src-left-caption").textContent = leftCap;
  q("src-text-caption").textContent = rightCap;
  q("src-ajami-img").setAttribute("alt", `Scan: ${leftCap}`);
  q("src-text-img").setAttribute("alt", `Scan: ${rightCap}`);

  const label = dialog.querySelector(".src-spread-label");
  if (label) label.textContent = spreadLabel(tale, beat);
  const heading = q("src-print-heading");
  if (heading) heading.textContent = printHeading(tale);
  const page = dialog.querySelector(".src-beat-page");
  if (page) page.textContent = beat.sourcePage;

  const links = dialog.querySelectorAll("a.scan-link");
  const hrefs = [tale.source?.scans?.hausa, tale.source?.scans?.primary];
  links.forEach((a, i) => {
    const href = hrefs[i];
    a.hidden = !href;
    if (href) a.setAttribute("href", href);
  });

  const draft = tale.review?.needsNativeReview ? "Modern Boko draft" : "Modern Boko";
  q("src-colonial-line").textContent = `Print (${tale.source?.hausaYear ?? tale.source?.year ?? ""}): ${beat.colonial1913}`;
  q("src-modern-line").textContent = `${draft}: ${beat.ha}`;
  const n = beat.notes?.[0];
  q("src-corpus-note").textContent = n ? `Word note (ours): ${n.diff1913 || n.gloss || ""}` : "No word note on this beat.";
}
