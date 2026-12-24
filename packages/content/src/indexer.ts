import { Array, Effect, FileSystem, Path } from "effect";
import { parseArticle, type ParsedArticle } from "./article.ts";
import { createDatabase } from "./database.ts";
import {
  DatabaseWriteError,
  DuplicateSlug,
  InvalidContent,
  MissingTopicDescription,
  NoArticles,
} from "./errors.ts";

/**
 * Validates all the content and stores its metadata in an SQLite database.
 * If there are any problems, reports all of them and does not touch the
 * existing database.
 */
export const indexContent = Effect.fnUntraced(function* (
  contentDirectory: string,
  databasePath: string,
) {
  const { articles, topics } = yield* readContent(contentDirectory);

  yield* replaceFile(databasePath, (temporaryPath) =>
    Effect.try({
      try: () => createDatabase(temporaryPath, articles, topics),
      catch: (cause) => new DatabaseWriteError({ cause }),
    }),
  );

  return { articleCount: articles.length, topicCount: topics.length };
});

const readContent = Effect.fnUntraced(function* (contentDirectory: string) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  const relativePath = (...segments: string[]) =>
    path
      .relative(".", path.join(contentDirectory, ...segments))
      .replaceAll(path.sep, "/");

  const articlesDirectory = path.join(contentDirectory, "articles");
  const parsedArticles = yield* Effect.forEach(
    yield* fs.glob("**/*.mdx", { root: articlesDirectory }),
    (file) =>
      Effect.map(
        fs.readFileString(path.join(articlesDirectory, file)),
        (source) => parseArticle(relativePath("articles", file), source),
      ),
    { concurrency: "unbounded" },
  );
  const [articles, invalidArticles] = Array.separate(
    parsedArticles.map(({ article }) => article),
  );

  const topicNames = new Set(parsedArticles.flatMap(({ tags }) => tags));
  topicNames.delete("");
  const [topics, missingTopics] = yield* Effect.partition(
    [...topicNames].sort(),
    (name) =>
      fs
        .readFileString(path.join(contentDirectory, "topics", `${name}.txt`))
        .pipe(
          Effect.map((description) => ({ name, description })),
          Effect.mapError(
            () =>
              new MissingTopicDescription({
                topic: name,
                filePath: relativePath("topics", `${name}.txt`),
              }),
          ),
        ),
  );

  const problems = [
    ...(parsedArticles.length === 0
      ? [new NoArticles({ directory: relativePath("articles") })]
      : []),
    ...invalidArticles,
    ...findDuplicateSlugs(parsedArticles),
    ...missingTopics,
  ];
  if (problems.length > 0) {
    return yield* new InvalidContent({ problems });
  }

  return { articles, topics };
});

const findDuplicateSlugs = (articles: readonly ParsedArticle[]) =>
  [...Map.groupBy(articles, ({ slug }) => slug)].flatMap(
    ([slug, sameSlugArticles]) =>
      slug && sameSlugArticles.length > 1
        ? new DuplicateSlug({
            slug,
            filePaths: sameSlugArticles.map(({ filePath }) => filePath),
          })
        : [],
  );

/**
 * The file is created next to the target and then renamed, so the target always
 * has either the old or the new contents, never partial ones.
 */
const replaceFile = Effect.fnUntraced(function* <E, R>(
  filePath: string,
  create: (temporaryPath: string) => Effect.Effect<void, E, R>,
) {
  const fs = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;

  const directory = path.dirname(filePath);
  yield* fs.makeDirectory(directory, { recursive: true });
  const temporaryDirectory = yield* fs.makeTempDirectoryScoped({ directory });
  const temporaryPath = path.join(temporaryDirectory, path.basename(filePath));
  yield* create(temporaryPath);
  yield* fs.rename(temporaryPath, filePath);
}, Effect.scoped);
