import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // NOTE: tests spawn the CLI as a subprocess
    testTimeout: 30_000,
  },
});
