import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { ContentLayout } from "@/features/shared/components/Layout/ContentLayout";
import { JsonLdScript } from "@/features/agent/components/JsonLdScript";
import { buildArticleJsonLd } from "@/features/agent/api/jsonLd";
import { SiteNewsDetailPageContainer } from "@/features/site-news/pages/SiteNewsDetailPage/container";
import { routing } from "@/i18n/routing";
import { getAllMarkdownSlugs, getSiteNewsItem } from "@/lib/markdown";
import { generateAlternates } from "@/lib/metadata";

export const revalidate = 3600;

export async function generateStaticParams() {
  const params: { locale: string; id: string }[] = [];
  for (const locale of routing.locales) {
    const ids = await getAllMarkdownSlugs("site-news", locale);
    params.push(...ids.map((id) => ({ locale, id })));
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const siteNewsItem = await getSiteNewsItem(locale, id);
  if (!siteNewsItem) return { title: "Not Found" };
  const tCommon = await getTranslations({ locale, namespace: "common" });
  return {
    title: `${tCommon("spodule")} | ${siteNewsItem.title}`,
    description: siteNewsItem.content?.slice(0, 160),
    alternates: generateAlternates(locale, `/site-news/${id}`),
  };
}

export default async function SiteNewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const siteNewsItem = await getSiteNewsItem(locale, id);
  if (!siteNewsItem) notFound();

  const messages = await getMessages({ locale });
  const clientMessages = {
    common: messages.common,
    "site-news": messages["site-news"],
  };

  return (
    <ContentLayout
      title={siteNewsItem.title}
      path={`/site-news/${id}`}
      maxPageWidth="md"
      padTop
    >
      <JsonLdScript data={buildArticleJsonLd(siteNewsItem)} />
      <NextIntlClientProvider messages={clientMessages}>
        <SiteNewsDetailPageContainer siteNewsItem={siteNewsItem} />
      </NextIntlClientProvider>
    </ContentLayout>
  );
}
