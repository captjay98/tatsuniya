import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { MarketingLayout } from "../../lib/marketing/MarketingLayout";
import { seoHead } from "../../lib/marketing/seo";
import { TalesList } from "../../lib/marketing/TalePreview";

// MKT 6.3 (MKT-R5.1; docs/interfaces.md 6.1: "/tales redirects to /shelf"). The prerendered page is a plain list of every tale, so
// it reads with no JavaScript; when JavaScript runs, the browser moves on to the shelf.
export const Route = createFileRoute("/tales/")({
  component: TalesIndex,
  head: () => seoHead({ title: "Tatsuniya: the tales", description: "Every tale on the shelf, with its source. This page moves on to the shelf.", noindex: true }, undefined, "/tales"),
});

function TalesIndex() {
  useEffect(() => { window.location.replace("/shelf"); }, []);
  return (
    <MarketingLayout current="tales">
      <TalesList />
    </MarketingLayout>
  );
}
