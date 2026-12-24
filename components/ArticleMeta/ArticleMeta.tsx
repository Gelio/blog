import type { Article } from "../../lib/content.ts";
import { Tags } from "../Tags/Tags.tsx";
import styles from "./ArticleMeta.module.css";

interface ArticleMetaProps {
  article: Pick<Article, "date" | "readingTimeMin" | "tags">;
}

export const ArticleMeta = ({
  article: { date, readingTimeMin, tags },
}: ArticleMetaProps) => (
  <div className={styles.container}>
    <time dateTime={date}>{date}</time>
    <span>{Math.ceil(readingTimeMin)} min read</span>
    <Tags names={tags} />
  </div>
);
