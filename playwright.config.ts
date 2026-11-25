import { defineConfig } from "@playwright/test";

// Local only: serves `vite dev` on a fixed port; nothing leaves the machine.
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  reporter: "list",
  // TE-7: the specs that serve dist/client read a copy taken before any worker starts (zero-errors rebuilds dist/ mid-run).
  globalSetup: "./tests/e2e/global-setup.ts",
  use: { baseURL: "http://localhost:5199" },
  webServer: {
    command: "npx vite dev --port 5199 --strictPort",
    url: "http://localhost:5199",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
