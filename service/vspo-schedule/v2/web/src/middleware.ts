import { type NextRequest, NextResponse } from "next/server";
import { hasLocale } from "next-intl";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { acceptsMarkdown } from "./lib/acceptsMarkdown";

const intlMiddleware = createIntlMiddleware(routing);

export default function middleware(request: NextRequest) {
  return acceptsMarkdown(request.headers.get("accept"))
    ? rewriteToMarkdown(request)
    : intlMiddleware(request);
}

/** Rewrite a Markdown request; the URL alone decides the language. */
const rewriteToMarkdown = (request: NextRequest): NextResponse => {
  const url = request.nextUrl.clone();
  const [, first, ...rest] = url.pathname.split("/");
  const path = hasLocale(routing.locales, first)
    ? [first, ...rest]
    : [routing.defaultLocale, first, ...rest];
  url.pathname = `/api/markdown/${path.filter(Boolean).join("/")}`;
  return NextResponse.rewrite(url);
};

export const config = {
  matcher: ["/((?!_next|api|mcp|.*\\..*).*)"],
};
