import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";

// DEPLOY 2.1: shell routes and every tale landing page are prerendered (DEPLOY-R5.4). The reader route
// (the reader page under each tale) is client-only (ssr: false in its route file) and is never listed here. $slug pages
// are not discovered by the crawler, so the 7 launch and 3 stretch slugs of corpus/candidates.json are
// listed. The Cloudflare plugin and wrangler.jsonc arrive with DEPLOY 4.3; the pair is pinned in package.json.
const taleSlugs = [
  "auta-dodo",
  "gizo-greedy-birds",
  "lion-leopard",
  "dodo-magic-door",
  "water-of-ladi",
  "cheated-death",
  "baby-witch-town",
  "goat-hyena",
  "gizo-hyena-cubs",
  "gizo-lion",
];

export default defineConfig({
  // The CSS minifier merges a vh fallback away when a dvh line follows it, which breaks Chrome 91 class browsers
  // (READ-R14, TATSU-SI-60); the stylesheet is small, so it ships unminified and `check-viewport-units` guards dist.
  build: { cssTarget: "chrome91", cssMinify: false },
  plugins: [
    tanstackStart({
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
      pages: [
        { path: "/" },
        { path: "/shelf" },
        { path: "/tales" },
        { path: "/judges" },
        { path: "/sources" },
        { path: "/pricing" },
        { path: "/how-its-made" },
        { path: "/faq" },
        ...taleSlugs.map((slug) => ({ path: `/tales/${slug}` })),
      ],
    }),
    react(),
  ],
});
