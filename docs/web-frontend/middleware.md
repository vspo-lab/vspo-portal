# Middleware

## Overview

`src/middleware.ts` intercepts all requests (except `/_next`, `/api/`, and static files) to handle locale routing only. It is the `next-intl` default middleware and performs no additional cookie handling.

## Request Flow

```text
Request
  → Skip if static file / _next / api (matcher config)
  → createIntlMiddleware(routing): resolve locale, redirect if needed
  → NextResponse
```

## Locale Resolution

Priority order:

1. URL path prefix (e.g., `/en/schedule/all` -> `en`)
2. `NEXT_LOCALE` cookie
3. `Accept-Language` header (parsed for best match)
4. Default: `ja`

If the URL has no locale prefix, middleware redirects to `/{locale}/{path}`.

Supported locales: `en`, `ja`, `cn`, `tw`, `ko`.

## Cookies

The middleware only manages the `NEXT_LOCALE` cookie. The `time-zone` cookie is written by the client (`TimeZoneSelector`) only when the user changes their timezone; there is no middleware default.
