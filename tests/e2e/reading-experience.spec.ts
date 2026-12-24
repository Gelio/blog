import { expect, test } from "@playwright/test";
import { articles, pages } from "./site.ts";

test.describe("theme", () => {
  test.use({ colorScheme: "light" });

  test("can be switched and is remembered", async ({ page }) => {
    const getBackground = () =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.goto(pages.home);
    const lightBackground = await getBackground();

    await page.getByRole("button", { name: /theme/ }).click();
    const darkBackground = await getBackground();
    expect(darkBackground).not.toBe(lightBackground);

    await page.reload();
    expect(await getBackground()).toBe(darkBackground);

    await page.getByRole("button", { name: /theme/ }).click();
    expect(await getBackground()).toBe(lightBackground);
  });
});

test("code can be copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(pages.articleWithImages);

  const code = page.locator("pre").first();
  await code.hover();
  await page.getByRole("button", { name: "Copy code" }).first().click();

  await expect(page.getByRole("button", { name: "Copied code" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await code.textContent(),
  );
});

test("table of contents links to every section", async ({ page }) => {
  await page.goto(pages.articleWithImages);

  const links = page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link");
  const headings = page
    .getByRole("article")
    .locator("h2[id]:not(#table-of-contents), h3[id]");
  await expect(links).toHaveText(await headings.allTextContents());

  await links.last().click();
  await expect(headings.last()).toBeInViewport();
});

test("article links to its source", async ({ page }) => {
  await page.goto("/article/i3-hidpi");

  await expect(
    page.getByRole("link", { name: "Edit this article on GitHub" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/Gelio/blog/edit/main/content/articles/2022/07/03-i3-hidpi/article.mdx",
  );
});

test("all articles are reachable using older article links", async ({
  page,
}) => {
  await page.goto(`/article/${articles[0]!.slug}`);
  const older = page
    .getByRole("navigation", { name: "More articles" })
    .getByRole("link", { name: /^Older/ });

  const visited = [page.url()];
  while (await older.isVisible()) {
    const previousURL = page.url();
    await older.click();
    await page.waitForURL((url) => url.href !== previousURL);
    // NOTE: the URL can change before the content does
    const slug = page.url().split("/").at(-1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      articles.find((article) => article.slug === slug)!.title,
    );
    visited.push(page.url());
  }

  expect(new Set(visited).size).toBe(articles.length);
});

test("code stays readable on narrow screens", async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto(pages.articleWithWrappedCode);

  const { overflow, whiteSpace } = await page
    .locator("pre")
    .filter({ hasText: "all-articles.json" })
    .nth(1)
    .evaluate((element) => ({
      overflow: element.scrollWidth - element.clientWidth,
      whiteSpace: getComputedStyle(element).whiteSpace,
    }));
  expect(whiteSpace).toBe("break-spaces");
  expect(overflow).toBeLessThanOrEqual(0);
});

test("title animates when opening an article", async ({ page }) => {
  await page.addInitScript(() => {
    const names: string[] = [];
    Object.assign(window, { transitionNames: names });
    const startViewTransition = document.startViewTransition.bind(document);
    document.startViewTransition = (options) => {
      const transition = startViewTransition(options);
      void transition.ready.then(() => {
        for (const animation of document.getAnimations()) {
          const { effect } = animation;
          if (effect instanceof KeyframeEffect && effect.pseudoElement) {
            names.push(effect.pseudoElement);
          }
        }
      });
      return transition;
    };
  });
  await page.goto(pages.home);
  // NOTE: the transition needs the page to be prefetched
  await page.waitForLoadState("networkidle");

  const { slug, title } = articles[0]!;
  await page.getByRole("link", { name: title }).click();
  await expect(page).toHaveURL(`/article/${slug}`);

  await expect
    .poll(() =>
      page.evaluate(
        () =>
          (window as unknown as { transitionNames: string[] }).transitionNames,
      ),
    )
    .toContain(`::view-transition-group(article-title-${slug})`);
});
