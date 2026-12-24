import Image from "next/image";
import Link from "next/link";
import type { MDXComponents } from "mdx/types";
import type {
  AnchorHTMLAttributes,
  HTMLAttributes,
  HTMLProps,
  ReactNode,
} from "react";
import type { Route } from "next";
import styles from "./components.module.css";

// MDX components
// @see https://nextjs.org/docs/pages/guides/mdx#add-an-mdx-componentstsx-file

const MDXLink = (props: AnchorHTMLAttributes<HTMLAnchorElement>) =>
  props.href ? (
    <Link {...props} href={props.href as Route} />
  ) : (
    (() => {
      throw new Error("Link does not have a href");
    })()
  );

const MDXImage = ({ src, alt, width, height }: HTMLProps<HTMLImageElement>) => (
  <Image
    className={styles["responsive-image"]}
    // NOTE: `rehypeImageSize` ensures that these exist
    src={src!}
    width={Number(width)}
    height={Number(height)}
    alt={alt ?? ""}
  />
);

const BlockQuote = ({ children }: { children: ReactNode }) => {
  return <blockquote className={styles.blockquote}>{children}</blockquote>;
};

const Pre = (props: HTMLAttributes<HTMLPreElement>) => (
  <pre {...props} className={`${props.className ?? ""} ${styles.pre}`} />
);

const ListItem = ({ children }: { children: ReactNode }) => {
  return <li className={styles["list-item"]}>{children}</li>;
};

export const baseMDXComponents = {
  a: MDXLink,
  img: MDXImage,
  h2: ({ children }: { children: ReactNode }) => (
    <h2 className={styles.h2}>{children}</h2>
  ),
  h3: ({ children }: { children: ReactNode }) => (
    <h3 className={styles.h3}>{children}</h3>
  ),
  blockquote: BlockQuote,
  code: (props: HTMLAttributes<HTMLElement>) => (
    <code {...props} className={styles.code} />
  ),
  pre: Pre,
  li: ListItem,
} satisfies MDXComponents;
