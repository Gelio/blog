import Link from "next/link";
import { ViewTransition } from "react";
import type { Article } from "../../lib/content.ts";
import { ArticleMeta } from "../ArticleMeta/ArticleMeta.tsx";
import {
  getArticlePagePath,
  getArticleTitleTransitionName,
} from "../ArticlePage/route.ts";
import { MDXContent } from "../mdx/MDXContent.tsx";
import styles from "./ArticleCard.module.css";

const ArticleCard = ({ article }: { article: Article }) => (
  <article className={styles.card}>
    <ViewTransition name={getArticleTitleTransitionName(article.slug)}>
      <h2 className={styles.title}>
        <Link href={getArticlePagePath(article.slug)}>{article.title}</Link>
      </h2>
    </ViewTransition>

    <div className={styles.summary}>
      <MDXContent source={article.summary} />
    </div>

    <ArticleMeta article={article} />
  </article>
);

export const ArticleCards = ({ articles }: { articles: Article[] }) => (
  <div className="container">
    {articles.map((article) => (
      <ArticleCard article={article} key={article.slug} />
    ))}
  </div>
);
