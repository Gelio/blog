import Link from "next/link";
import { githubProfileLink } from "../../consts.ts";
import { aboutPagePath } from "../AboutPage/route.ts";
import { homePagePath } from "../HomePage/route.ts";
import { topicsPagePath } from "../TopicsPage/route.ts";
import styles from "./Header.module.css";
import { GitHubIcon, RSSIcon } from "./icons.tsx";
import { NavLink } from "./NavLink.tsx";
import { ThemeToggle } from "./ThemeToggle.tsx";

export const Header = () => (
  <header className={styles.header}>
    <div className={`container ${styles.content}`}>
      <nav className={styles.nav} aria-label="Main">
        <Link className={styles.title} href={homePagePath}>
          Greg Rozdzialik
        </Link>
        <NavLink className={styles.link} href={topicsPagePath}>
          Topics
        </NavLink>
        <NavLink className={styles.link} href={aboutPagePath}>
          About
        </NavLink>
      </nav>

      <div className={styles.icons}>
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- not a page */}
        <a className={styles.icon} href="/rss.xml" aria-label="RSS feed">
          <RSSIcon />
        </a>
        <a
          className={styles.icon}
          href={githubProfileLink}
          aria-label="My GitHub profile"
        >
          <GitHubIcon />
        </a>
        <ThemeToggle className={styles.icon!} />
      </div>
    </div>
  </header>
);
