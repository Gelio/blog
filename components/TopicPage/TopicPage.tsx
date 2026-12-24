import type { Article } from "../../lib/content.ts";
import { ArticleCard } from "../ArticleCard/ArticleCard.tsx";
import styles from "./TopicPage.module.css";

interface TopicPageProps {
  name: string;
  description: string;
  articles: Article[];
}

export const TopicPage = ({ name, description, articles }: TopicPageProps) => (
  <>
    <div className="responsive-container responsive-container-inline-padding page-content">
      <h1 className={`heading ${styles["page-title"]}`}>
        Articles about {name}
      </h1>

      <p>{description}</p>
    </div>

    <div
      className={`responsive-container responsive-container-inline-padding ${styles["article-cards"]}`}
    >
      {articles.map((article) => (
        <ArticleCard article={article} key={article.slug} />
      ))}
    </div>
  </>
);
