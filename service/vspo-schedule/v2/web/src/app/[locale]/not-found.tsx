"use client";

import { useTranslations } from "next-intl";
import { StatusPage } from "@/features/shared/components/StatusPage";

export default function NotFound() {
  const t = useTranslations("common");

  return (
    <StatusPage
      title={t("notFound.title")}
      description={t("notFound.description")}
      homeLabel={t("backToTop")}
    />
  );
}
