import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./site";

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
    "landmark-main-is-top-level",
    "landmark-no-duplicate-main",
    "landmark-unique",
    "page-has-heading-one",
  ],
  about: [
    "color-contrast",
    "landmark-main-is-top-level",
    "landmark-no-duplicate-main",
    "landmark-unique",
    "page-has-heading-one",
  ],
  topics: [
    "color-contrast",
    "landmark-main-is-top-level",
    "landmark-no-duplicate-main",
    "landmark-unique",
  ],
  topic: [
    "color-contrast",
    "label-content-name-mismatch",
    "landmark-main-is-top-level",
    "landmark-no-duplicate-main",
    "landmark-unique",
  ],
  articleWithImages: ["color-contrast", "scrollable-region-focusable"],
  articleWithWrappedCode: ["color-contrast"],
  notFound: ["landmark-one-main", "region"],
};

/** Violations that only occur on narrow screens, e.g. because code overflows */
const knownMobileViolations: Partial<Record<keyof typeof pages, string[]>> = {
  articleWithWrappedCode: ["scrollable-region-focusable"],
};

for (const [name, path] of Object.entries(pages)) {
  test(`${name} page has no new accessibility violations`, async ({
    page,
    isMobile,
  }) => {
    await page.goto(path);

    const { violations } = await new AxeBuilder({ page }).analyze();

    const pageName = name as keyof typeof pages;
    expect(violations.map(({ id }) => id).sort()).toEqual([
      ...knownViolations[pageName],
      ...((isMobile && knownMobileViolations[pageName]) || []),
    ]);
  });
}
