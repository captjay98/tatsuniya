// Fetched on the first input while the home hero is live (NightHead.tsx). Never runs in Calm, Gentle or Reduced Motion: every handler
// checks #hero-stage[data-live="true"]. It adds three things to the eyes in the corner (CSS in marketing.css owns how they look):
//   1. the eyes turn toward the pointer, and shut while the lamp is on them (they stay where they are: they are the menu);
//   2. the two waiting pairs (opened by CSS after a while with no input) shut at any movement and wait again 1.5 s after it stops;
//   3. a waiting pair the lamp comes near shuts, and opens again somewhere else in the dark, far from the lamp.
// Positions are page coordinates: .mkt-night sits at the top left of the page and the watchers are absolute inside it.

type Pt = { x: number; y: number };
const SHUT_MS = 1400; // a pair stays shut this long ...
const MOVE_MS = 600; // ... and moves while it is shut
const REARM_MS = 1500; // quiet time after a movement before the waiting starts again

const bound = new WeakSet<HTMLElement>();

/** The menu's own keys: Escape closes it with focus back on the eyes first (UI-12); focus or a tap leaving it closes it. Works in every mode. */
export function menu(d: HTMLDetailsElement): void {
  const summary = d.querySelector("summary");
  if (!summary || bound.has(d)) return;
  bound.add(d);
  const close = (refocus: boolean) => {
    if (!d.open) return;
    if (refocus) summary.focus();
    d.open = false;
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && d.open) { e.preventDefault(); close(true); } });
  document.addEventListener("pointerdown", (e) => { if (d.open && !(e.target as Element | null)?.closest?.("a, summary")) close(false); });
  d.addEventListener("focusout", (e) => { const to = e.relatedTarget as Node | null; if (to && !d.contains(to)) close(false); });
}

export function arm(cx?: number, cy?: number): void {
  const stage = document.getElementById("hero-stage");
  const head = document.querySelector<HTMLElement>(".mkt-night");
  const eyes = head?.querySelector<HTMLElement>(".mkt-eyes");
  const pair = eyes?.querySelector<HTMLElement>(".mkt-eyes-pair");
  const summary = eyes?.querySelector<HTMLElement>("summary");
  const layer = head?.querySelector<HTMLElement>(".mkt-watchers");
  if (!stage || !eyes || !pair || !summary || !layer) return;
  const watchers = [...layer.querySelectorAll<HTMLElement>(".mkt-watch")];
  const live = () => stage.dataset.live === "true";
  const mid = (e: HTMLElement): Pt => { const r = e.getBoundingClientRect(); return { x: r.left + scrollX + r.width / 2, y: r.top + scrollY + r.height / 2 }; };
  const lamp = (): Pt | null => {
    const r = stage.getBoundingClientRect();
    const x = parseFloat(stage.style.getPropertyValue("--lx"));
    const y = parseFloat(stage.style.getPropertyValue("--ly"));
    return Number.isFinite(x) && Number.isFinite(y) ? { x: r.left + scrollX + x, y: r.top + scrollY + y } : null;
  };
  /** How near the lamp counts: part of the lit circle, so the eyes shut as the light reaches them. */
  const reach = () => Math.max(80, (parseFloat(getComputedStyle(stage).getPropertyValue("--mkt-aperture")) || 9) * 16 * 0.6);
  const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

  const turn = (x: number, y: number) => {
    const c = mid(summary);
    const d = Math.hypot(x + scrollX - c.x, y + scrollY - c.y) || 1;
    const k = Math.min(4, d / 60);
    pair.style.transform = `translate(${(((x + scrollX - c.x) / d) * k).toFixed(1)}px, ${(((y + scrollY - c.y) / d) * k).toFixed(1)}px)`;
  };

  let rearm = 0;
  const stir = () => {
    layer.classList.remove("is-wait");
    clearTimeout(rearm);
    rearm = window.setTimeout(() => { if (live()) layer.classList.add("is-wait"); }, REARM_MS);
  };

  const elsewhere = (w: HTMLElement) => {
    const r = stage.getBoundingClientRect();
    const l = lamp();
    const far = reach() * 1.9;
    const box = { x0: r.left + scrollX + 60, x1: r.right + scrollX - 60, y0: r.top + scrollY + 140, y1: r.bottom + scrollY - 120 };
    let best: Pt = mid(w);
    let bestD = -1;
    for (let i = 0; i < 14; i++) {
      const p = { x: box.x0 + Math.random() * Math.max(1, box.x1 - box.x0), y: box.y0 + Math.random() * Math.max(1, box.y1 - box.y0) };
      const d = l ? dist(p, l) : far;
      if (d > bestD) { best = p; bestD = d; }
      if (d >= far) break;
    }
    w.style.setProperty("--mkt-wx", `${Math.round(best.x - w.offsetWidth / 2)}px`);
    w.style.setProperty("--mkt-wy", `${Math.round(best.y - w.offsetHeight / 2)}px`);
  };

  const tick = () => {
    if (!live()) { eyes.classList.remove("is-shut"); return; }
    const l = lamp();
    if (!l) return;
    const R = reach();
    // The eyes take the pointer themselves (they are the menu), so the lamp never moves onto them: the pointer over them counts as the lamp.
    const c = mid(summary);
    eyes.classList.toggle("is-shut", dist(c, l) < R || (ptr !== null && dist(c, ptr) < R));
    for (const w of watchers) {
      if (w.classList.contains("is-shut") || !(parseFloat(getComputedStyle(w).opacity) > 0.3) || dist(mid(w), l) >= R) continue;
      w.classList.add("is-shut");
      window.setTimeout(() => elsewhere(w), MOVE_MS);
      window.setTimeout(() => w.classList.remove("is-shut"), SHUT_MS);
    }
  };

  let ptr: Pt | null = null;
  const onMove = (e: PointerEvent) => { if (live()) { ptr = { x: e.clientX + scrollX, y: e.clientY + scrollY }; turn(e.clientX, e.clientY); stir(); } };
  const onOther = () => { if (live()) stir(); };
  const onResize = () => { for (const w of watchers) { w.style.removeProperty("--mkt-wx"); w.style.removeProperty("--mkt-wy"); } };

  document.addEventListener("pointermove", onMove, { passive: true });
  for (const t of ["pointerdown", "keydown", "touchstart", "wheel"]) document.addEventListener(t, onOther, { passive: true });
  window.addEventListener("resize", onResize);
  window.setInterval(tick, 200);
  if (cx !== undefined && cy !== undefined && Number.isFinite(cx)) turn(cx, cy);
  stir();
}
