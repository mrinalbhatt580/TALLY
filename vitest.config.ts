import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    env: {
      AUTH_SECRET: "test-secret-test-secret-test-secret-123",
      DEMO_ADMIN_PASSWORD: "admin-pass",
      DEMO_AGENT_PASSWORD: "agent-pass",
    },
    coverage: { reporter: ["text", "html"] },
  },
});
