import { spawn, spawnSync } from "node:child_process";
import { watch } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";

/**
 * Runs the development server and reprocesses the content when it changes.
 *
 * `app/api/content-changes` tells the browser when the processing is done.
 */
const processContent = () =>
  spawnSync("npm", ["run", "--silent", "process-content"], {
    stdio: "inherit",
  }).status === 0;

if (!processContent()) {
  process.exit(1);
}

const next = spawn(
  process.execPath,
  // NOTE: `npx` would not pass the signals below to Next.js
  ["node_modules/next/dist/bin/next", "dev", ...process.argv.slice(2)],
  { stdio: "inherit" },
);
next.on("exit", (code) => process.exit(code ?? 0));
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => next.kill(signal));
}

let changeId = 0;
for await (const _ of watch("content", { recursive: true })) {
  const currentChangeId = ++changeId;
  // NOTE: editors emit multiple events for a single save
  void sleep(100).then(() => {
    if (currentChangeId === changeId) {
      processContent();
    }
  });
}
