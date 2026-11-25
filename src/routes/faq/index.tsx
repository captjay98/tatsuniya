import { createFileRoute } from "@tanstack/react-router";
import { seoHead, SEO_PAGES } from "../../lib/marketing/seo";
import "../../styles/fonts.css";
import "../../styles/tokens.css";
import "../../styles/public-pages.css";
import "../../styles/marketing.css";
import { FaqPage } from "../../lib/marketing/FaqPage";

// MKT 6.6 (MKT-R8). Prerendered; reads with no JavaScript. The FAQPage data is in the page body.
export const Route = createFileRoute("/faq/")({
  component: FaqPage,
  head: () => seoHead(SEO_PAGES["/faq"]!, undefined, "/faq"),
});
