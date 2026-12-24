import Image from "next/image";
import { employer, githubProfileLink } from "../../consts.ts";
import meImage from "../../public/images/me.jpg";
import styles from "./AboutPage.module.css";

export const AboutPage = () => {
  return (
    <div className={`${styles.content} container`}>
      <div className={styles["left-column"]}>
        <h1>About me</h1>

        <p>
          My name is Grzegorz Rozdzialik (pronounced “Rossgialik”), but I go by{" "}
          <strong>Greg</strong>. I am a Staff Software Engineer working at{" "}
          <a href={employer.url}>{employer.name}</a>.
        </p>
      </div>

      <div className={styles["hero-image-container"]}>
        <Image
          className={styles["hero-image"]}
          src={meImage}
          alt="A picture of me in Vienna"
          sizes="(min-width: 800px) 360px, 100vw"
          placeholder="blur"
        />
      </div>

      <div className={styles["left-column"]}>
        <p>
          My primary interests are frontend-related, but recently I found myself
          pulled towards Rust more often.
        </p>

        <p>
          Outside of work, I enjoy weightlifting, reading books, and
          snowboarding.
        </p>

        <p>
          You can find more of my work on{" "}
          <a href={githubProfileLink}>my GitHub profile</a>.
        </p>
      </div>
    </div>
  );
};
