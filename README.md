# My blog

The repository contains the content and code behind
[my blog](https://www.gregroz.me).

## Tech stack

The blog is a [Next.js](https://nextjs.org/) application. The content is written
in [MDX](https://mdxjs.com/) in [the content directory](./content).

The [content package](./packages/content) first validates the content and stores
its metadata in an SQLite database. All pages are then prerendered based on that
database, so it is not needed when serving the blog.

## Development

Install the dependencies and start the development server:

```sh
npm install
npm run dev
```

Requires the Node.js version from [`.node-version`](./.node-version).

Changing the content updates the database and refreshes the page.

## Tests

Unit tests run using [Vitest](https://vitest.dev/):

```sh
npm test
```

End-to-end and accessibility tests run using
[Playwright](https://playwright.dev/) against a production build. They use a
local stub instead of the real Matomo server:

```sh
npx playwright install chromium
npm run build:e2e
npm run test:e2e
```
