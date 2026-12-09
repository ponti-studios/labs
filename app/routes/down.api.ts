import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { apiDownHandler } from "~/lib/server/down-pages";
import apiHtml from "~/lib/server/down-pages/api.html?raw";

// api.ponti.io down page, now served by Labs instead of a Cloudflare Worker.
// Browsers get the HTML notice; everything else (apps, curl, fetch) gets a
// 503 JSON body. CORS is open so web apps can read the error instead of
// seeing an opaque network failure.
export function loader({ request }: LoaderFunctionArgs) {
  return apiDownHandler(request, apiHtml);
}

export function action({ request }: ActionFunctionArgs) {
  return apiDownHandler(request, apiHtml);
}
