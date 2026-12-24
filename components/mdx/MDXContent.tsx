import { evaluate } from "@mdx-js/mdx";
import rehypeShiki, { type RehypeShikiOptions } from "@shikijs/rehype";
import type { MDXComponents } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import { rehypeImageSize } from "../../lib/rehype-image-size.ts";
import { baseMDXComponents } from "./components.tsx";

const shikiOptions: RehypeShikiOptions = {
  theme: "gruvbox-dark-medium",
  // NOTE: load only the languages that are used
  langs: [],
  lazy: true,
  defaultLanguage: "text",
};

interface MDXContentProps {
  /** Must not contain the frontmatter */
  source: string;
  components?: MDXComponents;
}

export const MDXContent = async ({ source, components }: MDXContentProps) => {
  const { default: Content } = await evaluate(source, {
    ...runtime,
    rehypePlugins: [[rehypeShiki, shikiOptions], rehypeImageSize],
  });

  return <Content components={{ ...baseMDXComponents, ...components }} />;
};
