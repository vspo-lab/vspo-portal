import { getCurrentUTCDate } from "@vspo-lab/dayjs";
import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { fetchMultiviewService } from "@/features/multiview/api/multiviewService";
import { MultiviewPageContainer } from "@/features/multiview/pages/MultiviewPage/container";
import { MultiviewSkeleton } from "@/features/shared/components/Elements/Loading/MultiviewSkeleton";
import { ContentLayout } from "@/features/shared/components/Layout/ContentLayout";
import { generateAlternates } from "@/lib/metadata";

export const revalidate = 60;

// Never render at build time: APP_WORKER is unavailable then, so a failure
// would bake empty results into the cache for the whole revalidate window.
// Rendering on the first request (ISR) fetches live data instead.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "multiview" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
    alternates: generateAlternates(locale, "/multiview"),
  };
}

/**
 * Async Server Component that performs all data fetching for the multiview page.
 * Rendered inside Suspense to enable streaming.
 * @precondition locale is a valid locale string.
 * @postcondition Returns the MultiviewPageContainer with fetched livestream data.
 * @idempotent No - output depends on current UTC time and external multiview service data.
 */
async function MultiviewContent({ locale }: { locale: string }) {
  const multiviewService = await fetchMultiviewService({
    locale,
  });

  const lastUpdateTimestamp = getCurrentUTCDate().getTime();

  return (
    <MultiviewPageContainer
      livestreams={multiviewService.livestreams}
      lastUpdateTimestamp={lastUpdateTimestamp}
    />
  );
}

export default async function MultiviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  const lastUpdateTimestamp = getCurrentUTCDate().getTime();

  const t = await getTranslations({ locale, namespace: "multiview" });
  const title = t("meta.title");

  const messages = await getMessages({ locale });
  const clientMessages = {
    common: messages.common,
    multiview: messages.multiview,
  };

  return (
    <ContentLayout
      title={title}
      lastUpdateTimestamp={lastUpdateTimestamp}
      path="/multiview"
      padTop={false}
      maxPageWidth={false}
    >
      <NextIntlClientProvider messages={clientMessages}>
        <Suspense fallback={<MultiviewSkeleton />}>
          <MultiviewContent locale={locale} />
        </Suspense>
      </NextIntlClientProvider>
    </ContentLayout>
  );
}
