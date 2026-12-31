import type { Livestream } from "@/features/shared/domain";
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

/** Schedule ItemList; only streams with the required fields are included. */
export const buildScheduleJsonLd = (livestreams: Livestream[]): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "配信スケジュール",
  itemListElement: livestreams
    .filter(
      (stream) =>
        stream.title &&
        stream.link &&
        stream.thumbnailUrl &&
        stream.scheduledStartTime,
    )
    .map((stream, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "VideoObject",
        name: stream.title,
        url: stream.link,
        thumbnailUrl: stream.thumbnailUrl,
        publication: {
          "@type": "BroadcastEvent",
          isLiveBroadcast:
            stream.status === "live" || stream.status === "upcoming",
          startDate: stream.scheduledStartTime,
        },
      },
    })),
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
