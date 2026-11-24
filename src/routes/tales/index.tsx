import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { MarketingLayout } from "../../lib/marketing/MarketingLayout";
import { TalesList } from "../../lib/marketing/TalePreview";

// MKT 6.3 (MKT-R5.1; docs/interfaces.md 6.1: "/tales redirects to /shelf"). The prerendered page is a plain list of every tale, so
// it reads with no JavaScript; when JavaScript runs, the browser moves on to the shelf.
export const Route = createFileRoute("/tales/")({
  component: TalesIndex,
  head: () => ({ meta: [{ title: "Tatsuniya: the tales" }] }),
});

function TalesIndex() {
  useEffect(() => { window.location.replace("/shelf"); }, []);
  return (
    <MarketingLayout current="tales">
      <TalesList />
    </MarketingLayout>
  );
}
