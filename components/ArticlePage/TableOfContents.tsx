import type { Heading } from "../../lib/rehype-collect-headings.ts";
import styles from "./TableOfContents.module.css";

export const TableOfContents = ({ headings }: { headings: Heading[] }) => (
  <nav className={styles.container} aria-labelledby="table-of-contents">
    <h2 className={styles.title} id="table-of-contents">
      On this page
    </h2>
    <ul className={styles.list}>
      {headings.map(({ id, text, level }) => (
        <li key={id} data-level={level}>
          <a href={`#${id}`}>{text}</a>
        </li>
      ))}
    </ul>
  </nav>
);
