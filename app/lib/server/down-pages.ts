// Shared bits for the Labs-hosted down pages (routes/down.*.ts).
// Behaviour mirrors the old Cloudflare Workers in hominem-down-pages:
// 503 + Retry-After for ponti/api, open CORS + JSON for non-browser API calls.
//
// The DOWN_PAGE override is read straight from process.env on purpose:
// entry.server.tsx consults it before rendering anything, and during an
// incident the down page must serve even if the rest of Labs' env/config
// is what's broken. Values: "ponti" | "api" | "newsboy" (unset = normal).

export const DOWN_RETRY_AFTER = "3600";

export type DownPageName = "ponti" | "api" | "newsboy";

export function downHtmlResponse(html: string, status: number): Response {
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": DOWN_RETRY_AFTER,
      "Cache-Control": "no-store",
    },
  });
}

export const apiDownCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
} as const;

export function apiDownJsonResponse(): Response {
  return Response.json(
    {
      error: "service_unavailable",
      message: "The Ponti API is temporarily down. Please try again later.",
    },
    {
      status: 503,
      headers: {
        "Retry-After": DOWN_RETRY_AFTER,
        "Cache-Control": "no-store",
        ...apiDownCorsHeaders,
      },
    },
  );
}

export function pontiDownResponse(request: Request, html: string): Response {
  if (request.method === "HEAD") {
    return new Response(null, {
      status: 503,
      headers: {
        "Retry-After": DOWN_RETRY_AFTER,
        "Cache-Control": "no-store",
      },
    });
  }

  return downHtmlResponse(html, 503);
}

export function newsboyDownResponse(html: string): Response {
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

export function apiDownHandler(request: Request, html: string): Response {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: apiDownCorsHeaders });
  }

  const accept = request.headers.get("Accept") ?? "";
  const wantsHtml =
    request.method === "GET" && accept.includes("text/html") && !accept.includes("application/json");

  if (wantsHtml) {
    return downHtmlResponse(html, 503);
  }

  return apiDownJsonResponse();
}

export function getDownPageOverride(): DownPageName | null {
  const value = process.env.DOWN_PAGE?.trim().toLowerCase();
  return value === "ponti" || value === "api" || value === "newsboy" ? value : null;
}
