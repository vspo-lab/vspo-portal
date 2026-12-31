import "server-only";
import { routing } from "@/i18n/routing";

const BASE_URL = "https://www.vspo-schedule.com";

/** Keep the public route prefixes while using BCP 47 language tags in HTML. */
export const languageTag = (locale: string) =>
  locale === "cn" ? "zh-CN" : locale === "tw" ? "zh-TW" : locale;

/**
 * Generate alternates metadata with hreflang and canonical URL.
 * @param path - The path without locale prefix (e.g., "/schedule/all")
 * @precondition path starts with "/" and does not include a locale prefix.
 * @postcondition Returns an object with canonical URL and hreflang language map.
 * @idempotent Yes - pure function with no side effects.
 */
export function generateAlternates(locale: string, path: string) {
  const url = (code: string) =>
    `${BASE_URL}${code === routing.defaultLocale ? "" : `/${code}`}${path}`;
  const languages: Record<string, string> = {
    "x-default": url(routing.defaultLocale),
  };
  for (const code of routing.locales) languages[languageTag(code)] = url(code);
  return { canonical: url(locale), languages };
}
