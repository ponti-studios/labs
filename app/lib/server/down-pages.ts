// Shared bits for the Labs-hosted down pages (routes/down.*.ts).
// Behaviour mirrors the old Cloudflare Workers in hominem-down-pages:
// 503 + Retry-After for ponti/api, open CORS + JSON for non-browser API calls.

export const DOWN_RETRY_AFTER = "3600";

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
