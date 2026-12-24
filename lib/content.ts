import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { z } from "zod";
import {
  indexedArticleMetadataSchema,
  type IndexedArticleMetadata,
} from "../content-processing/indexes/schema.ts";

/**
 * The only place where the application reads the content.
 *
 * There is no error handling on purpose. All pages are prerendered, so an error
 * fails the build instead of being shown to the readers.
 */

const readIndex = async <Output>(name: string, schema: z.ZodType<Output>) =>
  schema.parse(
    JSON.parse(
      await readFile(
        path.join(process.cwd(), "content-indexes", name),
        "utf-8",
      ),
    ),
  );

export interface Article extends Omit<IndexedArticleMetadata, "date"> {
  /** In the YYYY-MM-DD format */
  date: string;
}

const toArticle = (metadata: IndexedArticleMetadata): Article => ({
  ...metadata,
  date: metadata.date.slice(0, 10),
});

export interface ArticleWithSource extends Article {
  /** Relative to the root of the repository */
  filePath: string;
}

export const getArticles = cache(async (): Promise<Article[]> => {
  const articles = await readIndex(
    "all-articles.json",
    z.array(indexedArticleMetadataSchema),
  );

  return articles.map(toArticle);
});

export const getArticle = cache(
  async (slug: string): Promise<ArticleWithSource | undefined> => {
    const articlesBySlug = await readIndex(
      "slug-reverse-mapping.json",
      z.record(
        z.string(),
        z.object({
          filePath: z.string(),
          metadata: indexedArticleMetadataSchema,
        }),
      ),
    );
    const article = articlesBySlug[slug];

    return (
      article && { ...toArticle(article.metadata), filePath: article.filePath }
    );
  },
);

const getTopicNames = cache(() =>
  readIndex("topics.json", z.array(z.string())),
);

export interface TopicSummary {
  name: string;
  description: string;
  articleCount: number;
}

export const getTopics = cache(async (): Promise<TopicSummary[]> =>
  Promise.all(
    (await getTopicNames()).map(async (name) => {
      const { description, articles } = (await getTopic(name))!;

      return { name, description, articleCount: articles.length };
    }),
  ),
);

export const getTopic = cache(
  async (
    name: string,
  ): Promise<{ description: string; articles: Article[] } | undefined> => {
    if (!(await getTopicNames()).includes(name)) {
      return undefined;
    }

    const { description, articles } = await readIndex(
      `topics/${name}.json`,
      z.object({
        description: z.string(),
        articles: z.array(indexedArticleMetadataSchema),
      }),
    );

    return {
      description: description.trim(),
      articles: articles.map(toArticle),
    };
  },
);
