import { execFile } from "node:child_process";
import {
  cp,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { openContent } from "@gregroz/content";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const cli = path.join(import.meta.dirname, "../src/cli.ts");
const fixtures = path.join(import.meta.dirname, "fixtures");

/** The CLI runs in a temporary directory that has only the fixture content. */
let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(path.join(tmpdir(), "blog-content-"));
  await cp(fixtures, directory, { recursive: true });
});

afterEach(() => rm(directory, { recursive: true, force: true }));

const runCli = async (...args: string[]) => {
  try {
    const result = await promisify(execFile)(process.execPath, [cli, ...args], {
      cwd: directory,
    });
    return { exitCode: 0, ...result };
  } catch (error) {
    const { code, stdout, stderr } = error as {
      code: number;
      stdout: string;
      stderr: string;
    };
    return { exitCode: code, stdout, stderr };
  }
};

const databasePath = () => path.join(directory, "content-indexes/content.db");

const readContent = async () => {
  const { exitCode, stderr } = await runCli();
  expect({ exitCode, stderr }).toEqual({ exitCode: 0, stderr: "" });
  const content = openContent(databasePath());
  return { ...content, [Symbol.dispose]: () => content.close() };
};

const writeArticle = (name: string, contents: string) =>
  writeFile(path.join(directory, "content/articles", name), contents);

const article = (frontmatter: Record<string, string> = {}) => {
  const lines = Object.entries({
    title: "Title",
    date: "2020-01-01",
    tags: "alpha",
    slug: "slug",
    summary: "A summary.",
    ...frontmatter,
  }).map(([key, value]) => `${key}: ${value}\n`);
  return `---\n${lines.join("")}---\n\nText.\n`;
};

const newer = {
  slug: "newer",
  title: "Newer article",
  date: "2024-02-29",
  tags: ["beta", "alpha"],
  summary: "Summary with a [link](https://example.com) & `code`.",
  readingTimeMin: expect.closeTo(2, 1),
  filePath: "content/articles/2024/newer/article.mdx",
};
const older = {
  slug: "older",
  title: "Older article",
  date: "2023-12-31",
  tags: ["alpha"],
  summary: "The older one.",
  readingTimeMin: 2 / 150,
  filePath: "content/articles/older.mdx",
};

describe("indexed content", () => {
  it("prints a summary", async () => {
    expect(await runCli()).toEqual({
      exitCode: 0,
      stdout:
        "Indexed 2 articles and 2 topics into content-indexes/content.db\n",
      stderr: "",
    });
  });

  it("accepts custom paths", async () => {
    await runCli(path.join(directory, "content"), "custom/output.db");

    const content = openContent(path.join(directory, "custom/output.db"));
    expect(content.getArticles()).toEqual([newer, older]);
    content.close();
  });

  it("lists articles from the newest", async () => {
    using content = await readContent();

    expect(content.getArticles()).toEqual([newer, older]);
  });

  it("orders articles from the same day by slug", async () => {
    await writeArticle("1.mdx", article({ slug: "b" }));
    await writeArticle("2.mdx", article({ slug: "a" }));
    using content = await readContent();

    expect(content.getArticles().map(({ slug }) => slug)).toEqual([
      "newer",
      "older",
      "a",
      "b",
    ]);
  });

  it("finds articles by slug", async () => {
    using content = await readContent();

    expect(content.getArticle("newer")).toEqual(newer);
    expect(content.getArticle("missing")).toBeUndefined();
  });

  it("lists topics", async () => {
    using content = await readContent();

    expect(content.getTopics()).toEqual([
      { name: "alpha", description: "All about alpha.\n", articleCount: 2 },
      { name: "beta", description: "All about beta.\n", articleCount: 1 },
    ]);
  });

  it("finds topics by name", async () => {
    using content = await readContent();

    expect(content.getTopic("alpha")).toEqual({
      name: "alpha",
      description: "All about alpha.\n",
      articles: [newer, older],
    });
    expect(content.getTopic("missing")).toBeUndefined();
  });

  // React refuses to serialize objects without a prototype
  it("returns plain objects", async () => {
    using content = await readContent();

    for (const value of [
      content.getArticle("newer"),
      content.getTopics()[0],
      content.getTopic("alpha"),
    ]) {
      expect(Object.getPrototypeOf(value)).toBe(Object.prototype);
    }
  });

  it("explains how to create a missing database", () => {
    expect(() => openContent(databasePath())).toThrow(
      "node packages/content/src/cli.ts",
    );
  });
});

