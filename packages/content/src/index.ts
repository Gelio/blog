import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export interface Article {
  slug: string;
  title: string;
  /** Format: `YYYY-MM-DD` */
  date: string;
  tags: string[];
  summary: string;
  readingTimeMin: number;
  /** Relative to the root of the repository, with forward slashes. */
  filePath: string;
}

export interface TopicSummary {
  name: string;
  description: string;
  articleCount: number;
}

export interface Topic {
  name: string;
  description: string;
  articles: Article[];
}

/** Articles are always ordered from the newest, topics are ordered by name. */
export interface Content {
  getArticles(): Article[];
  getArticle(slug: string): Article | undefined;
  getTopics(): TopicSummary[];
  getTopic(name: string): Topic | undefined;
  close(): void;
}

/** Tags are aggregated to a JSON array, so each article is a single row. */
const selectArticles = `
  SELECT slug, title, date, summary,
    reading_time_min AS readingTimeMin,
    file_path AS filePath,
    (
      SELECT json_group_array(topic ORDER BY position)
      FROM article_topics WHERE article_slug = slug
    ) AS tags
  FROM articles`;

const newestFirst = "ORDER BY date DESC, slug";

export const openContent = (databasePath: string): Content => {
  if (!existsSync(databasePath)) {
    throw new Error(
      `Content database not found at ${databasePath}. ` +
        "Create it by running `node packages/content/src/cli.ts` from the root of the repository.",
    );
  }

  const database = new DatabaseSync(databasePath, { readOnly: true });

  const allArticles = database.prepare(`${selectArticles} ${newestFirst}`);
  const articleBySlug = database.prepare(`${selectArticles} WHERE slug = ?`);
  const articlesByTopic = database.prepare(
    `${selectArticles}
    WHERE slug IN (SELECT article_slug FROM article_topics WHERE topic = ?)
    ${newestFirst}`,
  );
  const allTopics = database.prepare(`
    SELECT name, description, count(*) AS articleCount
    FROM topics JOIN article_topics ON topic = name
    GROUP BY name
    ORDER BY name`);
  const topicByName = database.prepare(
    "SELECT name, description FROM topics WHERE name = ?",
  );

  return {
    getArticles: () => allArticles.all().map(toArticle),
    getArticle: (slug) => {
      const row = articleBySlug.get(slug);
      return row && toArticle(row);
    },
    // NOTE: rows are spread because they have no prototype, and React refuses
    // to pass such objects to client components
    getTopics: () =>
      allTopics.all().map((row) => ({ ...row }) as unknown as TopicSummary),
    getTopic: (name) => {
      const row = topicByName.get(name) as
        Pick<Topic, "name" | "description"> | undefined;
      return (
        row && { ...row, articles: articlesByTopic.all(name).map(toArticle) }
      );
    },
    close: () => database.close(),
  };
};

const toArticle = (row: Record<string, unknown>) =>
  ({ ...row, tags: JSON.parse(row.tags as string) }) as Article;
