import type { getMessages } from "next-intl/server";

/**
 * Header subtitle of every page, keyed by locale-less pathname. Resolved on the
 * server so the subtitle is in the first HTML without sending each page's
 * message catalog to the browser.
 */
export const headerTitles = (
  messages: Awaited<ReturnType<typeof getMessages>>,
): Record<string, string> => ({
  "/schedule/all": messages.streams.titles.streamSchedule,
  "/schedule/live": messages.streams.titles.live,
  "/schedule/upcoming": messages.streams.titles.upcoming,
  "/schedule/archive": messages.streams.titles.archive,
  "/freechat": messages.freechat.title,
  "/clips": messages.clips.home.meta.title,
  "/clips/youtube": messages.clips.youtubeClips.title,
  "/clips/youtube/shorts": messages.clips.youtubeShorts.title,
  "/clips/twitch": messages.clips.twitchClips.title,
  "/multiview": messages.multiview.meta.title,
  "/site-news": messages["site-news"].title,
  "/about": messages.about.title,
  "/privacy-policy": messages.privacy.title,
  "/terms": messages.terms.title,
});
