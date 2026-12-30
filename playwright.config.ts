import { defineConfig } from "@playwright/test";

const url = "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  use: { baseURL: url },
  webServer: { command: "npm run dev", url },
});
