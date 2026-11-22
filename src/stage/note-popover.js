// The word note popover (READ 3.4: READ-R6.1 to READ-R6.4). Ported from openWordOrHotspotNote() in the mock.

/**
 * How "Hear word" can sound: seek the beat's own audio to [t0, t1], or a browser Hausa voice, or not at all.
 * @param {{ hasAudio: boolean, timing: {t0:number,t1:number} | null, voices: {lang:string}[] }} p
 * @returns {"seek" | "speech" | "none"}
 */
export function hearMode({ hasAudio, timing, voices }) {
  if (!timing) return "none";
  if (hasAudio) return "seek";
  if ((voices ?? []).some((v) => /^ha(-|_|$)/i.test(v.lang ?? ""))) return "speech";
  return "none";
}

/**
 * @param {{ root: Document, getVoices?: () => {lang:string}[], hasAudio: () => boolean,
 *           onHear: (h: object) => void, onSave: (note: object) => void, onSource: () => void }} deps
 */
export function createNotePopover({ root, getVoices = () => [], hasAudio, onHear, onSave, onSource }) {
  const q = (id) => root.getElementById(id);
  const pop = q("note-popover");
  const term = q("note-pop-term");
  const pos = q("note-pop-pos");
  const gloss = q("note-pop-gloss");
  const diff = q("note-pop-diff");
  const hear = q("btn-hear-word");
  const save = q("btn-save-word");
  const source = q("btn-note-source");
  let note = null;
  let timing = null;
  let opener = null;
  let mode = "none";
  let isOpen = false;

  const show = () => {
    try { pop.showPopover(); } catch { /* already open */ }
  };
  const hide = () => {
    try { pop.hidePopover(); } catch { /* already closed */ }
  };

  function close() {
    if (!isOpen) return;
    isOpen = false;
    hide();
    opener?.focus?.();
  }
  const onKey = (e) => {
    if (isOpen && e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };
  // Native light dismiss (popover="auto") also returns focus.
  const onToggle = (e) => {
    if (e.newState === "closed" && isOpen) {
      isOpen = false;
      opener?.focus?.();
    }
  };
  const onHearClick = () => {
    if (!note || mode === "none") return;
    if (mode === "seek") onHear({ mode, t0: timing.t0, t1: timing.t1, w: timing.w });
    else onHear({ mode, w: note.w });
  };
  const onSaveClick = () => note && onSave(note);
  const onSourceClick = () => {
    close();
    onSource();
  };

  root.addEventListener("keydown", onKey);
  pop.addEventListener("toggle", onToggle);
  hear.addEventListener("click", onHearClick);
  save.addEventListener("click", onSaveClick);
  source.addEventListener("click", onSourceClick);

  return {
    /** @returns {boolean} false (and nothing opens) when there is no note (READ-R6.4) */
    open(n, t, from) {
      if (!n) return false;
      note = n;
      timing = t;
      opener = from ?? null;
      term.textContent = n.label?.ha || n.w || "";
      pos.textContent = n.pos || (n.label?.en ? "scene object" : "note");
      gloss.textContent = n.gloss || n.note || "";
      diff.hidden = !n.diff1913;
      diff.textContent = n.diff1913 ? `1913 → Modern Boko: ${n.diff1913}` : "";
      mode = hearMode({ hasAudio: hasAudio(), timing: t, voices: getVoices() });
      hear.hidden = mode === "none";
      if (mode === "seek") hear.textContent = `Hear word (${t.t0.toFixed(2)}s–${t.t1.toFixed(2)}s)`;
      else if (mode === "speech") hear.textContent = "Hear word (browser voice)";
      save.textContent = "Save word (ajiye)";
      source.textContent = "1913 Page";
      isOpen = true;
      show();
      return true;
    },
    close,
    current: () => note,
    dispose() {
      root.removeEventListener("keydown", onKey);
      pop.removeEventListener("toggle", onToggle);
      hear.removeEventListener("click", onHearClick);
      save.removeEventListener("click", onSaveClick);
      source.removeEventListener("click", onSourceClick);
      isOpen = false;
    },
  };
}
