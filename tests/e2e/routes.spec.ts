import { expect, test } from "@playwright/test";
import { articles, topics } from "./site.ts";

test.describe("public URLs", () => {
  // NOTE: these do not depend on the viewport
  test.skip(({ isMobile }) => isMobile);

  for (const { slug, title } of articles) {
    test(`article ${slug}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));

      const response = await page.goto(`/article/${slug}`);

      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(page).toHaveTitle(new RegExp(escapeRegExp(title)));
      expect(errors).toEqual([]);
    });
  }

  for (const topic of topics) {
    test(`topic ${topic}`, async ({ page }) => {
      const response = await page.goto(`/topic/${topic}`);

      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(
        topic,
      );
      const expectedTitles = articles
        .filter(({ tags }) => tags.includes(topic))
        .map(({ title }) => title);
      // NOTE: order is verified on the home page
      const titles = await page
        .getByRole("article")
        .getByRole("heading", { level: 2 })
        .allTextContents();
      expect(titles.sort()).toEqual(expectedTitles.sort());
    });
  }

  test("content changes are only available in development", async ({
    request,
  }) => {
    expect((await request.get("/api/content-changes")).status()).toBe(404);
  });

  test("redirects from the legacy locale prefix", async ({ page }) => {
    await page.goto("/en/article/i3-hidpi");

    await expect(page).toHaveURL("/article/i3-hidpi");
  });

  for (const path of [
    "/this-page-does-not-exist",
    "/article/this-article-does-not-exist",
    "/topic/this-topic-does-not-exist",
  ]) {
    test(`${path} is not found`, async ({ page }) => {
      const response = await page.goto(path);

      expect(response?.status()).toBe(404);
    });
  }
});

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
