import { createFileRoute } from "@tanstack/react-router";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { HowItsMadePage } from "../../lib/marketing/HowItsMadePage";

// MKT 6.4 (MKT-R6). Prerendered; every count and status is derived from the catalogue and the review fields.
export const Route = createFileRoute("/how-its-made/")({
  component: HowItsMadePage,
  head: () => ({ meta: [{ title: "Tatsuniya: how it's made" }] }),
});
