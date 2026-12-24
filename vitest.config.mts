import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/content/**/*.test.ts"],
    // NOTE: tests spawn the content-processing scripts as subprocesses
    testTimeout: 30_000,
  },
});
