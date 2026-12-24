import Image from "next/image";
import { employer } from "../../consts.ts";
import { getArticles } from "../../lib/content.ts";
import meImage from "../../public/images/me.jpg";
import { ArticleCards } from "../ArticleCard/ArticleCards.tsx";
import styles from "./HomePage.module.css";

export const HomePage = async () => (
  <>
    <div className="container">
      <div className={styles.intro}>
        <div>
          <h1>Hey, I&apos;m Greg</h1>
          <p>
            I&apos;m a Staff Software Engineer at{" "}
            <a href={employer.url}>{employer.name}</a>. Welcome to my blog!
          </p>
        </div>
        <Image
          className={styles.photo}
          src={meImage}
          alt=""
          sizes="160px"
          placeholder="blur"
          preload
        />
      </div>
    </div>

    <ArticleCards articles={await getArticles()} />
  </>
);
