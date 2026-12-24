import { watch } from "node:fs/promises";

/**
 * Notifies the browser that the content was reprocessed.
 *
 * Only available in development.
 */
export const GET = (request: Request) => {
  if (process.env.NODE_ENV !== "development") {
    return new Response(null, { status: 404 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // NOTE: send the headers immediately
      controller.enqueue(encoder.encode(": connected\n\n"));
      try {
        for await (const _ of watch("content-indexes", {
          signal: request.signal,
        })) {
          controller.enqueue(encoder.encode("data: changed\n\n"));
        }
      } catch (error) {
        if (!request.signal.aborted) {
          controller.error(error);
        }
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "text/event-stream" },
  });
};
