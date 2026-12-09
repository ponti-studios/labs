import type { LoaderFunctionArgs } from "react-router";
import { pontiDownResponse } from "~/lib/server/down-pages";
import pontiHtml from "~/lib/server/down-pages/ponti.html?raw";

// ponti.io down page, now served by Labs instead of a Cloudflare Worker.
// Every request gets the notice with a 503 so search engines and uptime
// checks know it's temporary, not gone.
export function loader({ request }: LoaderFunctionArgs) {
  return pontiDownResponse(request, pontiHtml);
}
