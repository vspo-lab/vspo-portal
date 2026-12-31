import { routing } from "@/i18n/routing";
import { acceptsMarkdown } from "./acceptsMarkdown";
import { DEFAULT_TIME_ZONE, TIME_ZONE_COOKIE } from "./Const";

const PAGE_COOKIES = [
  TIME_ZONE_COOKIE,
  "favorite-search-condition",
  "NEXT_LOCALE",
];
const DEFAULT_COOKIES = [`${TIME_ZONE_COOKIE}=${DEFAULT_TIME_ZONE}`];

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
 * Reduce request headers to the values that change a page.
 * @postcondition Equal settings yield equal values, and no other cookie is kept.
 * @idempotent Yes - pure function.
 */
export const pageVariant = (headers: Headers) => {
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
  return { cookie, language, accept };
};

export type PageVariant = ReturnType<typeof pageVariant>;
