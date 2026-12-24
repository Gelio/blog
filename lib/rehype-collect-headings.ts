import type { Root } from "hast";
import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

const levels: Record<string, Heading["level"]> = { h2: 2, h3: 3 };

/** Adds headings that belong in the table of contents to `headings`. */
export const rehypeCollectHeadings =
  ({ headings }: { headings: Heading[] }) =>
  (tree: Root) => {
    visit(tree, "element", (node) => {
      const level = levels[node.tagName];
      if (level) {
        headings.push({
          id: String(node.properties.id),
          text: toString(node),
          level,
        });
      }
    });
  };
