import "../instrument.server.mjs";
import * as Sentry from "@sentry/react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import {
  isRouteErrorResponse,
  ServerRouter,
  type EntryContext,
  type HandleErrorFunction,
} from "react-router";
import {
  apiDownHandler,
  getDownPageOverride,
  newsboyDownResponse,
  pontiDownResponse,
} from "~/lib/server/down-pages";
import apiHtml from "~/lib/server/down-pages/api.html?raw";
import newsboyHtml from "~/lib/server/down-pages/newsboy.html?raw";
import pontiHtml from "~/lib/server/down-pages/ponti.html?raw";

export const instrumentations = [Sentry.createSentryServerInstrumentation()];

const sentryHandleError = Sentry.createSentryHandleError({
  logErrors: true,
});

export const handleError: HandleErrorFunction = (error, context) => {
  if (
    context.request.signal.aborted ||
    (isRouteErrorResponse(error) && (error.status === 404 || error.status === 405))
  ) {
    return;
  }

  return sentryHandleError(error, context);
};

export default function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext,
) {
  // Incident kill-switch: DOWN_PAGE=ponti|api|newsboy short-circuits every
  // request to that down page, before any rendering. Set it via Fly secrets
  // (`flyctl secrets set DOWN_PAGE=api -a hominem-labs`), unset to restore.
  const downPage = getDownPageOverride();
  if (downPage === "ponti") return Promise.resolve(pontiDownResponse(request, pontiHtml));
  if (downPage === "api") return Promise.resolve(apiDownHandler(request, apiHtml));
  if (downPage === "newsboy") return Promise.resolve(newsboyDownResponse(newsboyHtml));

  return new Promise<Response>((resolve, reject) => {
    let shellRendered = false;
    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} />,
      {
        onShellReady() {
          shellRendered = true;
          responseHeaders.set("Content-Type", "text/html");
          const body = new PassThrough();
          resolve(
            new Response(createReadableStreamFromReadable(body), {
              headers: responseHeaders,
              status: responseStatusCode,
            }),
          );
          pipe(body);
        },
        onShellError(error) {
          if (!shellRendered) reject(error);
        },
        onError(error) {
          if (shellRendered) Sentry.captureException(error);
        },
      },
    );

    setTimeout(abort, 10_000);
  });
}
