import Link from "next/link";
import { getTopics } from "../../lib/content.ts";
import { getTopicPagePath } from "../TopicPage/route.ts";
import styles from "./TopicsPage.module.css";

export const TopicsPage = async () => (
  <div className="container">
    <h1>Topics I write about</h1>

    <ul className={styles.topics}>
      {(await getTopics()).map(({ name, description, articleCount }) => (
        <li key={name} className={styles.topic}>
          <h2 className={styles.name}>
            <Link href={getTopicPagePath(name)}>{name}</Link>
          </h2>
          <span className={styles.count}>
            {articleCount} {articleCount === 1 ? "article" : "articles"}
          </span>
          <p className={styles.description}>{description}</p>
        </li>
      ))}
    </ul>
  </div>
);
