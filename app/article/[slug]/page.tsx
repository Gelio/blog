import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePage } from "../../../components/ArticlePage/ArticlePage.tsx";
import { getArticle, getArticles } from "../../../lib/content.ts";
import { markdownToText } from "../../../lib/markdown.ts";

export const dynamicParams = false;

export const generateStaticParams = async () =>
  (await getArticles()).map(({ slug }) => ({ slug }));

const resolveArticle = async (params: PageProps<"/article/[slug]">["params"]) =>
  (await getArticle((await params).slug)) ?? notFound();

export const generateMetadata = async ({
  params,
}: PageProps<"/article/[slug]">): Promise<Metadata> => {
  const { title, summary } = await resolveArticle(params);

  return { title, description: markdownToText(summary) };
};

const Page = async ({ params }: PageProps<"/article/[slug]">) => (
  <ArticlePage article={await resolveArticle(params)} />
);

export default Page;
