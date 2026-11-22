import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import "../../../../styles/fonts.css";
import "../../../../styles/tokens.css";
import "../../../../stage/reader.css";
import "../../../../stage/reader-phone.css";
import { mountStage } from "../../../../stage/stage.js";

// Client-only reader island (READ-R1.5, READ-R8.1). React renders one empty host element and never renders, diffs
// or re-renders anything inside it: mountStage inserts the ported stage markup once and returns destroy().
export const Route = createFileRoute("/tales/$slug/read/")({
  ssr: false,
  component: Reader,
});

// The demo tale the mock ships (mocks/theater/data/tales/86-auta-da-dodo.json, copied unchanged to public/demo/).
// It is a "Modern Boko draft": needsNativeReview is true and no beat has audio. Other tales arrive with the CORP spec.
const DEMO: Record<string, string> = { "auta-dodo": "/demo/auta-dodo.json" };

type Handle = { destroy(): void };

function Reader() {
  const { slug } = Route.useParams();
  const host = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    const url = DEMO[slug];
    if (!url) {
      setStatus("missing");
      return;
    }
    let handle: Handle | null = null;
    let cancelled = false;
    fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((tale) => {
        if (cancelled || !host.current) return;
        handle = mountStage(host.current, tale, {}) as Handle;
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, [slug]);

  return (
    <>
      {status === "missing" && (
        <main className="reader-missing">
          <p>This tale is not ready to read yet.</p>
        </main>
      )}
      {status === "error" && (
        <main className="reader-missing">
          <p>The tale could not be loaded.</p>
        </main>
      )}
      <div id="reader-root" ref={host} data-status={status} />
    </>
  );
}
