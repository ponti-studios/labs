import { describe, expect, it } from "vitest";

import { action as apiAction, loader as apiLoader } from "./down.api";
import { loader as newsboyLoader } from "./down.newsboy";
import { loader as pontiLoader } from "./down.ponti";

function argsFor(url: string, init?: RequestInit) {
  const request = new Request(url, init);
  return {
    params: {},
    url: new URL(url),
    pattern: new URL(url).pathname,
    context: {} as never,
    request,
  };
}

describe("Labs-hosted down pages", () => {
  it("serves the ponti down page as a 503 with Retry-After", async () => {
    const response = pontiLoader(argsFor("https://ponti.io/down/ponti"));

    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("3600");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.text()).resolves.toContain("Ponti Studios is taking a breather");
  });

  it("serves the newsboy down page as a 200 with its Labs-hosted logo", async () => {
    const response = newsboyLoader(argsFor("https://newsboy.ponti.io/down/newsboy"));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("Newsboy is taking a breather");
    expect(body).toContain("/down/newsboy/newsboy-logo.webp");
    expect(body).toContain("/down/newsboy/favicon.ico");
  });

  it("serves the API down page as HTML to browsers", async () => {
    const response = apiLoader(
      argsFor("https://api.ponti.io/down/api", { headers: { Accept: "text/html" } }),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("Retry-After")).toBe("3600");
    await expect(response.text()).resolves.toContain("Ponti API is taking a breather");
  });

  it("serves the API down page as 503 JSON with CORS to non-browsers", async () => {
    const response = apiLoader(
      argsFor("https://api.ponti.io/down/api", { headers: { Accept: "application/json" } }),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    await expect(response.json()).resolves.toEqual({
      error: "service_unavailable",
      message: "The Ponti API is temporarily down. Please try again later.",
    });
  });

  it("answers OPTIONS on the API down page with a 204 CORS preflight", () => {
    const response = apiAction(
      argsFor("https://api.ponti.io/down/api", { method: "OPTIONS" }),
    );

    expect(response.status).toBe(204);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });
});
