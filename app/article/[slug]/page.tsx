import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "../../../components/ArticlePage/ArticlePage.tsx";
import { getArticlePagePath } from "../../../components/ArticlePage/route.ts";
import { getArticle, getArticles } from "../../../lib/content.ts";
import { markdownToText } from "../../../lib/markdown.ts";
import { getSiteURL, rssAlternate, siteName } from "../../../lib/site.ts";

export const dynamicParams = false;

export const generateStaticParams = async () =>
  (await getArticles()).map(({ slug }) => ({ slug }));

const resolveArticle = async (params: PageProps<"/article/[slug]">["params"]) =>
  (await getArticle((await params).slug)) ?? notFound();

export const generateMetadata = async ({
  params,
}: PageProps<"/article/[slug]">): Promise<Metadata> => {
  const { title, summary, slug, date, tags } = await resolveArticle(params);
  const description = markdownToText(summary);
  const url = getArticlePagePath(slug);

  return {
    title,
    description,
    alternates: { canonical: url, types: rssAlternate },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName,
      publishedTime: date,
      tags,
    },
  };
};

const Page = async ({ params }: PageProps<"/article/[slug]">) => {
  const article = await resolveArticle(params);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: article.title,
            description: markdownToText(article.summary),
            datePublished: article.date,
            url: new URL(getArticlePagePath(article.slug), getSiteURL()).href,
            author: {
              "@type": "Person",
              name: siteName,
              url: new URL("/about", getSiteURL()).href,
            },
            // NOTE: prevents closing the script tag
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <ArticlePage article={article} />
    </>
  );
};

export default Page;
