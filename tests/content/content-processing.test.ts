import { execFile } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const repositoryRoot = path.join(import.meta.dirname, "../..");
const fixtures = path.join(import.meta.dirname, "fixtures");

/**
 * The scripts are tested as black boxes: they run in a temporary directory that
 * contains only the fixture content. This way the tests stay valid even if the
 * implementation is replaced.
 */
let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "blog-content-"));
  await cp(fixtures, directory, { recursive: true });
});

afterEach(() => rm(directory, { recursive: true, force: true }));

const runScript = async (name: string, env: Record<string, string> = {}) => {
  const inheritedEnv = { ...process.env };
  delete inheritedEnv.VERCEL_ENV;
  delete inheritedEnv.VERCEL_URL;

  try {
    const { stdout, stderr } = await promisify(execFile)(
      path.join(repositoryRoot, "node_modules/.bin/tsx"),
      [path.join(repositoryRoot, "content-processing", name)],
      { cwd: directory, env: { ...inheritedEnv, ...env } },
    );
    return { exitCode: 0, output: stdout + stderr };
  } catch (error) {
    const { code, stdout, stderr } = error as {
      code: number;
      stdout: string;
      stderr: string;
    };
    return { exitCode: code, output: stdout + stderr };
  }
};

const readIndex = async (name: string) =>
  JSON.parse(
    await readFile(path.join(directory, "content-indexes", name), "utf-8"),
  );

const writeArticle = (name: string, contents: string) =>
  writeFile(path.join(directory, "content/articles", name), contents);

describe("create-indexes", () => {
  it("indexes articles from the newest", async () => {
    await runScript("create-indexes.ts");

    expect(await readIndex("all-articles.json")).toEqual([
      {
        title: "Newer article",
        date: "2024-02-29T00:00:00.000Z",
        tags: ["beta", "alpha"],
        slug: "newer",
        summary: "Summary with a [link](https://example.com) & `code`.",
        readingTimeMin: expect.closeTo(2, 1),
      },
      {
        title: "Older article",
        date: "2023-12-31T00:00:00.000Z",
        tags: ["alpha"],
        slug: "older",
        summary: "The older one.",
        readingTimeMin: expect.any(Number),
      },
    ]);
  });

  it("groups articles by topic", async () => {
    await runScript("create-indexes.ts");

    expect(await readIndex("topics.json")).toEqual(["alpha", "beta"]);
    expect(await readIndex("topics/alpha.json")).toMatchObject({
      description: "All about alpha.\n",
      articles: [{ slug: "newer" }, { slug: "older" }],
    });
    expect(await readIndex("topics/beta.json")).toMatchObject({
      articles: [{ slug: "newer" }],
    });
  });

  it("maps slugs to source files", async () => {
    await runScript("create-indexes.ts");

    expect(await readIndex("slug-reverse-mapping.json")).toMatchObject({
      newer: { filePath: "content/articles/2024/newer/article.mdx" },
      older: { filePath: "content/articles/older.mdx" },
    });
  });

  it("reports every article with invalid frontmatter", async () => {
    await writeArticle("bad-1.mdx", "---\ntitle: Bad\n---\n");
    await writeArticle("bad-2.mdx", "No frontmatter\n");

    const { output } = await runScript("create-indexes.ts");

    expect(output).toContain("cannot-parse-article");
    expect(output.match(/type: 'cannot-parse-frontmatter'/g)).toHaveLength(2);
  });

  it("reports duplicate slugs", async () => {
    await writeArticle("duplicate.mdx", article({ slug: "older" }));

    const { output } = await runScript("create-indexes.ts");

    expect(output).toContain("content/articles/older.mdx");
    expect(output).toContain("content/articles/duplicate.mdx");
  });

  it("reports topics without a description", async () => {
    await writeArticle("gamma.mdx", article({ slug: "gamma", tags: "gamma" }));

    const { output } = await runScript("create-indexes.ts");

    expect(output).toContain("cannot-read-topic-description");
    expect(output).toContain("gamma");
  });

  // FIXME: the script logs the error but exits with 0, so a broken article does
  // not stop the deployment
  it.fails("fails the build when the content is invalid", async () => {
    await writeArticle("bad.mdx", "No frontmatter\n");

    expect((await runScript("create-indexes.ts")).exitCode).not.toBe(0);
  });
});

describe("create-rss-feed", () => {
  const createFeed = async (env?: Record<string, string>) => {
    await runScript("create-indexes.ts");
    await runScript("create-rss-feed.ts", env);
    return readFile(path.join(directory, "public/rss.xml"), "utf-8");
  };

  it("uses the canonical domain in production", async () => {
    expect(await createFeed({ VERCEL_ENV: "production" })).toContain(
      "<guid>https://www.gregroz.me/article/newer</guid>",
    );
  });

  it("uses the deployment domain in previews", async () => {
    expect(
      await createFeed({ VERCEL_ENV: "preview", VERCEL_URL: "x.vercel.app" }),
    ).toContain("<guid>https://x.vercel.app/article/newer</guid>");
  });

  // FIXME: article metadata is not escaped
  it.fails("escapes XML special characters", async () => {
    expect(await createFeed()).not.toMatch(/&(?!\w+;)/);
  });
});

const article = ({ slug, tags = "alpha" }: { slug: string; tags?: string }) =>
  `---\ntitle: ${slug}\ndate: 2020-01-01\ntags: ${tags}\nslug: ${slug}\nsummary: A summary.\n---\n\nText.\n`;
