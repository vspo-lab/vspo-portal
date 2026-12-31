import { AppError, Err, Ok, type Result, wrap } from "@vspo-lab/error";
import { hasLocale } from "next-intl";
import {
  escapeMarkdown,
  getClipsItems,
  getScheduleItems,
  toClipItem,
  toClipsMarkdown,
  toScheduleItem,
  toScheduleMarkdown,
} from "@/features/agent/api/agentData";
import { fetchClipService } from "@/features/clips/api/clipService";
import {
  getPeriodStartDate,
  getSearchParam,
} from "@/features/clips/utils/params";
import { fetchMultiviewService } from "@/features/multiview/api/multiviewService";
import { fetchFreechats } from "@/features/shared/api/freechat";
import { routing } from "@/i18n/routing";
import {
  getAllMarkdownSlugs,
  getAllSiteNewsItems,
  getMarkdownContent,
  getSiteNewsItem,
} from "@/lib/markdown";

const BASE_URL = "https://www.vspo-schedule.com";

const SCHEDULE_STATUSES = ["live", "upcoming", "archive", "all"] as const;
type ScheduleStatus = (typeof SCHEDULE_STATUSES)[number];

const markdownHeaders = {
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
};

const respond = (body: string, status: number): Response =>
  new Response(body, { status, headers: markdownHeaders });

const isScheduleStatus = (value: string): value is ScheduleStatus =>
  (SCHEDULE_STATUSES as readonly string[]).includes(value);

/**
 * Resolve a public page path to its Markdown representation.
 * @precondition path carries no locale prefix and names a public page.
 * @postcondition Returns Markdown, or an error whose code maps to 404/503.
 */
async function renderPage(
  locale: string,
  path: string,
  searchParams: URLSearchParams,
): Promise<Result<string>> {
  const [head, ...rest] = path.split("/");

  switch (head) {
    case "schedule": {
      const status = rest.join("/");
      if (!isScheduleStatus(status)) {
        return Err(
          new AppError({
            message: "Not found",
            code: "NOT_FOUND",
            context: {},
          }),
        );
      }
      const rawLimit = Number.parseInt(searchParams.get("limit") ?? "", 10);
      const limit = Number.isFinite(rawLimit)
        ? Math.min(Math.max(rawLimit, 1), 300)
        : status === "archive"
          ? 300
          : 50;
      const result = await getScheduleItems({
        status,
        date: searchParams.get("date") ?? undefined,
        platform: searchParams.get("platform") ?? undefined,
        memberType: searchParams.get("memberType") ?? undefined,
        language: locale,
        limit,
      });
      if (result.err) return Err(result.err);
      return Ok(
        `# Schedule (${status})\n\n${toScheduleMarkdown(result.val.items)}`,
      );
    }

    case "clips":
      return renderClips(rest.join("/"), searchParams);

    case "freechat": {
      const result = await fetchFreechats({ lang: locale });
      if (result.err) return Err(result.err);
      return Ok(
        `# Free chat\n\n${toScheduleMarkdown(result.val.freechats.map(toScheduleItem))}`,
      );
    }

    case "multiview": {
      const result = await wrap(
        fetchMultiviewService({ locale }),
        (error) =>
          new AppError({
            message: "Failed to fetch multiview",
            code: "INTERNAL_SERVER_ERROR",
            cause: error,
            context: {},
          }),
      );
      if (result.err) return Err(result.err);
      return Ok(
        `# Multiview\n\n${toScheduleMarkdown(result.val.livestreams.map(toScheduleItem))}`,
      );
    }

    case "about":
      return renderAbout(locale);

    case "terms":
      return renderLegal(locale, "terms");

    case "privacy-policy":
      return renderLegal(locale, "privacy-policy");

    case "site-news":
      return renderSiteNews(locale, rest);

    default:
      return Err(
        new AppError({ message: "Not found", code: "NOT_FOUND", context: {} }),
      );
  }
}

