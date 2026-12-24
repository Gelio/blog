import { DatabaseSync } from "node:sqlite";
import type { Article, Topic } from "./index.ts";

const schema = `
  CREATE TABLE articles (
    slug TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    summary TEXT NOT NULL,
    reading_time_min REAL NOT NULL,
    file_path TEXT NOT NULL UNIQUE
  ) STRICT;

  CREATE TABLE topics (
    name TEXT PRIMARY KEY,
    description TEXT NOT NULL
  ) STRICT;

  CREATE TABLE article_topics (
    article_slug TEXT NOT NULL REFERENCES articles (slug),
    topic TEXT NOT NULL REFERENCES topics (name),
    position INTEGER NOT NULL,
    PRIMARY KEY (article_slug, topic),
    UNIQUE (article_slug, position)
  ) STRICT;
`;

export const createDatabase = (
  databasePath: string,
  articles: readonly Article[],
  topics: readonly Omit<Topic, "articles">[],
) => {
  using database = new DatabaseSync(databasePath);
  database.exec("BEGIN");
  database.exec(schema);

  const insertTopic = database.prepare("INSERT INTO topics VALUES (?, ?)");
  for (const { name, description } of topics) {
    insertTopic.run(name, description);
  }

  const insertArticle = database.prepare(
    "INSERT INTO articles VALUES (?, ?, ?, ?, ?, ?)",
  );
  const insertArticleTopic = database.prepare(
    "INSERT INTO article_topics VALUES (?, ?, ?)",
  );
  for (const article of articles) {
    insertArticle.run(
      article.slug,
      article.title,
      article.date,
      article.summary,
      article.readingTimeMin,
      article.filePath,
    );
    article.tags.forEach((tag, position) =>
      insertArticleTopic.run(article.slug, tag, position),
    );
  }

  database.exec("COMMIT");
};
