import styles from "./ArticleMeta.module.css";

import { Tags } from "../Tags/Tags.tsx";

interface ArticleMetaProps {
  /** In the YYYY-MM-DD format */
  createdDate: string;
  readingTimeMin: number;
  tagNames: string[];
}

export const ArticleMeta = ({
  createdDate,
  readingTimeMin,
  tagNames,
}: ArticleMetaProps) => (
  <div className={styles.container}>
    <time className={styles.item} dateTime={createdDate}>
      {createdDate}
    </time>
    <span className={styles.item}>{formatReadingTime(readingTimeMin)}</span>
    <span className={styles.item}>
      <Tags names={tagNames} />
    </span>
  </div>
);

const formatReadingTime = (readingTimeMin: number) => {
  const roundedReadingTimeMin = Math.ceil(readingTimeMin);

  return `${roundedReadingTimeMin} minute${
    roundedReadingTimeMin === 1 ? "" : "s"
  } read`;
};
