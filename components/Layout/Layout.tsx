import type { ReactNode } from "react";
import { Footer } from "./Footer.tsx";
import { Header } from "./Header.tsx";
import styles from "./Layout.module.css";

export const Layout = ({ children }: { children: ReactNode }) => (
  <div className={styles["layout-container"]}>
    <a className={`visually-hidden ${styles["skip-link"]}`} href="#content">
      Skip to content
    </a>
    <Header />
    <main className={styles.main} id="content" tabIndex={-1}>
      {children}
    </main>
    <Footer />
  </div>
);
