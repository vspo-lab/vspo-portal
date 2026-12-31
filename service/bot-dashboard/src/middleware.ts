import { isDevMockActive } from "~/features/shared/dev-mock";
import { defineMiddleware, sequence } from "astro:middleware";
import { env } from "cloudflare:workers";
import { getCurrentUTCDate } from "@vspo-lab/dayjs";
import { DiscordOAuthRpcRepository } from "~/features/auth/repository/discord-oauth-rpc";
import { SESSION_COOKIE_NAME } from "./session-cookie";

/** Buffer in ms — refresh 5 minutes before actual expiry. */
const REFRESH_BUFFER_MS = 5 * 60 * 1000;

/** Idle timeout — destroy session after 2 hours of inactivity. */
const IDLE_TIMEOUT_MS = 2 * 60 * 60 * 1000;

/** Minimum interval between lastActivity writes — avoid a KV write on every request. */
const LAST_ACTIVITY_WRITE_INTERVAL_MS = 5 * 60 * 1000;

const MOCK_USER = {
  id: "000000000000000000",
  username: "dev-user",
  displayName: "Dev User",
  avatar: null,
} as const;

/**
 * Non-CSP security headers applied to every response.
 *
 * CSP note: `'unsafe-inline'` in script-src is required while `<ClientRouter />` is active.
 * Once ClientRouter is removed, migrate to Astro built-in `security.csp` with hash-based
 * directives.
 */
const STATIC_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ["X-Content-Type-Options", "nosniff"],
  ["X-Frame-Options", "DENY"],
  ["Referrer-Policy", "strict-origin-when-cross-origin"],
  ["Strict-Transport-Security", "max-age=31536000; includeSubDomains"],
  ["Permissions-Policy", "camera=(), microphone=(), geolocation=()"],
] as const;

/**
 * Static CSP header value.
 *
 * While `<ClientRouter />` is active, Astro emits nonce-less inline hydration
 * scripts for React islands. Including a nonce in `script-src` causes the
 * browser to ignore `'unsafe-inline'` (CSP Level 2 spec), which blocks those
 * hydration scripts. Therefore, the nonce is intentionally omitted here and
 * `'unsafe-inline'` is used until the project migrates to hash-based CSP.
 */
const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' https://cdn.discordapp.com https://yt3.ggpht.com https://lh3.googleusercontent.com data:",
  "connect-src 'self' https://discord.com https://cloudflareinsights.com",
  "frame-ancestors 'none'",
].join("; ");

/** Discord Snowflake pattern: 17-20 digit string */
const SNOWFLAKE_RE = /^\d{17,20}$/;

/**
 * Extract guildId from guild-scoped URL paths.
 * Matches `/dashboard/:guildId` and `/api/guilds/:guildId/*`.
 * @postcondition Returns a valid snowflake string or null
 */
const extractGuildId = (pathname: string): string | null => {
  const segments = pathname.split("/");
  // /dashboard/:guildId → segments = ["", "dashboard", guildId, ...]
  if (segments[1] === "dashboard" && segments[2]) {
    return SNOWFLAKE_RE.test(segments[2]) ? segments[2] : null;
  }
  // /api/guilds/:guildId/* → segments = ["", "api", "guilds", guildId, ...]
  if (segments[1] === "api" && segments[2] === "guilds" && segments[3]) {
    return SNOWFLAKE_RE.test(segments[3]) ? segments[3] : null;
  }
  return null;
};

/** Middleware: sets security headers on every response. */
const securityHeaders = defineMiddleware(async (_context, next) => {
  const response = await next();
  response.headers.set("Content-Security-Policy", CSP_HEADER);
  for (const [name, value] of STATIC_HEADERS) {
    response.headers.set(name, value);
  }
  return response;
});

/**
 * Middleware: rate limits every dynamic request by client IP via the
 * RATE_LIMITER binding. Skips requests without a `cf-connecting-ip` header
 * and the local dev mock, where there is no real client to limit.
 */
const rateLimit = defineMiddleware(async (context, next) => {
  const ip = context.request.headers.get("cf-connecting-ip");
  if (!ip || isDevMockActive()) {
    return next();
  }
  const { success } = await env.RATE_LIMITER.limit({ key: ip });
  if (!success) {
    return new Response(null, {
      status: 429,
      headers: { "Retry-After": "60" },
    });
  }
  return next();
});

