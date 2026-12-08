import type { LoaderFunctionArgs } from "react-router";
import { DOWN_RETRY_AFTER, downHtmlResponse } from "~/lib/server/down-pages";
import pontiHtml from "~/lib/server/down-pages/ponti.html?raw";

// ponti.io down page, now served by Labs instead of a Cloudflare Worker.
// Every request gets the notice with a 503 so search engines and uptime
// checks know it's temporary, not gone.
export function loader({ request }: LoaderFunctionArgs) {
  if (request.method === "HEAD") {
    return new Response(null, {
      status: 503,
      headers: {
        "Retry-After": DOWN_RETRY_AFTER,
        "Cache-Control": "no-store",
      },
    });
  }

  return downHtmlResponse(pontiHtml, 503);
}
