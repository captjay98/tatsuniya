import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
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
    // DEPLOY 4.3: the Cloudflare plugin comes first and targets the ssr environment (docs/steering start-on-cloudflare).
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        failOnError: true,
        // MKT 6.7: the press page links files (SVG, JPEG, text). The crawler would fetch and rewrite them as text, which corrupts a
        // JPEG in dist; public/ already copies them byte for byte, so only pages (no file extension, or .html) are prerendered.
        filter: (page: { path: string }) => { const p = page.path.split(/[?#]/)[0] ?? ""; return !/\.[a-z0-9]+$/i.test(p) || p.endsWith(".html"); },
      },
      pages: [
        { path: "/" },
        { path: "/shelf" },
        { path: "/tales" },
        { path: "/judges" },
        { path: "/sources" },
        { path: "/pricing" },
        { path: "/how-its-made" },
        { path: "/faq" },
        { path: "/press" },
        // MKT 6.9: the splat route answers /404 with 200 for the prerenderer only; the file is the static host's 404 page.
        { path: "/404", prerender: { outputPath: "/404.html", autoSubfolderIndex: false } },
        ...taleSlugs.map((slug) => ({ path: `/tales/${slug}` })),
      ],
    }),
    react(),
  ],
});
