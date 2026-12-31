import "server-only";
import { z } from "zod";
import { getCurrentUTCDate } from "@vspo-lab/dayjs";
import { AppError, Err, Ok, type Result } from "@vspo-lab/error";
import { fetchClips } from "@/features/shared/api/clip";
import { fetchLivestreams } from "@/features/shared/api/livestream";
import type { Clip, Livestream } from "@/features/shared/domain";
import { DEFAULT_LOCALE, DEFAULT_TIME_ZONE } from "@/lib/Const";
import { formatDate } from "@/lib/utils";

/** A schedule entry projected for machine consumers (no description). */
export const scheduleItemSchema = z.object({
  title: z.string(),
  url: z.string(),
  channel: z.string(),
  startTime: z.string(),
  status: z.enum(["live", "upcoming", "archive", "unknown"]),
  viewCount: z.number(),
});
export type ScheduleItem = z.infer<typeof scheduleItemSchema>;

/** A clip entry projected for machine consumers (no description). */
export const clipItemSchema = z.object({
  title: z.string(),
  url: z.string(),
  channel: z.string(),
  publishedAt: z.string(),
  viewCount: z.number(),
});
export type ClipItem = z.infer<typeof clipItemSchema>;

type GetScheduleItemsParams = {
  status: "live" | "upcoming" | "archive" | "all";
  date?: string;
  platform?: string;
  memberType?: string;
  language?: string;
  limit: number;
};

type GetClipsItemsParams = {
  platform: "youtube" | "twitch";
  type: "clip" | "short";
  order: "asc" | "desc";
  orderKey: "viewCount" | "publishedAt";
  afterPublishedAtDate?: string;
  page: number;
  limit: number;
};

const MARKDOWN_SPECIAL = /[\\`*_[\]<>()#+\-.!|{}]/g;

/**
 * Escape Markdown metacharacters and newlines in externally sourced text.
 * @precondition text is a display string originating outside this process.
 * @postcondition Returns text safe to embed inside a Markdown inline.
 * @idempotent Yes - pure function with no side effects.
 */
export const escapeMarkdown = (text: string): string =>
  text.replace(MARKDOWN_SPECIAL, "\\$&").replace(/\r?\n/g, " ");

const escapeUrl = (url: string): string =>
  url.replace(/[()\s]/g, (c) =>
    c === "(" ? "\\(" : c === ")" ? "\\)" : "%20",
  );

/** Project a livestream to its machine-readable schedule item. */
export const toScheduleItem = (
  stream: Omit<Livestream, "type">,
): ScheduleItem =>
  scheduleItemSchema.parse({
    title: stream.title,
    url: stream.link,
    channel: stream.channelTitle,
    startTime: stream.scheduledStartTime,
    status: stream.status === "ended" ? "archive" : stream.status,
    viewCount: stream.viewCount,
  });

/** Project a clip to its machine-readable clip item. */
export const toClipItem = (clip: Clip): ClipItem =>
  clipItemSchema.parse({
    title: clip.title,
    url: clip.link,
    channel: clip.channelTitle,
    publishedAt: clip.publishedAt,
    viewCount: clip.viewCount,
  });

/**
 * Fetch schedule items with the livestream API that the schedule page uses.
 * @precondition status is one of the four public schedule views.
 * @postcondition Returns projected items, or an error when the source is unavailable.
 */
export const getScheduleItems = async (
  params: GetScheduleItemsParams,
): Promise<Result<{ items: ScheduleItem[] }>> => {
  const result = await fetchLivestreams({
    startedDate:
      params.date ??
      formatDate(getCurrentUTCDate(), "yyyy-MM-dd", {
        timeZone: DEFAULT_TIME_ZONE,
      }),
    limit: params.limit,
    lang: params.language ?? DEFAULT_LOCALE,
    status: params.status,
    order: params.status === "archive" ? "desc" : "asc",
    timezone: DEFAULT_TIME_ZONE,
    memberType: params.memberType,
    platform: params.platform,
  });
  if (result.err) {
    return Err(
      new AppError({
        message: "Failed to fetch schedule",
        code: "INTERNAL_SERVER_ERROR",
        cause: result.err,
        context: {},
      }),
    );
  }
  return Ok({ items: result.val.livestreams.map(toScheduleItem) });
};

/**
 * Fetch clip items reusing the existing shared clip API.
 * @precondition platform and type select an existing clip category.
 * @postcondition Returns projected items, or an error that maps to 503.
 */
export const getClipsItems = async (
  params: GetClipsItemsParams,
): Promise<Result<{ items: ClipItem[] }>> => {
  const result = await fetchClips({
    platform: params.platform,
    page: params.page,
    limit: params.limit,
    clipType: params.type,
    order: params.order,
    orderKey: params.orderKey,
    afterPublishedAtDate: params.afterPublishedAtDate,
  });

  if (result.err) {
    return Err(
      new AppError({
        message: "Failed to fetch clips",
        code: "INTERNAL_SERVER_ERROR",
        cause: result.err,
        context: {},
      }),
    );
  }
  return Ok({ items: result.val.clips.map(toClipItem) });
};

/** Render schedule items as a Markdown list. */
export const toScheduleMarkdown = (items: ScheduleItem[]): string =>
  items
    .map(
      (item) =>
        `- [${escapeMarkdown(item.title)}](${escapeUrl(item.url)}) - ${escapeMarkdown(item.channel)} - ${item.status} - ${item.startTime} - ${item.viewCount} views`,
    )
    .join("\n");

/** Render clip items as a Markdown list. */
export const toClipsMarkdown = (items: ClipItem[]): string =>
  items
    .map(
      (item) =>
        `- [${escapeMarkdown(item.title)}](${escapeUrl(item.url)}) - ${escapeMarkdown(item.channel)} - ${item.publishedAt} - ${item.viewCount} views`,
    )
    .join("\n");
