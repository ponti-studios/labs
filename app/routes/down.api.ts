import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import {
  apiDownCorsHeaders,
  apiDownJsonResponse,
  downHtmlResponse,
} from "~/lib/server/down-pages";
import apiHtml from "~/lib/server/down-pages/api.html?raw";

// api.ponti.io down page, now served by Labs instead of a Cloudflare Worker.
// Browsers get the HTML notice; everything else (apps, curl, fetch) gets a
// 503 JSON body. CORS is open so web apps can read the error instead of
// seeing an opaque network failure.
function handleApiDown(request: Request): Response {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: apiDownCorsHeaders });
  }

  const accept = request.headers.get("Accept") ?? "";
  const wantsHtml =
    request.method === "GET" && accept.includes("text/html") && !accept.includes("application/json");

  if (wantsHtml) {
    return downHtmlResponse(apiHtml, 503);
  }

  return apiDownJsonResponse();
}

export function loader({ request }: LoaderFunctionArgs) {
  return handleApiDown(request);
}

export function action({ request }: ActionFunctionArgs) {
  return handleApiDown(request);
}
