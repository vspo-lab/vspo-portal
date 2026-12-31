import { routing } from "@/i18n/routing";
import { acceptsMarkdown } from "./acceptsMarkdown";
import { DEFAULT_TIME_ZONE, TIME_ZONE_COOKIE } from "./Const";

const PAGE_COOKIES = [
  TIME_ZONE_COOKIE,
  "favorite-search-condition",
  "NEXT_LOCALE",
];
const DEFAULT_COOKIES = [`${TIME_ZONE_COOKIE}=${DEFAULT_TIME_ZONE}`];

/** Headers of the Next.js router, which change the format of the response. */
const ROUTER_HEADERS = [
  "rsc",
  "next-router-state-tree",
  "next-router-prefetch",
  "next-router-segment-prefetch",
  "next-url",
];

/**
 * Tell whether a request asks for a page that visitors with the same settings can share.
 * @postcondition Returns false for APIs, MCP, writes, and Next.js cache regeneration.
 * @idempotent Yes - pure function.
 */
export const isSharedPageRequest = (request: Request): boolean =>
  (request.method === "GET" || request.method === "HEAD") &&
  !request.headers.has("x-prerender-revalidate") &&
  !/^\/(api|mcp|_next)(\/|$)/.test(new URL(request.url).pathname);

/**
 * Reduce request headers to the ones that change a page.
 * The result is both the cache key and everything the page receives, so a page
 * cannot depend on a header that is missing from the key.
 * @postcondition Equal settings yield equal values, and no other cookie is kept.
 * @idempotent Yes - pure function.
 */
export const pageVariant = (headers: Headers): PageVariant => {
  const cookie = (headers.get("cookie") ?? "")
    .split(";")
    .map((pair) => pair.trim())
    .filter((pair) => PAGE_COOKIES.includes(pair.split("=", 1)[0]))
    .map((pair) => pair.replaceAll("%2F", "/"))
    .filter((pair) => !DEFAULT_COOKIES.includes(pair))
    .sort()
    .join("; ");
  const language =
    (headers.get("accept-language") ?? "")
      .split(",")
      .map((tag) => tag.trim().split(/[-;]/, 1)[0].toLowerCase())
      .find((tag) => routing.locales.some((locale) => locale === tag)) ??
    routing.defaultLocale;
  const accept = acceptsMarkdown(headers.get("accept"))
    ? "text/markdown"
    : "text/html";
  const router = ROUTER_HEADERS.flatMap((name) => {
    const value = headers.get(name);
    return value === null ? [] : [[name, value]];
  });
  return {
    cookie,
    "accept-language": language,
    accept,
    ...Object.fromEntries(router),
  };
};

export type PageVariant = Record<string, string>;
