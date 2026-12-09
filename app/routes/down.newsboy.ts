import type { LoaderFunctionArgs } from "react-router";
import { newsboyDownResponse } from "~/lib/server/down-pages";
import newsboyHtml from "~/lib/server/down-pages/newsboy.html?raw";

// newsboy.ponti.io down page, now served by Labs instead of a Cloudflare
// Worker. Static notice only — the old Worker never overrode the status.
export function loader(_args: LoaderFunctionArgs) {
  return newsboyDownResponse(newsboyHtml);
}
