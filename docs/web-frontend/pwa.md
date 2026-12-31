# PWA Configuration

## Overview

The app is a Progressive Web App via [`@serwist/next`](https://serwist.pages.dev/). Users can install it to their home screen for a native-like experience.

## Service Worker

[Next.js configuration](../../service/vspo-schedule/v2/web/next.config.js)
enables Serwist for production builds. Keep Cloudflare's `_headers` out of
the precache because fetching it returns 404 and prevents installation.

[The service worker](../../service/vspo-schedule/v2/web/src/app/sw.ts)
uses Serwist's default cache for same-origin requests. The browser handles
external requests directly because the worker's [security policy](./security-headers.md)
only allows connections to its own origin.

## Manifest

`public/manifest.json`:

| Field | Value |
|-------|-------|
| Name | すぽじゅーる |
| Start URL | `/schedule/all` |
| Display | `standalone` |
| Theme color | `#7266cf` (VSPO purple) |
| Background | `#7266cf` |
| Orientation | `portrait` |
| Icons | 192x192, 256x256, 384x384, 512x512 (PNG) |

## HTML Integration

The root layout (`app/layout.tsx`) includes manifest, icon, and viewport metadata:

```typescript
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fff",
};

export const metadata: Metadata = {
  manifest: "/manifest.json",
  icons: { apple: "/icon.png" },
};
```
