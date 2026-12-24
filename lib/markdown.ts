import { toString } from "mdast-util-to-string";
import { remark } from "remark";

/** Returns only the text, without any Markdown syntax. */
export const markdownToText = (markdown: string): string =>
  toString(remark().parse(markdown)).replace(/\s+/g, " ");
