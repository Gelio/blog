import { Data } from "effect";

const list = (items: readonly string[]) =>
  items.map((item) => `\n  - ${item}`).join("");

export class NoArticles extends Data.TaggedError("NoArticles")<{
  directory: string;
}> {
  override get message() {
    return `No articles found in ${this.directory}`;
  }
}

export class InvalidFrontmatter extends Data.TaggedError("InvalidFrontmatter")<{
  filePath: string;
  issues: readonly string[];
}> {
  override get message() {
    return `Invalid frontmatter in ${this.filePath}:${list(this.issues)}`;
  }
}

export class DuplicateSlug extends Data.TaggedError("DuplicateSlug")<{
  slug: string;
  filePaths: readonly string[];
}> {
  override get message() {
    return `Slug "${this.slug}" is used by multiple articles:${list(this.filePaths)}`;
  }
}

export class MissingTopicDescription extends Data.TaggedError(
  "MissingTopicDescription",
)<{ topic: string; filePath: string }> {
  override get message() {
    return `Topic "${this.topic}" has no readable description in ${this.filePath}`;
  }
}

export type ContentProblem =
  NoArticles | InvalidFrontmatter | DuplicateSlug | MissingTopicDescription;

export class InvalidContent extends Data.TaggedError("InvalidContent")<{
  problems: readonly ContentProblem[];
}> {
  override get message() {
    return [
      `Content is invalid, problems found: ${this.problems.length}`,
      ...this.problems.map((problem) => problem.message),
    ].join("\n\n");
  }
}

export class DatabaseWriteError extends Data.TaggedError("DatabaseWriteError")<{
  cause: unknown;
}> {
  override get message() {
    return `Cannot write the content database: ${String(this.cause)}`;
  }
}
