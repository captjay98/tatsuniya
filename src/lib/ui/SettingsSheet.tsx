import { useEffect, useRef, useState } from "react";
import "../../styles/settings.css";
import { FRIGHT_OPTIONS, SPEEDS, patchFor, settingsView, type SettingsChange } from "../settings-sheet";
import type { Settings } from "../storage";
import { loadStorage } from "../storage-lazy";

// The settings sheet, ported from the mock's #settings-dialog (docs/ui/screens.md S7). Server-rendered closed, so every
// id is in the prerendered HTML. The opener keeps the mock id #btn-settings. Choices are written to the settings store.
export function SettingsSheet({ taleLevel }: { taleLevel?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [s, setS] = useState<Settings>({});
  const [osReduced, setOsReduced] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const loaded = useRef(false);
  // The stores (and the schema library behind them) load when the visitor opens the sheet, not with the page (MKT-R13.2).
  const loadOnce = () => {
    if (loaded.current) return;
    loaded.current = true;
    void loadStorage().then((st) => st.get("settings")).then((r) => { if (r.ok) setS((cur) => ({ ...r.value, ...cur })); }, () => undefined);
  };

  useEffect(() => {
    const mq = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    if (mq) {
      setOsReduced(mq.matches);
      const on = () => setOsReduced(mq.matches);
      mq.addEventListener?.("change", on);
      return () => { mq.removeEventListener?.("change", on); };
    }
    return undefined;
  }, []);

  const v = settingsView(s, { osReducedMotion: osReduced, ...(taleLevel ? { taleLevel } : {}) });
  const apply = (c: SettingsChange) => {
    const patch = patchFor(c);
    if (Object.keys(patch).length === 0) return;
    setS((cur) => ({ ...cur, ...patch }));
    setSaveFailed(false);
    void loadStorage().then((st) => st.update("settings", (cur) => ({ ...cur, ...patch }))).then((r) => { if (!r.ok) setSaveFailed(true); }, () => setSaveFailed(true));
  };
  const close = () => ref.current?.close();
  const reason = FRIGHT_OPTIONS.map((o) => v.disabled[o.id]).find((r) => r !== undefined);

  return (
    <>
      <button type="button" id="btn-settings" className="shelf-pill shelf-pill-btn" aria-haspopup="dialog" aria-controls="settings-dialog" onClick={() => { loadOnce(); ref.current?.showModal(); }}>
        Settings <span>(saiti)</span>
      </button>
      <dialog
        id="settings-dialog"
        ref={ref}
        className="sheet-dialog settings-dialog"
        aria-labelledby="settings-title"
        onClick={(e) => { if (e.target === ref.current) close(); }}
      >
        <div className="sheet-head">
          <h2 id="settings-title">Reader Settings (Saiti)</h2>
          <button type="button" className="icon-close" data-close-dialog="settings-dialog" aria-label="Close settings" onClick={close}>&times;</button>
        </div>
        <div className="settings-body">
          <p className="set-reason" role="status">{saveFailed ? "Could not save this setting. It applies until you leave this page." : ""}</p>
          <fieldset className="set-group">
            <legend>Fright &amp; Light Level (Tsoro)</legend>
            <div className="seg-row" role="group" aria-label="Fright level">
              {FRIGHT_OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  className={`seg-btn${v.fright === o.id ? " is-active" : ""}`}
                  data-set-fright={o.id}
                  aria-pressed={v.fright === o.id}
                  disabled={v.disabled[o.id] !== undefined}
                  onClick={() => apply({ fright: o.id })}
                >{o.label}</button>
              ))}
            </div>
            <p className="set-reason">{reason ?? "A tale opens no darker than its own level."}</p>
          </fieldset>

          <fieldset className="set-group">
            <legend>2.5D Motion &amp; Parallax (Motsi)</legend>
            <div className="seg-row" role="group" aria-label="Motion mode">
              <button type="button" className={`seg-btn${v.reduced ? "" : " is-active"}`} data-set-motion="full" aria-pressed={!v.reduced} disabled={osReduced} onClick={() => apply({ motion: "full" })}>2.5D Theater</button>
              <button type="button" className={`seg-btn${v.reduced ? " is-active" : ""}`} data-set-motion="reduce" aria-pressed={v.reduced} onClick={() => apply({ motion: "reduce" })}>Reduced Motion (tsayawa)</button>
            </div>
          </fieldset>

          <fieldset className="set-group">
            <legend>Speed (Gudu) &amp; Repeat</legend>
            <div className="seg-row">
              {SPEEDS.map((sp) => (
                <button key={sp} type="button" className={`seg-btn${v.speed === sp ? " is-active" : ""}`} data-set-speed={String(sp)} aria-pressed={v.speed === sp} onClick={() => apply({ speed: sp })}>{sp}×</button>
              ))}
              <button type="button" id="btn-loop-toggle" className="seg-btn" aria-pressed={v.loop} onClick={() => apply({ loop: !v.loop })}>Loop line</button>
            </div>
          </fieldset>

          <fieldset className="set-group">
            <legend>Reading Layers &amp; Classroom Mode</legend>
            <div className="check-grid">
              <label htmlFor="chk-en"><input id="chk-en" type="checkbox" checked={v.showEnglish} onChange={(e) => apply({ showEnglish: e.target.checked })} /> English translation</label>
              <label htmlFor="chk-exam"><input id="chk-exam" type="checkbox" checked={v.exam} onChange={(e) => apply({ exam: e.target.checked })} /> Exam / Recitation Mode</label>
              <label htmlFor="chk-sound"><input id="chk-sound" type="checkbox" checked={v.sound} onChange={(e) => apply({ sound: e.target.checked })} /> Ambient night breeze &amp; drum</label>
            </div>
            <p className="set-reason">Sound stays off until you tap in the reader.</p>
          </fieldset>
        </div>
      </dialog>
    </>
  );
}
