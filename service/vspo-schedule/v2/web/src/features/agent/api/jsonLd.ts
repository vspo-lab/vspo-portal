import type { SiteNewsMarkdownItem } from "@/lib/markdown.types";

const BASE_URL = "https://www.vspo-schedule.com";

export type JsonLd = Record<string, unknown>;

/** Site-wide WebSite structured data. */
export const buildWebsiteJsonLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "すぽじゅーる",
  alternateName: "VSPO Schedule",
  url: BASE_URL,
});

/** Article structured data for a site-news item. */
export const buildArticleJsonLd = (item: SiteNewsMarkdownItem): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: item.title,
  url: `${BASE_URL}/site-news/${item.id}`,
  datePublished: item.updated || undefined,
  dateModified: item.updated || undefined,
});
