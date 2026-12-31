import { describe, expect, it, vi } from "vite-plus/test";
import { AppError } from "@vspo-lab/error";
import type { Clip, Livestream } from "@/features/shared/domain";
import {
  escapeMarkdown,
  getClipsItems,
  getScheduleItems,
  toClipItem,
  toClipsMarkdown,
  toScheduleItem,
  toScheduleMarkdown,
} from "./agentData";

const mocks = vi.hoisted(() => ({
  fetchLivestreams: vi.fn(),
  fetchClips: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/features/shared/api/livestream", () => ({
  fetchLivestreams: mocks.fetchLivestreams,
}));
vi.mock("@/features/shared/api/clip", () => ({
  fetchClips: mocks.fetchClips,
}));

const livestream: Livestream = {
  id: "1",
  type: "livestream",
  title: "Live",
  description: "desc",
  platform: "youtube",
  thumbnailUrl: "https://t.example/thumb.jpg",
  viewCount: 5,
  status: "ended",
  scheduledStartTime: "2026-10-20T00:00:00Z",
  scheduledEndTime: null,
  channelId: "ch",
  channelTitle: "Member",
  channelThumbnailUrl: "https://t.example/avatar.jpg",
  link: "https://example.com/watch",
  tags: [],
};

const clip: Clip = {
  id: "2",
  type: "clip",
  title: "Clip",
  description: "desc",
  platform: "youtube",
  thumbnailUrl: "https://t.example/clip.jpg",
  viewCount: 3,
  channelId: "ch",
  channelTitle: "Channel",
  channelThumbnailUrl: "https://t.example/avatar.jpg",
  link: "https://example.com/clip",
  tags: [],
  publishedAt: "2026-10-20T00:00:00Z",
};

describe("escapeMarkdown", () => {
  it.each([
    ["plain title", "plain title"],
    ["[brackets] (parens)", "\\[brackets\\] \\(parens\\)"],
    ["line\nbreak", "line break"],
    ["# heading *bold*", "\\# heading \\*bold\\*"],
  ])("escapes %j", (input, expected) => {
    expect(escapeMarkdown(input)).toBe(expected);
  });
});

describe("toScheduleItem", () => {
  it("projects only the fields consumers need and maps ended to archive", () => {
    expect(toScheduleItem(livestream)).toEqual({
      title: "Live",
      url: "https://example.com/watch",
      channel: "Member",
      startTime: "2026-10-20T00:00:00Z",
      status: "archive",
      viewCount: 5,
    });
  });
});

describe("toClipItem", () => {
  it("omits the description field", () => {
    expect(toClipItem(clip)).toEqual({
      title: "Clip",
      url: "https://example.com/clip",
      channel: "Channel",
      publishedAt: "2026-10-20T00:00:00Z",
      viewCount: 3,
    });
  });
});

describe("markdown renderers", () => {
  it("renders a schedule item as a Markdown link line", () => {
    expect(toScheduleMarkdown([toScheduleItem(livestream)])).toBe(
      "- [Live](https://example.com/watch) - Member - archive - 2026-10-20T00:00:00Z - 5 views",
    );
  });

  it("renders a clip item as a Markdown link line", () => {
    expect(toClipsMarkdown([toClipItem(clip)])).toBe(
      "- [Clip](https://example.com/clip) - Channel - 2026-10-20T00:00:00Z - 3 views",
    );
  });
});

describe("getScheduleItems", () => {
  it("reuses fetchLivestreams and projects livestreams", async () => {
    mocks.fetchLivestreams.mockResolvedValue({
      val: { livestreams: [livestream] },
    });

    const result = await getScheduleItems({
      status: "all",
      date: "2026-10-20",
      limit: 50,
      language: "en",
    });

    expect(result.err).toBeFalsy();
    expect(result.val?.items).toEqual([toScheduleItem(livestream)]);
    expect(mocks.fetchLivestreams).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "all",
        startedDate: "2026-10-20",
        lang: "en",
        limit: 50,
      }),
    );
  });
});

describe("getScheduleItems failure", () => {
  it("reports an unavailable source instead of an empty schedule", async () => {
    mocks.fetchLivestreams.mockResolvedValue({
      err: new AppError({
        message: "boom",
        code: "INTERNAL_SERVER_ERROR",
        context: {},
      }),
    });

    const result = await getScheduleItems({ status: "live", limit: 20 });

    expect(result.err?.message).toBe("Failed to fetch schedule");
  });
});

describe("getClipsItems", () => {
  it.each([
    ["viewCount", "views", "viewCount"],
    ["publishedAt", "newest", "publishedAt"],
  ] as const)("maps sort %s", async (_label, sort, orderKey) => {
    mocks.fetchClips.mockResolvedValue({
      val: { clips: [clip], pagination: {} },
    });

    const result = await getClipsItems({
      platform: "youtube",
      type: "clip",
      order: "desc",
      orderKey: sort === "views" ? "viewCount" : "publishedAt",
      page: 0,
      limit: 20,
    });

    expect(result.err).toBeFalsy();
    expect(mocks.fetchClips).toHaveBeenCalledWith(
      expect.objectContaining({
        platform: "youtube",
        clipType: "clip",
        orderKey,
      }),
    );
  });

  it("returns an error when the clip fetch fails", async () => {
    mocks.fetchClips.mockResolvedValue({
      err: new AppError({
        message: "boom",
        code: "INTERNAL_SERVER_ERROR",
        context: {},
      }),
    });

    const result = await getClipsItems({
      platform: "twitch",
      type: "clip",
      order: "desc",
      orderKey: "viewCount",
      page: 0,
      limit: 20,
    });

    expect(result.err?.message).toBe("Failed to fetch clips");
  });
});
