import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./site.ts";

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const [name, path] of Object.entries(pages)) {
      test(`${name} page has no accessibility violations`, async ({ page }) => {
        await page.goto(path);

        const { violations } = await new AxeBuilder({ page }).analyze();

        expect(
          violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map(({ target }) => target.join(" ")),
          })),
        ).toEqual([]);
      });
    }
  });
}

test("keyboard users can skip the navigation", async ({ page }) => {
  await page.goto(pages.home);

  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", { name: "Skip to content" });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeInViewport();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
});
