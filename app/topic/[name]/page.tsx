import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicPage } from "../../../components/TopicPage/TopicPage.tsx";
import { getTopic, getTopics } from "../../../lib/content.ts";

export const dynamicParams = false;

export const generateStaticParams = async () =>
  (await getTopics()).map(({ name }) => ({ name }));

const resolveTopic = async (params: PageProps<"/topic/[name]">["params"]) => {
  const name = decodeURIComponent((await params).name);
  const topic = await getTopic(name);

  return topic ? { name, ...topic } : notFound();
};

export const generateMetadata = async ({
  params,
}: PageProps<"/topic/[name]">): Promise<Metadata> => {
  const { name, description } = await resolveTopic(params);

  return {
    title: `${name} articles`,
    description: `Articles about ${name}. ${description}`,
  };
};

const Page = async ({ params }: PageProps<"/topic/[name]">) => (
  <TopicPage {...await resolveTopic(params)} />
);

export default Page;
