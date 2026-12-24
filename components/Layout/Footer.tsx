import { githubRepositoryLink } from "../../consts.ts";
import styles from "./Footer.module.css";

export const Footer = () => (
  <footer className={styles.footer}>
    <div className={`container ${styles.content}`}>
      <span>&copy; 2022-present Grzegorz Rozdzialik. All Rights Reserved.</span>
      <a href={githubRepositoryLink}>Source code</a>
    </div>
  </footer>
);
