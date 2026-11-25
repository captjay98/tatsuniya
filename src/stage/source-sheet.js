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

/** The two-up spread label (READ-R7.1). The pages come from the beat's sourcePage and the tale's source.pages. */
export function spreadLabel(tale, beat) {
  if (isRattray(tale)) return "Facing Ajami leaf | 1913 Romanised + English";
  const ha = /HA p\. (\d+)/.exec(beat?.sourcePage ?? "")?.[1] ?? /HA p\. (\d+)/.exec(tale?.source?.pages ?? "")?.[1] ?? "?";
  const en = /EN pp?\. ([\d–-]+)/.exec(tale?.source?.pages ?? "")?.[1] ?? "?";
  return `1914 Hausa p. ${ha} | 1913 English pp. ${en}`;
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

  const leftCap = sp.leftCaption || `Hausa page · ${beat.sourcePage}`;
  const rightCap = sp.rightCaption || `English page · ${beat.sourcePage}`;
  q("src-left-caption").textContent = leftCap;
  q("src-text-caption").textContent = rightCap;
  q("src-ajami-img").setAttribute("alt", `Scan: ${leftCap}`);
  q("src-text-img").setAttribute("alt", `Scan: ${rightCap}`);

  const label = dialog.querySelector(".src-spread-label");
  if (label) label.textContent = spreadLabel(tale, beat);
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
