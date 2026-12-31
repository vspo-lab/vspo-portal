import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { ContentLayout } from "@/features/shared/components/Layout/ContentLayout";
import { SiteNewsPageContainer } from "@/features/site-news/pages/SiteNewsPage/container";
import { getAllSiteNewsItems } from "@/lib/markdown";
import { generateAlternates } from "@/lib/metadata";

// Rendered on the first request, then served from the cache: contact links and
// analytics come from Worker variables that do not exist at build time.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site-news" });
  const tCommon = await getTranslations({ locale, namespace: "common" });
  return {
    title: `${tCommon("spodule")} | ${t("title")}`,
    description: t("description"),
    alternates: generateAlternates(locale, "/site-news"),
  };
}

export default async function SiteNewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site-news" });
  const messages = await getMessages({ locale });
  const clientMessages = {
    common: messages.common,
    "site-news": messages["site-news"],
  };
  const siteNewsItems = await getAllSiteNewsItems(locale);

  return (
    <ContentLayout
      title={t("title")}
      path="/site-news"
      maxPageWidth="md"
      padTop
    >
      <NextIntlClientProvider messages={clientMessages}>
        <SiteNewsPageContainer siteNewsItems={siteNewsItems} />
      </NextIntlClientProvider>
    </ContentLayout>
  );
}
