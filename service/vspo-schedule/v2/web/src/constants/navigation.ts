"use client";

import { createContext } from "react";

export const internalRoutes = {
  list: "/schedule/all",
  archive: "/schedule/archive",
  live: "/schedule/live",
  upcoming: "/schedule/upcoming",
  freechat: "/freechat",
  clip: "/clips",
  multiview: "/multiview",
  about: "/about",
  "site-news": "/site-news",
} as const;

export const ExternalLinks = createContext({ qa: "", discord: "" });

export type NavigationRouteId = keyof typeof internalRoutes | "qa" | "discord";
