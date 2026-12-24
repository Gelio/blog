// @ts-check
import { createServer } from "node:http";

/**
 * Stands in for the real Matomo server, so that running the tests never sends
 * any page views to the production analytics.
 *
 * `matomo.js` records the queue of commands it was given.
 * `matomo.php` echoes the received request.
 */
const port = Number(process.env.MATOMO_STUB_PORT ?? 3221);

createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://localhost:${port}`);

  if (url.pathname === "/matomo.js") {
    response.setHeader("content-type", "application/javascript");
    response.end("window.__matomoStubLoaded = true;");
    return;
  }

  if (url.pathname === "/matomo.php") {
    response.setHeader("content-type", "application/json");
    response.end(
      JSON.stringify({
        method: request.method,
        query: Object.fromEntries(url.searchParams),
      }),
    );
    return;
  }

  response.statusCode = url.pathname === "/" ? 200 : 404;
  response.end();
}).listen(port, () => console.log(`Matomo stub listening on ${port}`));
