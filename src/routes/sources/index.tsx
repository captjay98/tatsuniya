import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { SourcesPage } from "../../lib/sources/SourcesPage";

// About and sources (docs/ui/screens.md S14, JUDGE 2.2). Prerendered; no script work of its own, so offline it is the cached page.
export const Route = createFileRoute("/sources/")({
  component: SourcesPage,
  head: () => seoHead(SEO_PAGES["/sources"]!, undefined, "/sources"),
});
