import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["**/__tests__/**/*.test.ts"],
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: [
        "services/gamification/**",
        "app/actions/**"
      ]
    }
  },
  resolve: {
    alias: {
      // Permite importar "@repo/db" en tests sin el runtime de Next.js
      "@repo/db": path.resolve(__dirname, "../../packages/db/src")
    }
  }
});
