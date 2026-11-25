import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { PressPage } from "../../lib/marketing/PressPage";

// MKT 6.7 and 6.8 (MKT-R9). Prerendered; reads with no JavaScript. The only route that names the contest (D13).
export const Route = createFileRoute("/press/")({
  component: () => <PressPage />,
  head: () => seoHead(SEO_PAGES["/press"]!, undefined, "/press"),
});
