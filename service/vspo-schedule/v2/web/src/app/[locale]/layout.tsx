import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { AppProviders } from "@/components/AppProviders";
import { JsonLdScript } from "@/features/agent/components/JsonLdScript";
import { WebMcpRegistrar } from "@/features/agent/components/WebMcpRegistrar";
import { buildWebsiteJsonLd } from "@/features/agent/api/jsonLd";
import { GoogleAnalytics } from "@/features/shared/components/Elements/Google/GoogleAnalytics";
import { ExternalLinks } from "@/constants/navigation";
import { LayoutShell } from "@/features/shared/components/Layout/LayoutShell";
import { headerTitles } from "@/i18n/headerTitles";
import { routing } from "@/i18n/routing";
import { languageTag } from "@/lib/metadata";

const websiteJsonLd = buildWebsiteJsonLd();

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  // Enable static rendering: publish the [locale] segment to next-intl so
  // `getMessages` below and child pages resolve it without reading headers.
  setRequestLocale(locale);

  // Only the shared "common" namespace is used by client components rendered
  // in this layout (Header, Footer, Navigation, VideoModal, Breadcrumb, ...).
  // Page-specific namespaces are provided by the page itself.
  const messages = await getMessages();
  const clientMessages = { common: messages.common };

  return (
    <html lang={languageTag(locale)} suppressHydrationWarning>
      <head>
        <link
          rel="preconnect"
          href="https://yt3.ggpht.com"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://yt3.ggpht.com" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
      </head>
      <body>
        <InitColorSchemeScript attribute="class" />
        <NextIntlClientProvider messages={clientMessages}>
          <AppProviders>
            <ExternalLinks
              value={{
                qa: process.env.NEXT_PUBLIC_FORM ?? "",
                discord: process.env.NEXT_PUBLIC_DISCORD_LINK ?? "",
              }}
            >
              <LayoutShell headerTitles={headerTitles(messages)}>
                {children}
              </LayoutShell>
            </ExternalLinks>
          </AppProviders>
        </NextIntlClientProvider>
        <GoogleAnalytics />
        <WebMcpRegistrar />
        <JsonLdScript data={websiteJsonLd} />
      </body>
    </html>
  );
}
