import "server-only";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

const NAMESPACES = [
  "about",
  "clips",
  "common",
  "events",
  "freechat",
  "meta",
  "multiview",
  "privacy",
  "schedule",
  "site-news",
  "streams",
  "terms",
] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale =
    requested &&
    routing.locales.includes(requested as (typeof routing.locales)[number])
      ? requested
      : routing.defaultLocale;

  const messages = Object.fromEntries(
    await Promise.all(
      NAMESPACES.map(async (ns) => [
        ns,
        (await import(`../../public/locales/${locale}/${ns}.json`)).default,
      ]),
    ),
  );

  return { locale, messages };
});
