import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://127.0.0.1:8047", trace: "retain-on-failure" },
  webServer: {
    command:
      "python -m uvicorn app.main:create_app --factory --app-dir ../backend --port 8047",
    env: {
      STATIC_DIR: "dist",
      DATABASE_PATH: "test-results.db",
      OPENAI_API_KEY: "",
    },
    url: "http://127.0.0.1:8047/api/health",
  },
});
