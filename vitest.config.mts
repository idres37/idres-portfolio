import path from "node:path";
import { defineConfig } from "vitest/config";

// Unit tests: pure logic (quote, WhatsApp, contact validation, gallery auth, content schemas).

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "server-only": path.resolve(import.meta.dirname, "tests/stubs/server-only.ts"),
    },
  },
  test: {
    include: ["tests/unit/**/*.test.ts"],
    environment: "node",
  },
});
