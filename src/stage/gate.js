// Threshold gate: which opening custom to show (READ-R4.2). Pure; the hour comes from an injectable clock (READ-R4.5).

/**
 * Tsinke (the daytime reed-snap notice) plus the call by day, the call alone otherwise.
 * @param {number} hour local hour, integer 0..23
 * @returns {"tsinke+call" | "call"}
 */
export function chooseRitual(hour) {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) throw new RangeError(`hour must be an integer 0..23, got ${hour}`);
  return hour >= 6 && hour < 18 ? "tsinke+call" : "call";
}

/**
 * @param {() => Date} [clock] settings.clock; defaults to the real clock
 */
export function ritualForClock(clock = () => new Date()) {
  return chooseRitual(clock().getHours());
}

// ---- The gate itself (READ 3.1: READ-R4.1, READ-R4.3, READ-R4.4, READ-R4.6) ----
// The opening custom is a Tatsuniya feature, not part of the 1913-1914 text (honesty steering). The call and reply
// wording is the requirement text (READ-R4.2); the Tsinke notice is the mock's ritual copy (mocks/theater/motion-theater.js).

export const GATE_CALL = "Ga ta nan, ga ta nan ku";
export const GATE_REPLY = "Ga ta nan, Let it come";
// Our English gloss of the call (owner ruling 3, 27 Nov; SP-6: labelled as ours, not from the 1913-1914 print).
// 29 Nov owner: each line is one short sentence; the day notice is English, so it sits outside the Hausa call.
export const GATE_GLOSS = "Our gloss: \u201cHere comes a tale.\u201d";
export const TSINKE_NOTICE = "By custom, tales sleep by day. Put a blade of grass (tsinke) on your tongue first.";
const HELP = "An opening custom added by Tatsuniya, not part of the 1913-1914 text.";

/** The browser's speech input, if any. Returns null when there is none (READ-R4.4: tap only, no error). */
export function browserListen() {
  const g = /** @type {any} */ (globalThis);
  const SR = g.SpeechRecognition || g.webkitSpeechRecognition;
  if (!SR) return null;
  // The promise carries abort(), so the gate can stop the microphone when it closes.
  return () => {
    const rec = new SR();
    const p = new Promise((resolve, reject) => {
      rec.lang = "ha-NG";
      rec.maxAlternatives = 3;
      rec.onresult = (e) => resolve(Array.from(e.results?.[0] ?? []).map((a) => a.transcript).join(" "));
      rec.onerror = (e) => reject(new Error(e.error || "speech"));
      rec.onend = () => resolve("");
      rec.start();
    });
    return Object.assign(p, { abort: () => { try { rec.abort(); } catch { /* already stopped */ } } });
  };
}

const saysReply = (heard) => /ga\s*ta\s*nan/i.test(String(heard || ""));

/**
 * Show #threshold-gate and mask the stage until the reader answers or skips.
 * @param {HTMLElement} host the element holding the stage markup
 * @param {{ clock?: () => Date, onDone: (answer: "tsinke" | "call" | "skip") => void,
 *           listen?: (() => Promise<string>) | null, onError?: (e: unknown) => void }} opts
 * @returns {{ dispose(): void, answered(): boolean }}
 */
export function mountGate(host, { clock = () => new Date(), title = "", onDone, listen = browserListen(), onError = () => {} }) {
  const q = (id) => /** @type {HTMLElement} */ (host.querySelector(`#${id}`));
  const gate = q("threshold-gate");
  const shell = q("theater-shell");
  const bar = q("player-bar");
  const prompt = q("gate-prompt");
  const help = q("gate-help");
  const answerBtn = q("gate-answer");
  const micBtn = q("gate-mic");
  const skipBtn = q("gate-skip");
  const ritual = ritualForClock(clock);
  let done = false;

  const head = /** @type {HTMLElement | null} */ (host.querySelector(".site-head"));
  /** @type {null | { abort?: () => void }} */
  let heardNow = null;
  const stopMic = () => {
    try { heardNow?.abort?.(); } catch { /* already stopped */ }
    heardNow = null;
    micBtn.setAttribute("aria-pressed", "false");
  };

  const mask = (on) => {
    for (const el of [shell, bar, head]) {
      if (!el) continue;
      el.inert = on;
      el.dataset.masked = String(on);
    }
  };

  prompt.textContent = GATE_CALL;
  const noticeEl = q("gate-notice");
  if (noticeEl) { noticeEl.textContent = TSINKE_NOTICE; noticeEl.hidden = ritual !== "tsinke+call"; }
  const titleEl = q("gate-title");
  if (titleEl) { titleEl.textContent = title || ""; titleEl.hidden = !title; }
  const glossEl = q("gate-gloss");
  if (glossEl) glossEl.textContent = GATE_GLOSS;
  help.textContent = HELP;
  answerBtn.textContent = GATE_REPLY;
  micBtn.hidden = !listen;
  gate.hidden = false;
  mask(true);

  const finish = (answer) => {
    if (done) return;
    done = true;
    stopMic();
    gate.hidden = true;
    mask(false);
    q("btn-play")?.focus();
    onDone(answer);
  };
  const replyAnswer = () => finish(ritual === "tsinke+call" ? "tsinke" : "call");

  const onAnswer = () => replyAnswer();
  const onSkip = () => finish("skip");
  const onKey = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      finish("skip");
    }
  };
  const onMic = () => {
    if (!listen || done) return;
    micBtn.setAttribute("aria-pressed", "true");
    let p;
    try {
      p = listen();
    } catch {
      p = Promise.reject(new Error("speech"));
    }
    heardNow = /** @type {any} */ (p);
    Promise.resolve(p)
      .then((heard) => {
        if (saysReply(heard)) replyAnswer();
      })
      // A denied or missing microphone is not an error for the reader: the tap still answers (READ-R4.4).
      .catch(() => {})
      .finally(() => { if (heardNow === p) stopMic(); });
  };

  answerBtn.addEventListener("click", onAnswer);
  skipBtn.addEventListener("click", onSkip);
  micBtn.addEventListener("click", onMic);
  gate.addEventListener("keydown", onKey);
  answerBtn.focus();
  void onError;

  return {
    answered: () => done,
    dispose() {
      answerBtn.removeEventListener("click", onAnswer);
      skipBtn.removeEventListener("click", onSkip);
      micBtn.removeEventListener("click", onMic);
      gate.removeEventListener("keydown", onKey);
      stopMic();
      gate.hidden = true;
      mask(false);
    },
  };
}
