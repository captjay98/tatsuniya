// Word sync for the player (READ-R5.3). Pure.
import { providerLabel } from "../lib/tale-status.js";

/**
 * The index of the word whose half-open interval [t0, t1) contains t, else -1.
 * With overlapping intervals (not expected) the first match wins, so the answer is still one index.
 * @param {{w:string,t0:number,t1:number}[]} words
 * @param {number} t playback time in seconds
 * @returns {number}
 */
export function tokenAt(words, t) {
  if (!Number.isFinite(t)) return -1;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w && t >= w.t0 && t < w.t1) return i;
  }
  return -1;
}

// ---- Word tokens (READ 3.3: READ-R5.1 to READ-R5.4) ----

/** Lower-case and strip the punctuation the mock strips, so "Auta," matches a note on "Auta". */
export const normWord = (w) => String(w ?? "").replace(/[.,;:?!'’"“”]/g, "").toLowerCase();

/**
 * One <button class="word-token"> per token of beat.ha, bound to beat.words[i]. The text is the token of `ha`
 * (READ-P9); the timing is words[i]. A token that matches a note is dotted (has-note) and opens it; others do nothing.
 * @returns {HTMLButtonElement[]}
 */
export function renderTokens(container, beat, { onNote } = {}) {
  const doc = container.ownerDocument;
  const tokens = String(beat.ha ?? "").split(/\s+/).filter(Boolean);
  const notes = new Map((beat.notes ?? []).map((n) => [normWord(n.w), n]));
  container.replaceChildren();
  return tokens.map((text, i) => {
    const b = doc.createElement("button");
    b.type = "button";
    b.className = "word-token sub-word"; // sub-word keeps the mock's CSS
    b.dataset.i = String(i);
    const note = notes.get(normWord(text));
    if (note) b.classList.add("has-note");
    b.textContent = text;
    if (note && onNote) b.addEventListener("click", () => onNote(note, beat.words?.[i] ?? null, b));
    container.appendChild(b);
    if (i < tokens.length - 1) container.appendChild(doc.createTextNode(" "));
    return b;
  });
}

/**
 * Mark token idx as current (aria-current). Earlier tokens are past; with `words` and `t` a token is past once
 * t >= its t1, so it stays past in the gaps and after the last word. Never scrolls; never changes text.
 * @param {{w:string,t0:number,t1:number}[] | null} [words]
 * @param {number} [t]
 */
export function markCurrent(container, idx, words = null, t = NaN) {
  for (const b of container.querySelectorAll("button.word-token")) {
    const i = Number(b.dataset.i);
    const now = i === idx;
    const w = words?.[i];
    const past = !now && (w && Number.isFinite(t) ? t >= w.t1 : idx >= 0 && i < idx);
    b.classList.toggle("is-current", now);
    b.classList.toggle("is-spoken", now);
    b.classList.toggle("is-past", past);
    if (now) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  }
}

// ---- Captions and playback (READ 3.6: READ-R9.1 to READ-R9.5) ----

export const SPEEDS = [0.75, 1, 1.15];
const TAIL = 0.35;

/** Seconds the cadence preview (or a beat's audio) runs: the last word's end plus a tail; 4.5 s if no words. */
export function cadenceDuration(words) {
  const last = words?.[words.length - 1];
  return (last ? last.t1 : 4.5) + TAIL;
}

/** What happens when a beat finishes: replay (Loop line), go to the next beat, or stop on the last. */
export function afterBeatEnd({ loop, index, count }) {
  if (loop) return "replay";
  return index < count - 1 ? "next" : "stop";
}

/** The audio badge. Honest labels only (honesty steering): no audio is the text preview. */
export function badgeFor(beat) {
  const a = beat?.audio;
  if (!a) return "Text preview";
  if (/\.(synthetic|spitch)\.opus$/.test(a)) return beat.audioProvider === "gemini" ? `synthetic voice (${providerLabel("gemini")})` : "synthetic voice";
  return "Human narration";
}

/** Hausa line first (rendered by renderTokens), English beneath unless off or in Exam mode, hikima on its beat only. */
export function renderCaptions(doc, tale, beat, { showEn = true, exam = false, revealed = false } = {}) {
  // PACK-R3: in Exam mode the English stays laid out but is blurred (CSS on data-masked) and out of the
  // accessibility tree (aria-hidden) until "Reveal" is pressed for this beat. Off, it is plain text again.
  const masked = exam && !revealed;
  const en = doc.getElementById("sub-en");
  en.textContent = beat.en;
  en.hidden = !showEn;
  setMask(en, masked);
  const root = doc.documentElement;
  root.dataset.exam = String(exam);
  root.dataset.examRevealed = String(exam && revealed);
  const btn = doc.querySelector("[data-exam-reveal]");
  if (btn) btn.hidden = !(showEn && masked);
  const card = doc.getElementById("hikima-card");
  card.hidden = !beat.isHikima;
  if (beat.isHikima) {
    doc.getElementById("hikima-ha").textContent = tale.hikima?.ha ?? "";
    const hen = doc.getElementById("hikima-en");
    hen.textContent = tale.hikima?.en ?? "";
    setMask(hen, masked && showEn); // S-6: with English off Reveal is hidden, so a mask on the hikima could never be lifted
  }
}

function setMask(node, masked) {
  if (masked) {
    node.dataset.masked = "true";
    node.setAttribute("aria-hidden", "true");
  } else {
    delete node.dataset.masked;
    node.removeAttribute("aria-hidden");
  }
}
