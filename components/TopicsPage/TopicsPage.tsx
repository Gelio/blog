import Link from "next/link";
import { getTopics } from "../../lib/content.ts";
import { getTopicPagePath } from "../TopicPage/route.ts";
import styles from "./TopicsPage.module.css";

export const TopicsPage = async () => {
  const topics = await getTopics();

  return (
    <>
      <div className="responsive-container responsive-container-inline-padding page-content">
        <h1 className="heading">Topics I write about</h1>
      </div>

      <div
        className={`responsive-container responsive-container-inline-padding ${styles.topics}`}
      >
        {topics.map((topic) => (
          <Link
            className={`decoration-on-hover ${styles["topic-link"]}`}
            href={getTopicPagePath(topic)}
            key={topic}
          >
            {topic}
          </Link>
        ))}
      </div>
    </>
  );
};
