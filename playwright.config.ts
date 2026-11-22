import { defineConfig } from "@playwright/test";

// Local only: serves `vite dev` on a fixed port; nothing leaves the machine.
export default defineConfig({
  testDir: "tests/e2e",
  testMatch: "**/*.spec.ts",
  reporter: "list",
  use: { baseURL: "http://localhost:5199" },
  webServer: {
    command: "npx vite dev --port 5199 --strictPort",
    url: "http://localhost:5199",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
