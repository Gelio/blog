import { cp, rm } from "node:fs/promises";

/** Makes the images that are stored next to the articles publicly available. */
const source = "content/articles";
const destination = "public/static-content";

await rm(destination, { recursive: true, force: true });
await cp(source, destination, {
  recursive: true,
  filter: (filePath) => !filePath.endsWith(".mdx"),
});
