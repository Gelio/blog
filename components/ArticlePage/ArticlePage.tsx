import { readFile } from "node:fs/promises";
import grayMatter from "gray-matter";
import { ViewTransition } from "react";
import { githubRepositoryLink } from "../../consts.ts";
import {
  type Article,
  type ArticleWithSource,
  getArticles,
} from "../../lib/content.ts";
import { ArticleMeta } from "../ArticleMeta/ArticleMeta.tsx";
import { baseMDXComponents } from "../mdx/components.tsx";
import { compileMDX } from "../mdx/MDXContent.tsx";
import { WithWrappedCodeBlock } from "../WithWrappedCodeBlock/WithWrappedCodeBlock.tsx";
import { AdjacentArticles } from "./AdjacentArticles.tsx";
import styles from "./ArticlePage.module.css";
import { getArticleTitleTransitionName } from "./route.ts";
import { TableOfContents } from "./TableOfContents.tsx";

/** Short articles are easy to skim without a table of contents */
const minHeadingsForTableOfContents = 3;

export const ArticlePage = async ({
  article,
}: {
  article: ArticleWithSource;
}) => {
  const { content } = grayMatter(await readFile(article.filePath, "utf-8"));
  const { Content, headings } = await compileMDX(content);

  return (
    <div className={`container ${styles.layout}`}>
      <article className={styles.article}>
        <header className={styles.header}>
          <ViewTransition name={getArticleTitleTransitionName(article.slug)}>
            <h1>{article.title}</h1>
          </ViewTransition>
          <ArticleMeta article={article} />
        </header>

        {headings.length >= minHeadingsForTableOfContents && (
          <aside className={styles.aside}>
            <TableOfContents headings={headings} />
          </aside>
        )}

        <Content components={{ ...baseMDXComponents, WithWrappedCodeBlock }} />
      </article>

      <p className={styles.edit}>
        Found a mistake?{" "}
        <a href={`${githubRepositoryLink}/edit/main/${article.filePath}`}>
          Edit this article on GitHub
        </a>
      </p>

      <AdjacentArticles {...await getAdjacentArticles(article)} />
    </div>
  );
};

const getAdjacentArticles = async (
  article: Article,
): Promise<{ newer: Article | undefined; older: Article | undefined }> => {
  const articles = await getArticles();
  const index = articles.findIndex(({ slug }) => slug === article.slug);

  return { newer: articles[index - 1], older: articles[index + 1] };
};
