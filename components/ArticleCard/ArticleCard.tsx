import Link from "next/link";
import type { Article } from "../../lib/content.ts";
import { ArticleMeta } from "../ArticleMeta/ArticleMeta.tsx";
import { getArticlePagePath } from "../ArticlePage/route.ts";
import { MDXContent } from "../mdx/MDXContent.tsx";
import styles from "./ArticleCard.module.css";

interface ArticleCardProps {
  article: Article;
}

export const ArticleCard = ({ article }: ArticleCardProps) => (
  <article className={styles["article-card"]}>
    <h2 className={`${styles["article-title"]} article-title`}>
      {article.title}
    </h2>

    <ArticleMeta
      readingTimeMin={article.readingTimeMin}
      createdDate={article.date}
      tagNames={article.tags}
    />

    <div className={styles.summary}>
      <MDXContent source={article.summary} />
    </div>

    <Link
      href={getArticlePagePath(article.slug)}
      aria-label={`Read the article "${article.title}"`}
      className={styles["read-more-link"]}
    >
      Read more
    </Link>
  </article>
);
