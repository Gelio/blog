import { evaluate } from "@mdx-js/mdx";
import rehypeShiki, { type RehypeShikiOptions } from "@shikijs/rehype";
import type { MDXComponents } from "mdx/types";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import {
  rehypeCollectHeadings,
  type Heading,
} from "../../lib/rehype-collect-headings.ts";
import { rehypeImageSize } from "../../lib/rehype-image-size.ts";
import { baseMDXComponents } from "./components.tsx";

const shikiOptions: RehypeShikiOptions = {
  themes: {
    light: "github-light-high-contrast",
    dark: "github-dark-default",
  },
  defaultColor: "light-dark()",
  // NOTE: load only the languages that are used
  langs: [],
  lazy: true,
  defaultLanguage: "text",
};

export const compileMDX = async (source: string) => {
  const headings: Heading[] = [];
  const { default: Content } = await evaluate(source, {
    ...runtime,
    // NOTE: ignores the frontmatter
    remarkPlugins: [remarkFrontmatter],
    rehypePlugins: [
      rehypeSlug,
      [rehypeCollectHeadings, { headings }],
      [rehypeShiki, shikiOptions],
      rehypeImageSize,
    ],
  });

  return { Content, headings };
};

interface MDXContentProps {
  source: string;
  components?: MDXComponents;
}

export const MDXContent = async ({ source, components }: MDXContentProps) => {
  const { Content } = await compileMDX(source);

  return <Content components={{ ...baseMDXComponents, ...components }} />;
};
