import Link from "next/link";
import type { Article } from "../../lib/content.ts";
import styles from "./AdjacentArticles.module.css";
import { getArticlePagePath } from "./route.ts";

interface AdjacentArticlesProps {
  newer: Article | undefined;
  older: Article | undefined;
}

export const AdjacentArticles = ({ newer, older }: AdjacentArticlesProps) => (
  <nav className={styles.container} aria-label="More articles">
    {older && <AdjacentArticle label="Older" article={older} />}
    {newer && <AdjacentArticle label="Newer" article={newer} />}
  </nav>
);

const AdjacentArticle = ({
  label,
  article,
}: {
  label: string;
  article: Article;
}) => (
  <Link className={styles.link} href={getArticlePagePath(article.slug)}>
    <span className={styles.label}>{label}</span> {article.title}
  </Link>
);
