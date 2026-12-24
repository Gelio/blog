import { expect, test } from "@playwright/test";
import { articles, pages, topics } from "./site.ts";

test("home page lists all articles from the newest", async ({ page }) => {
  await page.goto(pages.home);

  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(articles.length);

  const dates = await cards.evaluateAll((elements) =>
    elements.map(
      (element) => element.textContent?.match(/\d{4}-\d{2}-\d{2}/)?.[0],
    ),
  );
  expect(dates).toEqual(articles.map(({ date }) => date));
});

test("navigates from the home page to an article and its topic", async ({
  page,
}) => {
  const article = articles[0]!;
  await page.goto(pages.home);

  await page
    .getByRole("article")
    .filter({ hasText: article.title })
    .getByRole("link", { name: article.title })
    .click();
  await expect(page).toHaveURL(`/article/${article.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    article.title,
  );

  const tag = article.tags[0]!;
  await page.locator(`a[href="/topic/${tag}"]`).first().click();
  await expect(page).toHaveURL(`/topic/${tag}`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(tag);
});

test("site navigation works", async ({ page }) => {
  await page.goto(pages.home);
  const nav = page.getByRole("navigation").first();

  await nav.getByRole("link", { name: "Topics" }).click();
  await expect(page).toHaveURL(pages.topics);

  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(pages.about);

  await page.getByRole("link", { name: "Greg Rozdzialik" }).first().click();
  await expect(page).toHaveURL(pages.home);
});

test("topics page links to every topic", async ({ page }) => {
  await page.goto(pages.topics);

  for (const topic of topics) {
    await expect(
      page.getByRole("main").last().locator(`a[href="/topic/${topic}"]`),
    ).toBeVisible();
  }
});

test("about page introduces the author", async ({ page }) => {
  await page.goto(pages.about);

  await expect(page.getByText("Grzegorz Rozdzialik").first()).toBeVisible();
  await expect(
    page.getByText("Staff Software Engineer working at CodeRabbit"),
  ).toBeVisible();

  const photo = page.getByRole("img", { name: /picture of me/i });
  await photo.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      photo.evaluate((element) => (element as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
});

test("article images load", async ({ page }) => {
  await page.goto(pages.articleWithImages);

  const images = page.getByRole("article").getByRole("img");
  const count = await images.count();
  expect(count).toBeGreaterThan(0);

  for (let index = 0; index < count; index++) {
    const image = images.nth(index);
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute("alt", /.+/);
    await expect
      .poll(() =>
        image.evaluate((element) => (element as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
  }
});

test("code blocks are syntax-highlighted", async ({ page }) => {
  await page.goto(pages.articleWithImages);

  // NOTE: agnostic of the highlighting library
  const tokenColors = await page
    .locator("pre code")
    .first()
    .evaluate((code) => [
      ...new Set(
        [...code.querySelectorAll("span")].map(
          (token) => getComputedStyle(token).color,
        ),
      ),
    ]);
  expect(tokenColors.length).toBeGreaterThan(2);
});

for (const [name, path] of Object.entries(pages)) {
  test(`${name} page does not scroll horizontally`, async ({ page }) => {
    await page.goto(path);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
