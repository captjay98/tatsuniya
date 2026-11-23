// The one-tap content notice (FRIGHT-R6.3): shown once, on the first entry to a full-dark or nightmare tale, before
// anything else asks for attention. The element is built here (it is not a stage-contract id) and removed on dispose.
// Static: no animation, so it has nothing to override under Reduced Motion. It never blocks the story: one tap closes it.
import { contentNotesLine, noticeNeeded, markSeen, readSeen, writeSeen } from "../lib/content-notes.js";

/**
 * @param {{ before: HTMLElement | null, tale: { id: string, contentNotes?: string[], fright?: { level?: string } }, store: { get: (k: string) => string | null, set: (k: string, v: string) => void } }} o
 *   `before`: the element the notice goes in front of (the headphones prompt)
 * @returns {{ show(done: () => void): boolean, dispose(): void }}
 */
export function createContentNotice({ before, tale, store }) {
  /** @type {HTMLElement | null} */
  let el = null;
  /** @type {(() => void) | null} */
  let onClose = null;
  /** @type {HTMLElement | null} */
  let okBtn = null;
  const stop = (/** @type {Event} */ e) => e.stopPropagation();
  const close = () => {
    if (!el || el.hidden) return;
    el.hidden = true;
    writeSeen(store, markSeen(readSeen(store), tale.id));
    const fn = onClose;
    onClose = null;
    fn?.();
  };
  return {
    /** @returns {boolean} true when the notice is up; `done` runs after its one tap. False: nothing shown, `done` not called. */
    show(done) {
      if (!before?.parentElement || el || !noticeNeeded(tale.fright?.level, tale.id, readSeen(store))) return false;
      el = document.createElement("div");
      el.id = "content-notice";
      el.className = "content-notice";
      el.setAttribute("role", "group");
      el.setAttribute("aria-labelledby", "content-notice-title");
      el.innerHTML =
        '<p id="content-notice-title" class="content-notice-title">Before you begin</p>' +
        '<p id="content-notice-text" class="content-notice-text"></p>' +
        '<button type="button" id="btn-content-notice-ok" class="primary-btn">Understood</button>';
      // A polite live region, filled after it is in the page, so a screen reader announces the notes without taking focus
      // (focus() here leaked an interval in MountLeakPropertyTest).
      /** @type {HTMLElement} */ (el.querySelector("#content-notice-text")).setAttribute("aria-live", "polite");
      before.parentElement.insertBefore(el, before);
      /** @type {HTMLElement} */ (el.querySelector("#content-notice-text")).textContent = contentNotesLine(tale.contentNotes);
      onClose = done;
      // A tap on the notice is not a tap on the stage: it must not dismiss "Drag the lamp" or move the lamp.
      el.addEventListener("pointerdown", stop);
      okBtn = /** @type {HTMLElement} */ (el.querySelector("#btn-content-notice-ok"));
      okBtn.addEventListener("click", close);
      return true;
    },
    dispose() {
      el?.removeEventListener("pointerdown", stop);
      okBtn?.removeEventListener("click", close);
      okBtn = null;
      el?.remove();
      el = null;
      onClose = null;
    },
  };
}
