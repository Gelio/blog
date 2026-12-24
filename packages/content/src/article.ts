import { Result, Schema, SchemaGetter, SchemaIssue } from "effect";
import readingTime from "reading-time";
import { parse as parseYaml } from "yaml";
import { InvalidFrontmatter } from "./errors.ts";
import type { Article } from "./index.ts";

const requiredString = Schema.String.check(
  Schema.isNonEmpty({ message: "Must not be empty" }),
);

// NOTE: `new Date("2024-02-30")` is a valid date, March 1st
const isCalendarDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().startsWith(`${value}T`)
  );
};

const splitTags = (tags: string) => tags.split(",").map((tag) => tag.trim());

const Tags = Schema.String.pipe(
  Schema.decodeTo(Schema.Array(Schema.String), {
    decode: SchemaGetter.transform(splitTags),
    encode: SchemaGetter.transform((tags) => tags.join(", ")),
  }),
).check(
  Schema.makeFilter((tags) =>
    tags.flatMap((tag, index) => {
      if (tag === "") return [`Empty tag at position ${index + 1}`];
      if (tags.indexOf(tag) !== index) return [`Duplicate tag "${tag}"`];
      return [];
    }),
  ),
);

const Frontmatter = Schema.Struct({
  title: requiredString,
  date: Schema.String.check(
    Schema.makeFilter(
      (date) =>
        isCalendarDate(date) ||
        `"${date}" is not a valid date in the YYYY-MM-DD format`,
    ),
  ),
  tags: Tags,
  slug: requiredString,
  summary: Schema.String.check(
    Schema.isMinLength(5, { message: "Must have at least 5 characters" }),
  ),
});

const decodeFrontmatter = Schema.decodeUnknownResult(Frontmatter, {
  errors: "all",
});
const toFieldName = (segment: PropertyKey | { key: PropertyKey }) =>
  String(typeof segment === "object" ? segment.key : segment);
const formatIssues = SchemaIssue.makeFormatterStandardSchemaV1();

export interface ParsedArticle {
  filePath: string;
  article: Result.Result<Article, InvalidFrontmatter>;
  /**
   * Available even if the rest of the frontmatter is invalid, so that the
   * problems spanning multiple files are reported in the same run.
   */
  slug: string | undefined;
  tags: string[];
}

export const parseArticle = (
  filePath: string,
  source: string,
): ParsedArticle => {
  const invalid = (...issues: string[]): ParsedArticle => ({
    filePath,
    article: Result.fail(new InvalidFrontmatter({ filePath, issues })),
    slug: undefined,
    tags: [],
  });

  const match = /^---\r?\n(.*?)^---[ \t]*$(.*)/ms.exec(source);
  if (!match) return invalid("Missing frontmatter");
  const [, yaml = "", body = ""] = match;

  let data;
  try {
    // NOTE: YAML 1.2 has no date type, so dates stay strings
    data = parseYaml(yaml);
  } catch (error) {
    return invalid(String(error));
  }

  return {
    filePath,
    article: decodeFrontmatter(data).pipe(
      Result.mapBoth({
        onSuccess: (frontmatter) => ({
          ...frontmatter,
          tags: [...frontmatter.tags],
          filePath,
          // NOTE: technical articles are hard to read at the default 200 words
          // per minute
          readingTimeMin: readingTime(body, { wordsPerMinute: 150 }).minutes,
        }),
        onFailure: ({ issue }) =>
          new InvalidFrontmatter({
            filePath,
            issues: formatIssues(issue).issues.map(({ path, message }) =>
              [...(path ?? []).map(toFieldName), message].join(": "),
            ),
          }),
      }),
    ),
    slug: typeof data?.slug === "string" ? data.slug : undefined,
    tags: typeof data?.tags === "string" ? splitTags(data.tags) : [],
  };
};
