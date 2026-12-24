import type { MDXComponents } from "mdx/types";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  HTMLAttributes,
  ImgHTMLAttributes,
} from "react";
import styles from "./components.module.css";
import { CopyCodeButton } from "./CopyCodeButton.tsx";

const MDXLink = ({
  href,
  children,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement>) => {
  if (!href) {
    throw new Error("Link does not have a href");
  }

  return href.startsWith("/") ? (
    <Link {...props} href={href as Route}>
      {children}
    </Link>
  ) : (
    <a {...props} href={href}>
      {children}
    </a>
  );
};

const MDXImage = ({
  src,
  alt,
  width,
  height,
}: ImgHTMLAttributes<HTMLImageElement>) => (
  <Image
    className={styles.image}
    // NOTE: `rehypeImageSize` ensures that these exist
    src={src as string}
    width={Number(width)}
    height={Number(height)}
    alt={alt ?? ""}
    sizes="(min-width: 752px) 720px, 100vw"
  />
);

const Pre = ({ className = "", ...props }: HTMLAttributes<HTMLPreElement>) => (
  <div className={styles["code-block"]}>
    <pre {...props} className={`${className} ${styles.pre}`} />
    <CopyCodeButton className={styles["copy-button"]} />
  </div>
);

const createHeading = (Heading: "h2" | "h3") => {
  const MDXHeading = ({ id, children }: HTMLAttributes<HTMLHeadingElement>) => (
    <div className={styles.heading}>
      <Heading id={id}>{children}</Heading>
      {/* NOTE: outside of the heading, so it is not a part of its name */}
      <a href={`#${id}`} aria-labelledby={id}>
        <span aria-hidden>#</span>
      </a>
    </div>
  );

  return MDXHeading;
};

export const baseMDXComponents = {
  a: MDXLink,
  img: MDXImage,
  h2: createHeading("h2"),
  h3: createHeading("h3"),
  pre: Pre,
  code: (props) => <code {...props} className={styles.code} />,
  blockquote: (props) => (
    <blockquote {...props} className={styles.blockquote} />
  ),
  li: (props) => <li {...props} className={styles["list-item"]} />,
} satisfies MDXComponents;
