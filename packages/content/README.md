# @gregroz/content

Indexes the metadata of articles and topics from `content/` into an SQLite
database, and reads it back.

## Indexing

Requires Node.js 24, which runs TypeScript directly. From the root of the
repository:

```sh
node packages/content/src/cli.ts [content directory] [database path]
```

The paths default to `content` and `content-indexes/content.db`.

If the content is invalid, the command reports all the problems, exits with a
non-zero code, and leaves the existing database untouched.

## Reading

```ts
import { openContent } from "@gregroz/content";

const content = openContent("content-indexes/content.db");
content.getArticles(); // from the newest
content.getArticle("some-slug"); // undefined if missing
content.getTopics(); // with descriptions and article counts
content.getTopic("TypeScript"); // with articles, undefined if missing
content.close();
```

The reader depends only on `node:sqlite`. [Effect](https://effect.website) is
used only by the indexer.

An open reader keeps seeing the old data after re-indexing, because the database
file is replaced. Open it again to see the changes.

## Tests

```sh
npm test -w @gregroz/content
```
