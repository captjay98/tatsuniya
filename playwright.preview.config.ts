import { defineConfig } from "@playwright/test";

// Review SF-5: the production path. Serves the built dist/ (run `npm run build` first) with `vite preview` on a fixed
// port, so the real stamped worker and the real registration run. Local only; nothing leaves the machine.
export default defineConfig({
  testDir: "tests/e2e-preview",
  testMatch: "**/*.spec.ts",
  reporter: "list",
  use: { baseURL: "http://localhost:5198" },
  webServer: {
    // Other steps and specs rebuild dist/ (bundle-budget test, routes test, zero-errors), which restores the template worker;
    // stamping here makes sure the preview serves the stamped one.
    command: "node scripts/stamp-sw.mjs && npx vite preview --port 5198 --strictPort",
    url: "http://localhost:5198",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
