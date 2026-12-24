import { getArticles } from "../../lib/content.ts";
import { createRSSFeed } from "../../lib/rss.ts";
import { getSiteURL } from "../../lib/site.ts";

export const dynamic = "force-static";

export const GET = () =>
  new Response(createRSSFeed(getArticles(), getSiteURL()), {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