/**
 * Middleware: authentication, session locale, and token refresh.
 */
const auth = defineMiddleware(async (context, next) => {
  // Astro accepts requests without browser metadata. Dashboard forms require Origin.
  if (
    context.request.method === "POST" &&
    context.request.headers.get("origin") !== context.url.origin
  ) {
    return new Response(null, { status: 403 });
  }

  if (isDevMockActive()) {
    const devLocale = (await context.session?.get("locale")) ?? "ja";
    context.locals.locale = devLocale;
    context.locals.user = MOCK_USER;
    context.locals.accessToken = "mock-access-token";
    return next();
  }

  // Anonymous visit: without a session cookie there is nothing to read or
  // write, so skip session storage entirely (and never emit a Set-Cookie).
  if (!context.cookies.has(SESSION_COOKIE_NAME)) {
    const preferred = context.preferredLocale;
    context.locals.locale = preferred === "en" ? "en" : "ja";
    context.locals.user = null;
    context.locals.accessToken = null;
    if (context.url.pathname.startsWith("/dashboard")) {
      return context.redirect("/");
    }
    return next();
  }

  // Read session values in parallel to reduce KV round-trips
  const [
    sessionLocale,
    user,
    expiresAt,
    accessToken,
    lastActivity,
    guildSummaries,
  ] = await Promise.all([
    context.session?.get("locale"),
    context.session?.get("user"),
    context.session?.get("expiresAt"),
    context.session?.get("accessToken"),
    context.session?.get("lastActivity"),
    context.session?.get("guildSummaries"),
  ]);

  // Idle timeout — destroy session if inactive for 2 hours
  const now = getCurrentUTCDate().getTime();
  if (
    user &&
    lastActivity &&
    now - (lastActivity as number) > IDLE_TIMEOUT_MS
  ) {
    context.session?.destroy();
    return context.redirect("/?error=auth_failed");
  }

  // Throttle lastActivity writes: write only for signed-in users, and only
  // when more than 5 minutes have elapsed since the previous write.
  if (
    user &&
    (lastActivity === undefined ||
      now - (lastActivity as number) >= LAST_ACTIVITY_WRITE_INTERVAL_MS)
  ) {
    context.session?.set("lastActivity", now);
  }

  const preferred = context.preferredLocale;
  const locale = sessionLocale ?? (preferred === "en" ? "en" : "ja");
  context.locals.locale = locale;

  context.locals.user = user ?? null;

  if (!user) {
    context.locals.accessToken = null;
    if (context.url.pathname.startsWith("/dashboard")) {
      return context.redirect("/");
    }
    return next();
  }

  // Check token expiry and refresh if needed

  if (now >= (expiresAt ?? 0) - REFRESH_BUFFER_MS) {
    const refreshToken = await context.session?.get("refreshToken");
    if (!refreshToken) {
      context.session?.destroy();
      return context.redirect("/?error=auth_failed");
    }

    const refreshResult = await DiscordOAuthRpcRepository.refreshToken(
      env.APP_WORKER,
      refreshToken as string,
    );

    if (refreshResult.err) {
      context.session?.destroy();
      return context.redirect("/?error=auth_failed");
    }

    const tokens = refreshResult.val;
    const newExpiresAt = now + tokens.expires_in * 1000;
    context.session?.set("accessToken", tokens.access_token);
    context.session?.set("refreshToken", tokens.refresh_token);
    context.session?.set("expiresAt", newExpiresAt);
    context.locals.accessToken = tokens.access_token;
  } else {
    context.locals.accessToken = accessToken ?? null;
  }

  // Guild-level authorization for guild-scoped routes.
  // The session cache (set by /dashboard page) only contains guilds where
  // the user is admin. A guild NOT in the cache means the user is not admin.
  // Mutations still perform a real-time RPC check in their action handlers.
  const guildId = extractGuildId(context.url.pathname);
  if (guildId) {
    const isGuildAdmin = (
      guildSummaries as
        | ReadonlyArray<{ id: string; isAdmin: boolean }>
        | undefined
    )?.some((g) => g.id === guildId && g.isAdmin);
    if (!isGuildAdmin) {
      if (context.url.pathname.startsWith("/api/")) {
        return Response.json({ error: "Forbidden" }, { status: 403 });
      }
      return context.redirect("/dashboard");
    }
  }

  return next();
});

export const onRequest = sequence(securityHeaders, rateLimit, auth);