describe("invalid content", () => {
  it.each([
    ["no frontmatter", "Text\n", "Missing frontmatter"],
    ["malformed YAML", "---\ntitle: [\n---\n", "YAMLParseError"],
    ["empty title", article({ title: '""' }), "title: Must not be empty"],
    ["empty slug", article({ slug: '""' }), "slug: Must not be empty"],
    [
      "short summary",
      article({ summary: "Hey" }),
      "summary: Must have at least 5 characters",
    ],
    [
      "malformed date",
      article({ date: "yesterday" }),
      'date: "yesterday" is not a valid date',
    ],
    [
      "nonexistent date",
      article({ date: "2023-02-29" }),
      'date: "2023-02-29" is not a valid date',
    ],
    [
      "empty tag",
      article({ tags: "alpha, , beta" }),
      "tags: Empty tag at position 2",
    ],
    [
      "duplicate tag",
      article({ tags: "alpha, beta, alpha" }),
      'tags: Duplicate tag "alpha"',
    ],
  ])("reports %s", async (_, contents, message) => {
    await writeArticle("bad.mdx", contents);

    const { exitCode, stdout, stderr } = await runCli();

    expect(exitCode).toBe(1);
    expect(stdout).toBe("");
    expect(stderr).toContain(
      `Invalid frontmatter in content/articles/bad.mdx:\n  - ${message}`,
    );
  });

  it("reports missing articles", async () => {
    await rm(path.join(directory, "content/articles"), { recursive: true });

    const { exitCode, stderr } = await runCli();

    expect(exitCode).toBe(1);
    expect(stderr).toContain("No articles found in content/articles");
  });

  it("reports all problems at once", async () => {
    await writeArticle("bad.mdx", "---\ntitle: Bad\ndate: 2020-01-01\n---\n");
    // Invalid on its own, and also conflicts with another article
    await writeArticle(
      "duplicate.mdx",
      article({ slug: "older", tags: "gamma,", summary: "Hey" }),
    );

    const { exitCode, stderr } = await runCli();

    expect(exitCode).toBe(1);
    expect(stderr).toMatchInlineSnapshot(`
      "Content is invalid, problems found: 4

      Invalid frontmatter in content/articles/bad.mdx:
        - tags: Missing key
        - slug: Missing key
        - summary: Missing key

      Invalid frontmatter in content/articles/duplicate.mdx:
        - tags: Empty tag at position 2
        - summary: Must have at least 5 characters

      Slug "older" is used by multiple articles:
        - content/articles/duplicate.mdx
        - content/articles/older.mdx

      Topic "gamma" has no readable description in content/topics/gamma.txt
      "
    `);
  });
});

describe("existing database", () => {
  const files = () => readdir(path.join(directory, "content-indexes"));

  it("is replaced", async () => {
    await runCli();
    await rm(path.join(directory, "content/articles/older.mdx"));
    using content = await readContent();

    expect(content.getArticles()).toEqual([newer]);
    expect(await files()).toEqual(["content.db"]);
  });

  it("stays untouched when the content is invalid", async () => {
    await runCli();
    const before = await readFile(databasePath());
    await writeArticle("bad.mdx", "No frontmatter\n");

    expect((await runCli()).exitCode).toBe(1);

    expect(await readFile(databasePath())).toEqual(before);
    expect(await files()).toEqual(["content.db"]);
  });

  it("leaves no temporary files when it cannot be replaced", async () => {
    await mkdir(databasePath(), { recursive: true });

    const { exitCode, stderr } = await runCli();

    expect(exitCode).toBe(1);
    expect(stderr).toContain("content.db");
    expect(await files()).toEqual(["content.db"]);
  });
});
