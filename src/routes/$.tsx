import { createFileRoute, notFound } from "@tanstack/react-router";
import { seoHead } from "../lib/marketing/seo";
import "../styles/fonts.css";
import "../styles/tokens.css";
import "../styles/public-pages.css";
import "../styles/marketing.css";
import { NotFoundPage } from "../lib/marketing/NotFoundPage";

// MKT 6.9 (MKT-R11.1; docs/interfaces.md 6.1, the splat route). Every path no other route matches throws notFound, so the
// Worker answers 404 with the lamp-out page. The one exception is /404 itself: the prerenderer fetches it (it stops on a non-2xx)
// and writes it to dist/client/404.html, the page a static host serves with status 404. Both are noindex.
export const Route = createFileRoute("/$")({
  beforeLoad: ({ location }) => {
    if (location.pathname.replace(/\/+$/, "") !== "/404") throw notFound();
  },
  component: NotFoundPage,
  notFoundComponent: NotFoundPage,
  head: () => seoHead({ title: "Tatsuniya: page not found", description: "There is no page at this address. The shelf and the home page are one link away.", noindex: true }, undefined, "/404"),
});
