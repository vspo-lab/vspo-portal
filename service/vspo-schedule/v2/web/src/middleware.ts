import { NextResponse, type NextRequest } from "next/server";
import { hasLocale } from "next-intl";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import {
  DEFAULT_TIME_ZONE,
  SESSION_ID_COOKIE,
  TIME_ZONE_COOKIE,
} from "./lib/Const";

const intlMiddleware = createIntlMiddleware(routing);

export default function middleware(request: NextRequest) {
  if (
    request.method === "GET" &&
    acceptsMarkdown(request.headers.get("accept"))
  ) {
    const response = rewriteToMarkdown(request);
    setTimeZone(request, response);
    setSessionId(request, response);
    return response;
  }

  const response = intlMiddleware(request);
  setTimeZone(request, response);
  setSessionId(request, response);
  return response;
}

/** Whether the Accept header explicitly requests text/markdown (q>0). */
const acceptsMarkdown = (accept: string | null): boolean => {
  if (!accept) return false;
  for (const part of accept.split(",")) {
    const [type, ...params] = part.trim().split(";");
    if (type.trim().toLowerCase() !== "text/markdown") continue;
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split("=");
      if (key.trim().toLowerCase() === "q") {
        q = Number.parseFloat(value);
        break;
      }
    }
    if (q > 0) return true;
  }
  return false;
};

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

const setTimeZone = (req: NextRequest, res: NextResponse) => {
  const timeZone =
    req.cookies.get(TIME_ZONE_COOKIE)?.value ?? DEFAULT_TIME_ZONE;
  res.cookies.set({
    name: TIME_ZONE_COOKIE,
    value: timeZone,
    path: "/",
    maxAge: 34560000,
  });
};

const setSessionId = (req: NextRequest, res: NextResponse) => {
  if (!req.cookies.get(SESSION_ID_COOKIE)?.value) {
    res.cookies.set({
      name: SESSION_ID_COOKIE,
      value: crypto.randomUUID(),
      path: "/",
      maxAge: 34560000,
    });
  }
};

export const config = {
  matcher: ["/((?!_next|api|mcp|.*\\..*).*)"],
};
