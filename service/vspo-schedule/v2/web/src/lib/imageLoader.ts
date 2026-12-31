/**
 * Custom next/image loader that resolves thumbnails to their native
 * size-specific source URLs instead of proxying them through the Worker's
 * `_next/image` endpoint.
 *
 * @precondition `src` is a URL string (absolute http(s) or root-relative) and
 * `width` is a positive integer.
 * @postcondition Returns a URL appropriate for the requested display width.
 * Unrecognized sources are returned unchanged.
 * @idempotent Yes - pure function of its arguments.
 */
const imageLoader = ({
  src,
  width,
}: {
  src: string;
  width: number;
  quality?: number;
}): string => {
  if (!src.startsWith("http://") && !src.startsWith("https://")) {
    return src;
  }

  if (src.startsWith("https://i.ytimg.com/vi/")) {
    return transformYoutubeThumbnail(src, width);
  }

  if (
    src.includes("yt3.ggpht.com") ||
    src.includes("yt3.googleusercontent.com")
  ) {
    return src.replace(/=s\d+/, `=s${width}`);
  }

  if (src.includes("static-cdn.jtvnw.net")) {
    return transformTwitchThumbnail(src, width);
  }

  return src;
};

const YOUTUBE_THUMBNAIL_PATTERN =
  /^https:\/\/i\.ytimg\.com\/vi\/([^/]+)\/([^/?]+)(\?.*)?$/;

const TWITCH_SIZE_PATTERN = /-\d+x\d+\./;

const TWITCH_SIZES = [
  { width: 320, height: 180 },
  { width: 480, height: 272 },
  { width: 640, height: 360 },
  { width: 1280, height: 720 },
];

const transformYoutubeThumbnail = (src: string, width: number): string => {
  const match = src.match(YOUTUBE_THUMBNAIL_PATTERN);
  const id = match?.[1];
  const basename = match?.[2];
  const query = match?.[3] ?? "";

  if (!id || !basename || !basename.startsWith("hqdefault")) {
    return src;
  }

  if (width > 320) {
    return src;
  }

  if (basename.includes("_live") || query) {
    return src.replace(basename, basename.replace("hqdefault", "mqdefault"));
  }

  return `https://i.ytimg.com/vi_webp/${id}/mqdefault.webp`;
};

const transformTwitchThumbnail = (src: string, width: number): string => {
  if (!TWITCH_SIZE_PATTERN.test(src)) {
    return src;
  }

  const size =
    TWITCH_SIZES.find((candidate) => candidate.width >= width) ??
    TWITCH_SIZES[TWITCH_SIZES.length - 1];

  return src.replace(TWITCH_SIZE_PATTERN, `-${size.width}x${size.height}.`);
};

export default imageLoader;
