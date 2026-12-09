import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import {
  apiDownHandler,
  getDownPageOverride,
  newsboyDownResponse,
  pontiDownResponse,
} from "~/lib/server/down-pages";
import apiHtml from "~/lib/server/down-pages/api.html?raw";
import newsboyHtml from "~/lib/server/down-pages/newsboy.html?raw";
import pontiHtml from "~/lib/server/down-pages/ponti.html?raw";

// Host-based down pages. When a host's DNS is flipped to the hominem-labs
// Fly app during an incident, every path on that host lands here (no Labs
// route matches api/newsboy hostnames) and gets the matching down page.
// Any other host keeps Labs' normal 404 handling.
export function downPageNameForHost(host: string | null): "api" | "newsboy" | null {
  const hostname = host?.split(":")[0]?.trim().toLowerCase();
  if (hostname === "api.ponti.io") return "api";
  if (hostname === "newsboy.ponti.io") return "newsboy";
  return null;
}

function handleCatchAll(request: Request): Response {
  // Resource routes bypass entry.server, so honour DOWN_PAGE here too —
  // otherwise unknown paths would 404 during a kill-switch incident.
  const override = getDownPageOverride();
  if (override === "ponti") return pontiDownResponse(request, pontiHtml);
  if (override === "api") return apiDownHandler(request, apiHtml);
  if (override === "newsboy") return newsboyDownResponse(newsboyHtml);

  const host = request.headers.get("Host") ?? new URL(request.url).hostname;
  const page = downPageNameForHost(host);

  if (page === "api") return apiDownHandler(request, apiHtml);
  if (page === "newsboy") return newsboyDownResponse(newsboyHtml);

  throw new Response("Not Found", { status: 404 });
}

export function loader({ request }: LoaderFunctionArgs) {
  return handleCatchAll(request);
}

export function action({ request }: ActionFunctionArgs) {
  return handleCatchAll(request);
}
