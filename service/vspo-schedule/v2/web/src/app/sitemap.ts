import type { MetadataRoute } from "next";
import manifest from "../../public/content/content-manifest.json";

const BASE_URL = "https://www.vspo-schedule.com";
const NON_DEFAULT_LOCALES = ["en", "cn", "ko", "tw"];
const ALL_LOCALES = ["ja", ...NON_DEFAULT_LOCALES];

const langTag = (locale: string) =>
  locale === "cn" ? "zh-CN" : locale === "tw" ? "zh-TW" : locale;

const url = (locale: string, path: string) =>
  `${BASE_URL}${locale === "ja" ? "" : `/${locale}`}${path}`;

const languages = (path: string): Record<string, string> =>
  Object.fromEntries(
    ALL_LOCALES.map((locale) => [langTag(locale), url(locale, path)]),
  );

type Page = {
  path: string;
  changeFrequency: "daily" | "monthly";
  priority: number;
};

const pages: Page[] = [
  { path: "/schedule/all", changeFrequency: "daily", priority: 0.8 },
  { path: "/schedule/live", changeFrequency: "daily", priority: 0.8 },
  { path: "/schedule/upcoming", changeFrequency: "daily", priority: 0.8 },
  { path: "/schedule/archive", changeFrequency: "daily", priority: 0.8 },
  { path: "/clips", changeFrequency: "daily", priority: 0.8 },
  { path: "/clips/youtube", changeFrequency: "daily", priority: 0.8 },
  { path: "/clips/youtube/shorts", changeFrequency: "daily", priority: 0.8 },
  { path: "/clips/twitch", changeFrequency: "daily", priority: 0.8 },
  { path: "/freechat", changeFrequency: "daily", priority: 0.7 },
  { path: "/multiview", changeFrequency: "daily", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/privacy-policy", changeFrequency: "monthly", priority: 0.5 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.5 },
  { path: "/site-news", changeFrequency: "monthly", priority: 0.5 },
];

const siteNewsIds = (manifest.locales.ja["site-news"] ?? []).map((file) =>
  file.replace(/\.md$/, ""),
);

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    for (const locale of ALL_LOCALES) {
      entries.push({
        url: url(locale, page.path),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages: languages(page.path) },
      });
    }
  }

  for (const id of siteNewsIds) {
    const path = `/site-news/${id}`;
    for (const locale of ALL_LOCALES) {
      entries.push({
        url: url(locale, path),
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: { languages: languages(path) },
      });
    }
  }

  return entries;
}
