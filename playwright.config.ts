import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:4700/";

export default defineConfig({
  testDir: "tests",
  reporter: "list",
  timeout: process.env.SLOW ? 180_000 : 30_000,
  use: {
    baseURL: url,
    // The whole browser, not Playwright's smaller headless one. CHANNEL=chrome
    // tries the Chrome that is installed here.
    channel: process.env.CHANNEL ?? "chromium",
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      // Chrome builds its accessibility tree, and prints its warnings about
      // it, only while something uses it. This switches it on.
      args: ["--force-renderer-accessibility"],
      slowMo: process.env.SLOW ? 600 : 0,
    },
  },
  webServer: { command: "bun src/serve.ts", url, reuseExistingServer: true },
});