async function renderClips(
  path: string,
  searchParams: URLSearchParams,
): Promise<Result<string>> {
  const params = Object.fromEntries(searchParams.entries());

  if (path === "") {
    const period = getSearchParam(params, "period", "week");
    const result = await wrap(
      fetchClipService({ afterPublishedAtDate: getPeriodStartDate(period) }),
      (error) =>
        new AppError({
          message: "Failed to fetch clips",
          code: "INTERNAL_SERVER_ERROR",
          cause: error,
          context: {},
        }),
    );
    if (result.err) return Err(result.err);
    const sections = [
      ["YouTube clips", result.val.popularYoutubeClips],
      ["YouTube Shorts", result.val.popularShortsClips],
      ["Twitch clips", result.val.popularTwitchClips],
    ] as const;
    return Ok(
      sections
        .map(
          ([title, clips]) =>
            `# ${title}\n\n${toClipsMarkdown(clips.map(toClipItem))}`,
        )
        .join("\n\n"),
    );
  }

  const order = getSearchParam(params, "order", "desc") as "asc" | "desc";
  const orderKey = getSearchParam(params, "orderKey", "publishedAt") as
    | "viewCount"
    | "publishedAt";
  const rawPage = Number.parseInt(getSearchParam(params, "page", "0"), 10);
  const period = getSearchParam(params, "period", "week");

  if (path === "youtube" || path === "youtube/shorts") {
    const type = path === "youtube" ? "clip" : "short";
    const title = type === "short" ? "YouTube Shorts" : "YouTube clips";
    return renderClipCategory(title, {
      platform: "youtube",
      type,
      order,
      orderKey,
      page: rawPage,
      period,
    });
  }
  if (path === "twitch") {
    return renderClipCategory("Twitch clips", {
      platform: "twitch",
      type: "clip",
      order,
      orderKey: "viewCount",
      page: rawPage,
      period,
    });
  }
  return Err(
    new AppError({ message: "Not found", code: "NOT_FOUND", context: {} }),
  );
}

/** Fetch and render one clip category list. */
async function renderClipCategory(
  title: string,
  params: {
    platform: "youtube" | "twitch";
    type: "clip" | "short";
    order: "asc" | "desc";
    orderKey: "viewCount" | "publishedAt";
    page: number;
    period: string;
  },
): Promise<Result<string>> {
  const result = await getClipsItems({
    platform: params.platform,
    type: params.type,
    order: params.order,
    orderKey: params.orderKey,
    afterPublishedAtDate: getPeriodStartDate(params.period),
    page: Number.isFinite(params.page) ? params.page : 0,
    limit: 24,
  });
  if (result.err) return Err(result.err);
  return Ok(`# ${title}\n\n${toClipsMarkdown(result.val.items)}`);
}

async function renderAbout(locale: string): Promise<Result<string>> {
  const slugs = await getAllMarkdownSlugs("about");
  const sections = (
    await Promise.all(
      slugs.map(async (slug) => {
        const content = await getMarkdownContent(locale, "about", slug);
        if (!content) return null;
        return {
          title: String(content.data.title || slug),
          content: content.content,
          order: Number(content.data.order) || 999,
        };
      }),
    )
  )
    .filter((section) => section !== null)
    .sort((a, b) => a.order - b.order);

  if (sections.length === 0) {
    return Err(
      new AppError({ message: "Not found", code: "NOT_FOUND", context: {} }),
    );
  }
  return Ok(sections.map((s) => `# ${s.title}\n\n${s.content}`).join("\n\n"));
}

async function renderLegal(
  locale: string,
  slug: string,
): Promise<Result<string>> {
  const content = await getMarkdownContent(locale, "legal", slug);
  if (!content) {
    return Err(
      new AppError({ message: "Not found", code: "NOT_FOUND", context: {} }),
    );
  }
  return Ok(content.content);
}

async function renderSiteNews(
  locale: string,
  rest: string[],
): Promise<Result<string>> {
  if (rest.length === 0) {
    const items = await getAllSiteNewsItems(locale);
    const list = items
      .map(
        (item) =>
          `- [${escapeMarkdown(item.title)}](${BASE_URL}/site-news/${item.id}) - ${item.updated}`,
      )
      .join("\n");
    return Ok(`# Site news\n\n${list}`);
  }

  const item = await getSiteNewsItem(locale, rest[0]);
  if (!item) {
    return Err(
      new AppError({ message: "Not found", code: "NOT_FOUND", context: {} }),
    );
  }
  return Ok(`# ${item.title}\n\n${item.content}`);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const segments = (await params).path;
  const [locale, ...rest] = segments;
  if (!hasLocale(routing.locales, locale)) return respond("404 Not found", 404);
  const path = rest.join("/") || "schedule/all";
  const searchParams = new URL(request.url).searchParams;

  const result = await renderPage(locale, path, searchParams);
  if (result.err) {
    const status =
      result.err instanceof AppError && result.err.code === "NOT_FOUND"
        ? 404
        : 503;
    return respond(`${status} ${result.err.message}`, status);
  }
  return respond(result.val, 200);
}
