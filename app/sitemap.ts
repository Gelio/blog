import type { MetadataRoute } from "next";
import { getArticles, getTopics } from "../lib/content.ts";
import { getSiteURL } from "../lib/site.ts";

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const [articles, topics] = await Promise.all([getArticles(), getTopics()]);
  const toURL = (path: string) => new URL(path, getSiteURL()).href;

  return [
    { url: toURL("/") },
    { url: toURL("/about") },
    { url: toURL("/topics") },
    ...topics.map(({ name }) => ({ url: toURL(`/topic/${name}`) })),
    ...articles.map(({ slug, date }) => ({
      url: toURL(`/article/${slug}`),
      lastModified: date,
    })),
  ];
};

export default sitemap;
