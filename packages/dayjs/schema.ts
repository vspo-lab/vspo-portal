export type TargetLang =
  | "en"
  | "ja"
  | "fr"
  | "de"
  | "es"
  | "cn"
  | "tw"
  | "ko"
  | "default";

export const LOCALE_TIMEZONE_MAP: Record<
  TargetLang,
  { locale: string; timeZone: string }
> = {
  en: { locale: "en-US", timeZone: "UTC" },
  ja: { locale: "ja-JP", timeZone: "Asia/Tokyo" },
  fr: { locale: "fr-FR", timeZone: "Europe/Paris" },
  de: { locale: "de-DE", timeZone: "Europe/Berlin" },
  es: { locale: "es-ES", timeZone: "Europe/Madrid" },
  cn: { locale: "zh-CN", timeZone: "Asia/Shanghai" },
  tw: { locale: "zh-TW", timeZone: "Asia/Taipei" },
  ko: { locale: "ko-KR", timeZone: "Asia/Seoul" },
  default: { locale: "ja-JP", timeZone: "Asia/Tokyo" },
};
