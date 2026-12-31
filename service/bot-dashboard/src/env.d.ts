/// <reference path="../.astro/types.d.ts" />
/// <reference types="@cloudflare/workers-types" />

declare namespace Cloudflare {
  interface Env {
    APP_WORKER: import("~/types/api").ApplicationService;
    RATE_LIMITER: RateLimit;
    DISCORD_CLIENT_ID: string;
    DISCORD_BOT_CLIENT_ID: string;
    DISCORD_REDIRECT_URI: string;
  }
}

declare namespace App {
  interface SessionData {
    /** Spec deviation: displayName, refreshToken, expiresAt added to support token refresh and display name */
    user: {
      id: string;
      username: string;
      displayName: string;
      avatar: string | null;
    };
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
    oauth_state: string;
    pkce_verifier: string;
    locale: import("~/i18n/dict").Locale;
    lastActivity: number;
    /** Cached guild summaries to avoid re-fetching on guild detail pages */
    guildSummaries: Array<{
      id: string;
      name: string;
      icon: string | null;
      isAdmin: boolean;
      botInstalled: boolean;
    }>;
  }
  interface Locals {
    user: SessionData["user"] | null;
    accessToken: string | null;
    locale: import("~/i18n/dict").Locale;
  }
}

/// <reference types="astro/client" />
