import type { Root } from "hast";
import { imageSizeFromFile } from "image-size/fromFile";
import path from "node:path";
import { visit } from "unist-util-visit";

/** Adds dimensions to local images, so the layout does not shift when they load. */
export const rehypeImageSize = () => async (tree: Root) => {
  const pending: Promise<void>[] = [];

  visit(tree, "element", ({ tagName, properties }) => {
    if (tagName !== "img") {
      return;
    }

    const { src } = properties;
    if (typeof src !== "string" || !src.startsWith("/")) {
      throw new Error(`Only local images are supported. Received ${src}`);
    }

    pending.push(
      imageSizeFromFile(path.join(process.cwd(), "public", src)).then(
        ({ width, height }) => {
          properties.width = width;
          properties.height = height;
        },
      ),
    );
  });

  await Promise.all(pending);
};
