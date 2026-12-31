import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import withSerwistInit from "@serwist/next";
import createNextIntlPlugin from "next-intl/plugin";

const __dirname = dirname(fileURLToPath(import.meta.url));

const withSerwist = withSerwistInit({
  swSrc: "src/app/sw.ts",
  swDest: "public/sw.js",
  // No precache on first visit: precache no public files and no build output,
  // keeping only the runtime cache (defaultCache) defined in src/app/sw.ts.
  globPublicPatterns: [],
  exclude: [() => true],
  disable: process.env.NODE_ENV !== "production",
});

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig = {
  // Cached pages are shared by people and crawlers, so metadata is always in <head>.
  htmlLimitedBots: /.*/,
  output: "standalone",
  // Trace files up to monorepo root for standalone build (required by @opennextjs/cloudflare)
  outputFileTracingRoot: resolve(__dirname, "../../../../"),
  reactStrictMode: true,
  transpilePackages: ["react-tweet"],
  reactCompiler: true,
  compiler: {
    emotion: {
      sourceMap: process.env.NODE_ENV !== "production",
      autoLabel: "dev-only",
      labelFormat: "[local]",
    },
  },
  experimental: {
    // @mui/material and date-fns are auto-optimized by Next.js
    optimizePackageImports: [
      "@mui/icons-material",
      "date-fns-tz",
    ],
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/imageLoader.ts",
    deviceSizes: [640, 750, 828, 1080, 1200, 1280],
  },
  skipProxyUrlNormalize: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Content-Security-Policy",
            value:
              "base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'",
          },
          {
            key: "Link",
            value:
              '</.well-known/api-catalog>; rel="api-catalog", </.well-known/ai-catalog.json>; rel="ai-catalog", </llms.txt>; rel="service-doc"; type="text/markdown"',
          },
          { key: "Vary", value: "Accept" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Content-Security-Policy",
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/",
        destination: "/schedule/all",
        permanent: true,
      },
      {
        source: "/:locale(en|cn|tw|ko)",
        destination: "/:locale/schedule/all",
        permanent: true,
      },
      {
        source: "/notifications/:id*",
        destination: "/site-news/:id*",
        permanent: true,
      },
      {
        source: "/default/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
};

export default withSerwist(withNextIntl(nextConfig));

// added by create cloudflare to enable calling `getCloudflareContext()` in `next dev`
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
