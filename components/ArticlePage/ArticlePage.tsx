import { readFile } from "node:fs/promises";
import grayMatter from "gray-matter";
import type { getArticle } from "../../lib/content.ts";
import { MDXContent } from "../mdx/MDXContent.tsx";
import { WithWrappedCodeBlock } from "../WithWrappedCodeBlock/WithWrappedCodeBlock.tsx";
import { ArticleHeader } from "./ArticleHeader.tsx";

interface ArticlePageProps {
  article: NonNullable<Awaited<ReturnType<typeof getArticle>>>;
}

export const ArticlePage = async ({ article }: ArticlePageProps) => {
  const { content } = grayMatter(await readFile(article.filePath, "utf-8"));

  return (
    <article className="page-content">
      <ArticleHeader
        title={article.title}
        readingTimeMin={article.readingTimeMin}
        createdDate={article.date}
        tagNames={article.tags}
      />

      <section className="responsive-container responsive-container-inline-padding">
        <MDXContent source={content} components={{ WithWrappedCodeBlock }} />
      </section>
    </article>
  );
};
