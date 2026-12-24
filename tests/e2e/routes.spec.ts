import { expect, test } from "@playwright/test";
import { articles, topics } from "./site";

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
