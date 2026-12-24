import * as NodeFileSystem from "@effect/platform-node-shared/NodeFileSystem";
import * as NodePath from "@effect/platform-node-shared/NodePath";
import * as NodeRuntime from "@effect/platform-node-shared/NodeRuntime";
import { Console, Effect, Layer } from "effect";
import { indexContent } from "./indexer.ts";

const [
  contentDirectory = "content",
  databasePath = "content-indexes/content.db",
] = process.argv.slice(2);

indexContent(contentDirectory, databasePath).pipe(
  Effect.flatMap(({ articleCount, topicCount }) =>
    Console.log(
      `Indexed ${articleCount} articles and ${topicCount} topics into ${databasePath}`,
    ),
  ),
  Effect.tapError((error) => Console.error(error.message)),
  Effect.tapDefect((defect) => Console.error(defect)),
  Effect.provide(Layer.mergeAll(NodeFileSystem.layer, NodePath.layer)),
  // NOTE: errors are already printed above, without the log formatting
  NodeRuntime.runMain({ disableErrorReporting: true }),
);
