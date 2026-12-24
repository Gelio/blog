import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import grayMatter from "gray-matter";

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
    const { data } = grayMatter(
      readFileSync(path.join(contentDirectory, "articles", filePath), "utf-8"),
    );

    return {
      slug: data.slug as string,
      title: data.title as string,
      date: (data.date as Date).toISOString().slice(0, 10),
      tags: (data.tags as string).split(",").map((tag) => tag.trim()),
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
