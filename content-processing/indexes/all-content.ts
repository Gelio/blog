import { taskEither } from "fp-ts";
import { flow, pipe } from "fp-ts/lib/function.js";
import { z } from "zod";
import type {
  ExtractLeftFromEither,
  ExtractResultFromTask,
} from "../../lib/fp-ts.ts";
import type { ParsedArticleWithMetadata } from "../parse-articles.ts";
import { safeParseSchema } from "../utils.ts";
import { indexedArticleMetadataSchema } from "./schema.ts";
import {
  ensureParentDirectoryExists,
  getIndexFilePath,
  safeReadIndex,
  safeWriteIndex,
} from "./utils.ts";

const allArticlesIndexName = "all-articles.json";

export const createAllArticlesIndex = (
  articlesWithMetadata: readonly ParsedArticleWithMetadata[],
) =>
  pipe(
    taskEither.rightIO(getIndexFilePath(allArticlesIndexName)),
    taskEither.chainFirstW(
      flow(
        ensureParentDirectoryExists,
        taskEither.mapLeft(
          (error) =>
            ({
              type: "cannot-create-index-parent-directory",
              error,
            }) as const,
        ),
      ),
    ),
    taskEither.chainW((indexFilePath) =>
      safeWriteIndex(
        indexFilePath,
        articlesWithMetadata.map(({ metadata }) => metadata),
      ),
    ),
  );

const allArticlesIndexSchema = z.array(indexedArticleMetadataSchema);

export type ReadAllArticlesIndexError = ExtractLeftFromEither<
  ExtractResultFromTask<typeof readAllArticlesIndex>
>;

export const readAllArticlesIndex = pipe(
  taskEither.rightIO(getIndexFilePath(allArticlesIndexName)),
  taskEither.chainW(safeReadIndex),
  taskEither.chainEitherKW(safeParseSchema(allArticlesIndexSchema)),
);
