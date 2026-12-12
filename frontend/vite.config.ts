import { defineConfig } from "vitest/config";
export default defineConfig({
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
  test: {
    include: ["src/**/*.test.tsx"],
    environment: "jsdom",
    coverage: {
      include: ["src/App.tsx", "src/api.ts"],
      thresholds: { lines: 81, statements: 81, functions: 81, branches: 81 },
    },
  },
});
