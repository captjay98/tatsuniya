import { useEffect, useState, type ComponentType, type ReactNode } from "react";

// Review B-1 of marketing-site 6.x (MKT-R13). The hero and the trailer are islands whose code is large (lamp loop, WebAudio). The server
// renders their Calm / poster markup; this wrapper keeps that same markup (`fallback`) on screen and fetches the island's code later.
// Server and first client render both show the fallback, so hydration matches and nothing downloads up front.
// Review F-1, F-3, F-4: the chunk is imported OUTSIDE React's Suspense (a Suspense that suspends on update hides the old nodes and mounts
// copies, which lost focus and an open transcript). The static nodes stay mounted until the code has arrived, then are swapped once.
// A chunk that fails to load leaves the static markup in place.
//   when="input": after the visitor's first input (a pointer, a key, a touch, a scroll or a wheel). Used for the trailer.
//   when="idle":  after the page's load event and an idle moment, or the first input if that comes first. Used for the hero, because
//                 MKT-R2.1 has the lamp drift by itself with no input (docs/spec-issues.md, 24 Nov 2026).

const EVENTS = ["pointerdown", "pointermove", "keydown", "touchstart", "scroll", "wheel"] as const;

/** True once armed. Always false on the server and on the first client render. */
export function useArmed(when: "input" | "idle", nearId?: string): boolean {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (armed) return;
    const go = () => setArmed(true);
    for (const e of EVENTS) window.addEventListener(e, go, { once: true, passive: true, capture: true });
    let idle = 0;
    let timer = 0;
    const later = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      if (typeof w.requestIdleCallback === "function") idle = w.requestIdleCallback(go, { timeout: 1500 });
      else timer = window.setTimeout(go, 300);
    };
    if (when === "idle") {
      if (document.readyState === "complete") later();
      else window.addEventListener("load", later, { once: true });
    }
    let io: IntersectionObserver | null = null;
    const near = nearId ? document.getElementById(nearId) : null;
    if (near && typeof IntersectionObserver === "function") {
      io = new IntersectionObserver((rows) => { if (rows.some((r) => r.isIntersecting)) go(); }, { rootMargin: "0px" });
      io.observe(near);
    }
    return () => {
      io?.disconnect();
      for (const e of EVENTS) window.removeEventListener(e, go, { capture: true });
      window.removeEventListener("load", later);
      const w = window as Window & { cancelIdleCallback?: (n: number) => void };
      if (idle && typeof w.cancelIdleCallback === "function") w.cancelIdleCallback(idle);
      if (timer) window.clearTimeout(timer);
    };
  }, [armed, when, nearId]);
  return armed;
}

/** Shows `fallback` until armed and the island's code has loaded, then `render(Island)`.
 *  `load`: a dynamic import of the island component. `nearId`: an element id; the island also arms when that element is in the
 *  viewport (0 px margin), so a button on the first screen is never left disabled waiting for an input. */
export function Deferred<P extends object = Record<string, never>>({ when = "input", nearId, fallback, load, render }: {
  when?: "input" | "idle";
  nearId?: string;
  fallback: ReactNode;
  load: () => Promise<ComponentType<P>>;
  render: (Island: ComponentType<P>) => ReactNode;
}) {
  const armed = useArmed(when, nearId);
  const [Island, setIsland] = useState<{ C: ComponentType<P> } | null>(null);
  useEffect(() => {
    if (!armed || Island) return;
    let live = true;
    load().then((C) => { if (live) setIsland({ C }); }).catch(() => { /* the static markup stays (review F-3) */ });
    return () => { live = false; };
    // `load` is a stable module-level arrow in the callers; arming is the only trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [armed]);
  return <>{Island ? render(Island.C) : fallback}</>;
}
