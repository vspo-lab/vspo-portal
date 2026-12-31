import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { PrivacyPolicyPagePresenter } from "@/features/legal-documents/pages/PrivacyPolicyPage/presenter";
import { ContentLayout } from "@/features/shared/components/Layout/ContentLayout";
import { routing } from "@/i18n/routing";
import { generateAlternates } from "@/lib/metadata";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  return {
    title: `${tCommon("spodule")} | ${t("title")}`,
    description: t("description"),
    alternates: generateAlternates(locale, "/privacy-policy"),
  };
}

export default async function PrivacyPolicyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  const messages = await getMessages({ locale });
  const clientMessages = { common: messages.common, privacy: messages.privacy };

  return (
    <ContentLayout
      title={t("title")}
      path="/privacy-policy"
      maxPageWidth="lg"
      padTop
    >
      <NextIntlClientProvider messages={clientMessages}>
        <PrivacyPolicyPagePresenter />
      </NextIntlClientProvider>
    </ContentLayout>
  );
}
