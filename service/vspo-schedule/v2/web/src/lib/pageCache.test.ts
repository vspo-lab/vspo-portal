import { describe, expect, it } from "vite-plus/test";
import { isSharedPageRequest, pageVariant } from "./pageCache";

const url = "https://example.com";

describe("isSharedPageRequest", () => {
  it.each([
    ["page", "/schedule/all", {}, true],
    ["localized page", "/en/clips?period=day", {}, true],
    ["write", "/schedule/all", { method: "POST" }, false],
    ["MCP", "/mcp", {}, false],
    ["API", "/api/markdown/ja/clips", {}, false],
    [
      "regeneration",
      "/freechat",
      { headers: { "x-prerender-revalidate": "id" } },
      false,
    ],
  ])("%s", (_, path, init, expected) => {
    expect(isSharedPageRequest(new Request(url + path, init))).toBe(expected);
  });
});

describe("pageVariant", () => {
  const defaults = { cookie: "", "accept-language": "ja", accept: "text/html" };
  it.each([
    ["no settings", {}, defaults],
    [
      "tracking and default cookies",
      { cookie: "_ga=1; time-zone=Asia%2FTokyo; x-session-id=a" },
      defaults,
    ],
    [
      "personal settings in any order",
      {
        cookie: "time-zone=Europe%2FParis; _ga=1; favorite-search-condition=x",
      },
      {
        ...defaults,
        cookie: "favorite-search-condition=x; time-zone=Europe/Paris",
      },
    ],
    [
      "supported language",
      { "accept-language": "fr, en-US;q=0.8" },
      { ...defaults, "accept-language": "en" },
    ],
    ["unsupported language", { "accept-language": "fr" }, defaults],
    [
      "Markdown",
      { accept: "text/markdown" },
      { ...defaults, accept: "text/markdown" },
    ],
    [
      "client-side navigation",
      { rsc: "1", "next-url": "/ja/clips", "user-agent": "x", "x-a": "b" },
      { ...defaults, rsc: "1", "next-url": "/ja/clips" },
    ],
  ])("%s", (_, headers, expected) => {
    expect(pageVariant(new Headers(headers as HeadersInit))).toEqual(expected);
  });
});
