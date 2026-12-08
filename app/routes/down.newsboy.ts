import type { LoaderFunctionArgs } from "react-router";
import newsboyHtml from "~/lib/server/down-pages/newsboy.html?raw";

// newsboy.ponti.io down page, now served by Labs instead of a Cloudflare
// Worker. Static notice only — the old Worker never overrode the status.
export function loader(_args: LoaderFunctionArgs) {
  return new Response(newsboyHtml, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
