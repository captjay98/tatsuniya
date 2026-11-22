import { defineConfig } from "vitest/config";

// Playwright specs under tests/e2e are run by `npx playwright test`, never by Vitest.
export default defineConfig({
  test: { include: ["tests/unit/**/*.test.ts", "tests/property/**/*.test.ts", "tests/unit/**/*Test.ts", "tests/property/**/*Test.ts"] },
});
