"use client";

import { useTranslations } from "next-intl";
import { StatusPage } from "@/features/shared/components/StatusPage";

export default function ErrorPage({
  reset,
}: {
  error: globalThis.Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");

  return (
    <StatusPage
      title={t("error.title")}
      description={t("error.description")}
      resetLabel={t("error.retry")}
      onReset={reset}
      homeLabel={t("backToTop")}
    />
  );
}
