import { afterEach, describe, expect, it, vi } from "vitest";

import { getDownPageOverride } from "~/lib/server/down-pages";
import { action as apiAction, loader as apiLoader } from "./down.api";
import { loader as catchAllLoader } from "./down.catchall";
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
    expect(body).toContain("/down-assets/newsboy/newsboy-logo.webp");
    expect(body).toContain("/down-assets/newsboy/favicon.ico");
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

  it("serves the API down page on any path when the api host is flipped to Labs", async () => {
    const response = catchAllLoader(
      argsFor("https://api.ponti.io/v1/some/endpoint", {
        headers: { Accept: "application/json" },
      }),
    );

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({ error: "service_unavailable" });
  });

  it("serves the Newsboy down page on any path when the newsboy host is flipped to Labs", async () => {
    const response = catchAllLoader(argsFor("https://newsboy.ponti.io/anywhere"));

    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toContain("Newsboy is taking a breather");
  });

  it("keeps normal 404 handling for other hosts on the catch-all", () => {
    let thrown: unknown;
    try {
      catchAllLoader(argsFor("https://ponti.io/no-such-page"));
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).status).toBe(404);
  });

  describe("DOWN_PAGE override", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("reads valid page names case-insensitively", () => {
      vi.stubEnv("DOWN_PAGE", "API");
      expect(getDownPageOverride()).toBe("api");
    });

    it("ignores unset or bogus values", () => {
      vi.stubEnv("DOWN_PAGE", "everything-is-fine");
      expect(getDownPageOverride()).toBeNull();
    });

    it("wins over host routing on the catch-all, even for unknown paths", async () => {
      vi.stubEnv("DOWN_PAGE", "newsboy");
      const response = catchAllLoader(argsFor("https://ponti.io/anything-at-all"));

      expect(response.status).toBe(200);
      await expect(response.text()).resolves.toContain("Newsboy is taking a breather");
    });
  });
});
