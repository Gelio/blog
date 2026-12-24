import Link from "next/link";
import { getTopicPagePath } from "../TopicPage/route.ts";
import styles from "./Tags.module.css";

export const Tags = ({ names }: { names: string[] }) => (
  <ul className={styles.tags} aria-label="Topics">
    {names.map((name) => (
      <li key={name}>
        <Link className={styles.tag} href={getTopicPagePath(name)}>
          {name}
        </Link>
      </li>
    ))}
  </ul>
);
