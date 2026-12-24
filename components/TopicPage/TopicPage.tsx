import type { Article } from "../../lib/content.ts";
import { ArticleCards } from "../ArticleCard/ArticleCards.tsx";

interface TopicPageProps {
  name: string;
  description: string;
  articles: Article[];
}

export const TopicPage = ({ name, description, articles }: TopicPageProps) => (
  <>
    <div className="container">
      <h1>Articles about {name}</h1>
      <p>{description}</p>
    </div>

    <ArticleCards articles={articles} />
  </>
);
