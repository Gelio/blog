import "server-only";
import {
  type Article,
  type Content,
  openContent,
  type Topic,
  type TopicSummary,
} from "@gregroz/content";
import { cache } from "react";

export type { Article };

/**
 * The only place where the application reads the content.
 *
 * There is no error handling on purpose. All pages are prerendered, so an error
 * fails the build instead of being shown to the readers.
 */
const readContent = <Result>(read: (content: Content) => Result): Result => {
  // NOTE: the database is replaced when the content changes in development, so
  // it cannot stay open
  const content = openContent("content-indexes/content.db");
  try {
    return read(content);
  } finally {
    content.close();
  }
};

export const getArticles = cache((): Article[] =>
  readContent((content) => content.getArticles()),
);

export const getArticle = cache((slug: string): Article | undefined =>
  readContent((content) => content.getArticle(slug)),
);

export const getTopics = cache((): TopicSummary[] =>
  readContent((content) => content.getTopics()),
);

export const getTopic = cache((name: string): Topic | undefined =>
  readContent((content) => content.getTopic(name)),
);
