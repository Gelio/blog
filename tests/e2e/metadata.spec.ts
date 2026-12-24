import { expect, test } from "@playwright/test";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { articles, pages, withStableOrder } from "./site.ts";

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
