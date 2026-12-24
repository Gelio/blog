import type { Route } from "next";

export const getArticlePagePath = (slug: string) => `/article/${slug}` as Route;

/** Animates the title between the lists of articles and the article page */
export const getArticleTitleTransitionName = (slug: string) =>
  `article-title-${slug}`;
