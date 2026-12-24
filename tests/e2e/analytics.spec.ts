import { expect, test } from "@playwright/test";
import { pages } from "./site.ts";

test.skip(({ isMobile }) => isMobile);

test("proxies the Matomo script", async ({ request }) => {
  const response = await request.get("/tr/mat.js");

  expect(response.status()).toBe(200);
  expect(await response.text()).toContain("__matomoStubLoaded");
});

test("decodes and forwards tracking requests", async ({ request }) => {
  const query = "idsite=1&action_name=Hello%20world";

  const response = await request.post("/api/tr/mat", {
    params: { q: btoa(query) },
  });

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    method: "POST",
    query: { idsite: "1", action_name: "Hello world" },
  });
});

test("rejects tracking requests without a payload", async ({ request }) => {
  const response = await request.get("/api/tr/mat");

  expect(response.status()).toBe(400);
});

test("tracks page views without cookies", async ({ page, context }) => {
  await page.goto(pages.home);

  // NOTE: the stub script does not consume the queue, so all the commands are
  // left in the array
  const getCommands = () =>
    page.evaluate(() =>
      ((window as unknown as { _paq?: unknown[][] })._paq ?? []).map(
        (command) =>
          command.filter((argument) => typeof argument !== "function"),
      ),
    );

  await expect
    .poll(getCommands)
    .toEqual(
      expect.arrayContaining([
        ["disableCookies"],
        ["trackPageView"],
        ["setTrackerUrl", "/api/tr/mat"],
        ["setSiteId", "1"],
      ]),
    );
  const isPageView = ([name]: unknown[]) => name === "trackPageView";
  expect((await getCommands()).filter(isPageView)).toHaveLength(1);

  await page.getByRole("link", { name: "About" }).first().click();
  await expect(page).toHaveURL(pages.about);

  await expect
    .poll(async () => (await getCommands()).filter(isPageView).length)
    .toBe(2);
  expect(await getCommands()).toContainEqual(["setCustomUrl", pages.about]);
  expect(await context.cookies()).toEqual([]);
});
