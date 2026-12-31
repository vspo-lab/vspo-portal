import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import { SESSION_COOKIE_NAME } from "./src/session-cookie";

export default defineConfig({
  image: {
    domains: ["cdn.discordapp.com"],
  },
  env: {
    schema: {
      DISCORD_CLIENT_ID: envField.string({
        context: "server",
        access: "secret",
      }),
      DISCORD_REDIRECT_URI: envField.string({
        context: "server",
        access: "secret",
      }),
      DISCORD_BOT_CLIENT_ID: envField.string({
        context: "server",
        access: "secret",
      }),
      CONTACT_FORM_URL: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      DEV_MOCK_AUTH: envField.boolean({
        context: "server",
        access: "public",
        optional: true,
        default: false,
      }),
    },
  },
  site: "https://discord.vspo-schedule.com",
  // Astro 7 defaults to "jsx", which drops spaces around inline elements (e.g. the hero heading). Keep the 6.x output.
  compressHTML: true,
  output: "server",
  trailingSlash: "never",
  security: {
    checkOrigin: true,
  },
  prefetch: {
    defaultStrategy: "hover",
  },
  i18n: {
    defaultLocale: "ja",
    locales: ["ja", "en"],
  },
  session: {
    cookie: {
      name: SESSION_COOKIE_NAME,
      sameSite: "lax",
      secure: true,
    },
    ttl: 86400,
  },
  adapter: cloudflare(),
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes("/dashboard") &&
        !page.includes("/auth") &&
        !page.includes("/api"),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    environments: {
      ssr: { build: { rolldownOptions: { output: { minify: true } } } },
    },
  },
});
