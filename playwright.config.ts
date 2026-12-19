import { defineConfig, devices } from "@playwright/test";

const env = {
  AUTH_SECRET: "e2e-secret-e2e-secret-e2e-secret-1234",
  DEMO_ADMIN_PASSWORD: "e2e-admin-pass",
  DEMO_AGENT_PASSWORD: "e2e-agent-pass",
  GEMINI_API_KEY: "",
};
export default defineConfig({
  testDir: "./e2e",
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000/login",
    timeout: 180_000,
    reuseExistingServer: !process.env.CI,
    env,
  },
});
