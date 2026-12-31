import { describe, expect, it } from "vite-plus/test";
import imageLoader from "./imageLoader";

describe("imageLoader", () => {
  it.each([
    {
      name: "small youtube thumbnail becomes webp mqdefault",
      src: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
      width: 320,
      expected: "https://i.ytimg.com/vi_webp/abc123/mqdefault.webp",
    },
    {
      name: "narrow youtube thumbnail becomes webp mqdefault",
      src: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
      width: 100,
      expected: "https://i.ytimg.com/vi_webp/abc123/mqdefault.webp",
    },
    {
      name: "wide youtube thumbnail stays unchanged",
      src: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
      width: 640,
      expected: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
    },
    {
      name: "youtube thumbnail with query renames hqdefault",
      src: "https://i.ytimg.com/vi/abc123/hqdefault.jpg?v=1",
      width: 320,
      expected: "https://i.ytimg.com/vi/abc123/mqdefault.jpg?v=1",
    },
    {
      name: "youtube live thumbnail renames hqdefault",
      src: "https://i.ytimg.com/vi/abc123/hqdefault_live.jpg",
      width: 320,
      expected: "https://i.ytimg.com/vi/abc123/mqdefault_live.jpg",
    },
    {
      name: "youtube live thumbnail with query renames hqdefault",
      src: "https://i.ytimg.com/vi/abc123/hqdefault_live.jpg?v=1",
      width: 320,
      expected: "https://i.ytimg.com/vi/abc123/mqdefault_live.jpg?v=1",
    },
    {
      name: "youtube maxresdefault stays unchanged",
      src: "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
      width: 320,
      expected: "https://i.ytimg.com/vi/abc123/maxresdefault.jpg",
    },
    {
      name: "yt3.ggpht.com size replaced",
      src: "https://yt3.ggpht.com/abc=s176-c-k-c0x00ffffff-no-rj",
      width: 72,
      expected: "https://yt3.ggpht.com/abc=s72-c-k-c0x00ffffff-no-rj",
    },
    {
      name: "yt3.googleusercontent.com size replaced",
      src: "https://yt3.googleusercontent.com/abc=s176-c-k-c0x00ffffff-no-rj",
      width: 96,
      expected:
        "https://yt3.googleusercontent.com/abc=s96-c-k-c0x00ffffff-no-rj",
    },
    {
      name: "twitch thumbnail picks smallest size at least width",
      src: "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image-320x180.png",
      width: 72,
      expected:
        "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image-320x180.png",
    },
    {
      name: "twitch thumbnail upscales for larger width",
      src: "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image-320x180.png",
      width: 500,
      expected:
        "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image-640x360.png",
    },
    {
      name: "twitch thumbnail without size stays unchanged",
      src: "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image.png",
      width: 72,
      expected:
        "https://static-cdn.jtvnw.net/jtv_user_pictures/abc-profile_image.png",
    },
    {
      name: "local image stays unchanged",
      src: "/icon-top.png",
      width: 72,
      expected: "/icon-top.png",
    },
    {
      name: "other host stays unchanged",
      src: "https://example.com/thumb.jpg",
      width: 72,
      expected: "https://example.com/thumb.jpg",
    },
  ])("$name", ({ src, width, expected }) => {
    expect(imageLoader({ src, width })).toBe(expected);
  });
});
