import { XMLParser, XMLValidator } from "fast-xml-parser";
import { describe, expect, it } from "vitest";
import { createRSSFeed } from "../../lib/rss.ts";
import { getSiteURL } from "../../lib/site.ts";

const article = {
  title: "Tips & tricks for <T>",
  slug: "tips",
  date: "2024-02-29",
  summary: "See [`Array<string>`](https://example.com) & _more_.",
};
const siteURL = new URL("https://www.gregroz.me");

describe("createRSSFeed", () => {
  it("escapes XML and strips Markdown", () => {
    const xml = createRSSFeed([article], siteURL);

    expect(XMLValidator.validate(xml)).toBe(true);
    expect(new XMLParser().parse(xml).rss.channel.item).toEqual({
      title: "Tips & tricks for <T>",
      link: "https://www.gregroz.me/article/tips",
      guid: "https://www.gregroz.me/article/tips",
      description: "See Array<string> & more.",
      pubDate: "Thu, 29 Feb 2024 00:00:00 GMT",
    });
  });

  it("supports a blog without articles", () => {
    expect(XMLValidator.validate(createRSSFeed([], siteURL))).toBe(true);
  });
});

describe("getSiteURL", () => {
  it.each([
    [{ VERCEL_ENV: "production", VERCEL_URL: "x.vercel.app" }, siteURL.href],
    [
      { VERCEL_ENV: "preview", VERCEL_URL: "x.vercel.app" },
      "https://x.vercel.app/",
    ],
    [{}, "http://localhost:3000/"],
  ])("%o -> %s", (env, expected) => {
    expect(getSiteURL(env).href).toBe(expected);
  });
});
