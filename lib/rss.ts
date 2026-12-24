import type { Article } from "./content.ts";
import { markdownToText } from "./markdown.ts";

const xmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const escapeXML = (value: string) =>
  value.replace(/[&<>"']/g, (character) => xmlEntities[character]!);

const toRSSDate = (date: string) => new Date(date).toUTCString();

type RSSArticle = Pick<Article, "title" | "slug" | "summary" | "date">;

/** @see https://validator.w3.org/feed/docs/rss2.html */
export const createRSSFeed = (
  articles: readonly RSSArticle[],
  siteURL: URL,
): string => {
  const items = articles.map(({ title, slug, summary, date }) => {
    const url = escapeXML(new URL(`/article/${slug}`, siteURL).href);

    return `<item>
  <title>${escapeXML(title)}</title>
  <link>${url}</link>
  <description>${escapeXML(markdownToText(summary))}</description>
  <pubDate>${toRSSDate(date)}</pubDate>
  <guid>${url}</guid>
</item>`;
  });
  const latestArticle = articles[0];

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Greg Rozdzialik's blog</title>
<link>${siteURL.href}</link>
<description>Articles about stuff I find interesting. Mostly frontend and tech-related.</description>
<language>en-us</language>
<docs>https://validator.w3.org/feed/docs/rss2.html</docs>
<atom:link href="${new URL("/rss.xml", siteURL).href}" rel="self" type="application/rss+xml" />
${latestArticle ? `<pubDate>${toRSSDate(latestArticle.date)}</pubDate>` : ""}
${items.join("\n")}
</channel>
</rss>
`;
};
