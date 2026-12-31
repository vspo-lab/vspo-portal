import "server-only";

const BASE_URL = "https://www.vspo-schedule.com";

/**
 * Generate alternates metadata with hreflang and canonical URL.
 * @param locale - The current route locale.
 * @param path - The path without locale prefix (e.g., "/schedule/all")
 * @precondition path starts with "/" and does not include a locale prefix.
 * @postcondition Returns an object with canonical URL and hreflang language map.
 * @idempotent Yes - pure function with no side effects.
 */
export function generateAlternates(locale: string, path: string) {
  const url = (code: string) =>
    `${BASE_URL}${code === "ja" ? "" : `/${code}`}${path}`;
  return {
    canonical: url(locale),
    languages: {
      ja: url("ja"),
      en: url("en"),
      "zh-CN": url("cn"),
      "zh-TW": url("tw"),
      ko: url("ko"),
      "x-default": url("ja"),
    },
  };
}
