import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./site.ts";

/**
 * Violations that existed when the tests were introduced.
 *
 * The assertion is exact on purpose: fixing a violation requires removing it
 * from this list, so it cannot come back. The goal is for the list to be empty.
 */
const knownViolations: Record<keyof typeof pages, string[]> = {
  home: [
    "color-contrast",
    "label-content-name-mismatch",
    "page-has-heading-one",
  ],
  about: ["color-contrast", "page-has-heading-one"],
  topics: ["color-contrast"],
  topic: ["color-contrast", "label-content-name-mismatch"],
  articleWithImages: ["color-contrast"],
  articleWithWrappedCode: ["color-contrast"],
  notFound: ["color-contrast"],
};

for (const [name, path] of Object.entries(pages)) {
  test(`${name} page has no new accessibility violations`, async ({ page }) => {
    await page.goto(path);

    const { violations } = await new AxeBuilder({ page }).analyze();

    const pageName = name as keyof typeof pages;
    expect(violations.map(({ id }) => id).sort()).toEqual(
      knownViolations[pageName],
    );
  });
}
