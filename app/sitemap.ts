import type { MetadataRoute } from "next";
import { getArticles, getTopics } from "../lib/content.ts";
import { getSiteURL } from "../lib/site.ts";

const sitemap = (): MetadataRoute.Sitemap => {
  const toURL = (path: string) => new URL(path, getSiteURL()).href;

  return [
    { url: toURL("/") },
    { url: toURL("/about") },
    { url: toURL("/topics") },
    ...getTopics().map(({ name }) => ({ url: toURL(`/topic/${name}`) })),
    ...getArticles().map(({ slug, date }) => ({
      url: toURL(`/article/${slug}`),
      lastModified: date,
    })),
  ];
};

export default sitemap;
