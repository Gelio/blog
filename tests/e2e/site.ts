import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

/**
 * Reads the content directly, independently of the content-processing code, so
 * the tests notice when that code loses or changes an article.
 */
const contentDirectory = path.join(process.cwd(), "content");

export interface ExpectedArticle {
  slug: string;
  title: string;
  /** In the YYYY-MM-DD format */
  date: string;
  tags: string[];
}

export const articles: ExpectedArticle[] = readdirSync(
  path.join(contentDirectory, "articles"),
  { recursive: true, encoding: "utf-8" },
)
  .filter((filePath) => filePath.endsWith(".mdx"))
  .map((filePath) => {
    const source = readFileSync(
      path.join(contentDirectory, "articles", filePath),
      "utf-8",
    );
    const { slug, title, date, tags } = parse(
      source.split(/^---$/m)[1]!,
    ) as Record<"slug" | "title" | "date" | "tags", string>;

    return {
      slug,
      title,
      date,
      tags: tags.split(",").map((tag) => tag.trim()),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export const topics = [...new Set(articles.flatMap(({ tags }) => tags))].sort();

export const pages = {
  home: "/",
  about: "/about",
  topics: "/topics",
  topic: "/topic/TypeScript",
  articleWithImages: "/article/collecting-multiple-errors-fp-ts",
  articleWithWrappedCode: "/article/indexing-blog-articles",
  notFound: "/this-page-does-not-exist",
} as const;

/**
 * Articles published on the same day have no defined order. Sorts them by slug
 * so lists of articles can be compared.
 */
export const withStableOrder = <T extends { slug: string; date: string }>(
  articles: T[],
) =>
  articles.toSorted(
    (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
  );
