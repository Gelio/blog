import { getArticles } from "../../lib/content.ts";
import { ArticleCard } from "../ArticleCard/ArticleCard.tsx";
import styles from "./HomePage.module.css";

export const HomePage = async () => {
  const articles = await getArticles();

  return (
    <>
      <div className="responsive-container responsive-container-inline-padding page-content">
        <p>Hey, I&apos;m Greg, welcome to my blog!</p>
      </div>

      <div
        className={`responsive-container responsive-container-inline-padding ${styles.cards}`}
      >
        {articles.map((article) => (
          <ArticleCard article={article} key={article.slug} />
        ))}
      </div>
    </>
  );
};
