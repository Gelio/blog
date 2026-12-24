import { expect, test } from "@playwright/test";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { articles, pages, topics, withStableOrder } from "./site.ts";

test.skip(({ isMobile }) => isMobile);

for (const name of [
  "home",
  "about",
  "topics",
  "topic",
  "articleWithImages",
] as const) {
  test(`${name} page has metadata`, async ({ page }) => {
    await page.goto(pages[name]);

    await expect(page).toHaveTitle(/.+/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.{10,}/,
    );
    await expect(
      page.locator('link[rel="alternate"][type="application/rss+xml"]'),
    ).toHaveAttribute("href", /\/rss\.xml$/);
  });
}

test("article description has no Markdown syntax", async ({ page }) => {
  await page.goto("/article/awaiting-problems-in-javascript");

  const description = await page
    .locator('meta[name="description"]')
    .getAttribute("content");
  expect(description).toContain("Does await solve the problems of");
});

test("RSS feed lists all articles", async ({ request }) => {
  const response = await request.get("/rss.xml");
  expect(response.status()).toBe(200);

  const xml = await response.text();
  expect(XMLValidator.validate(xml)).toBe(true);

  const { channel } = new XMLParser().parse(xml).rss;
  expect(channel.title).toBe("Greg Rozdzialik's blog");

  const items = channel.item as Record<string, string>[];
  const parsedItems = items.map(({ title, link, guid, pubDate }) => ({
    title,
    slug: new URL(link!).pathname.replace("/article/", ""),
    guidPath: new URL(guid!).pathname,
    date: new Date(pubDate!).toISOString().slice(0, 10),
  }));
  expect(parsedItems.map(({ date }) => date)).toEqual(
    articles.map(({ date }) => date),
  );
  expect(withStableOrder(parsedItems)).toEqual(
    withStableOrder(
      articles.map(({ title, slug, date }) => ({
        title,
        slug,
        // NOTE: changing guids makes feed readers show old articles as new
        guidPath: `/article/${slug}`,
        date,
      })),
    ),
  );
});

test("sitemap lists all articles and topics", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const { urlset } = new XMLParser().parse(xml);
  const paths = (urlset.url as { loc: string }[]).map(({ loc }) =>
    decodeURI(new URL(loc).pathname),
  );

  expect(paths.toSorted()).toEqual(
    [
      "/",
      "/about",
      "/topics",
      ...topics.map((topic) => `/topic/${topic}`),
      ...articles.map(({ slug }) => `/article/${slug}`),
    ].toSorted(),
  );
});

test("robots.txt links to the sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");

  expect(await response.text()).toMatch(/Sitemap: .+\/sitemap\.xml/);
});

test("article can be shared", async ({ page, request }) => {
  const { slug, title, date } = articles[0]!;
  await page.goto(`/article/${slug}`);

  const getMeta = (property: string) =>
    page.locator(`meta[property="${property}"]`).getAttribute("content");
  expect(await getMeta("og:title")).toBe(title);
  expect(await getMeta("article:published_time")).toBe(date);

  const image = new URL((await getMeta("og:image"))!);
  const response = await request.get(image.pathname + image.search);
  expect(response.headers()["content-type"]).toBe("image/png");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new RegExp(`/article/${slug}$`),
  );
  const structuredData = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      "",
  );
  expect(structuredData).toMatchObject({
    "@type": "BlogPosting",
    headline: title,
    datePublished: date,
  });
});
